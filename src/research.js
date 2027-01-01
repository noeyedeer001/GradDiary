const has=(s,k)=>s.traits.includes(k)
const endWeek=s=>s.n%6===0
const recharge=s=>(s.b>=4?18:14)-(s.mentor===5?3:0)-(has(s,5)?3:0)+(s.easy?6:0)
const mathCap=(v,c=10)=>Math.max(0,Math.min(c,v))
function fresh(){
return {v:2,n:1,e:85,m:80,i:1,b:0,c:0,g:0,d:0,p:0,project:0,mentor:4,traits:[0,8],name:'小研',easy:false,
chats:{},plan:[],phase:'home',seen:[],flags:{},logs:[],later:[],talks:0,pats:0,pat:0,wins:0,ms:'draft',pub:0,up:[],checks:[],report:[],weather:0,
mode:0,legacy:-1,stage:0,qual:[1,0,0,0,0],counts:[0,0,0,0,0,0],trust:1,job:0,phd:0,ver:0,pending:0,submissions:0,rejections:0,
journal:-1,needD:0,needP:0,revision:0,due:0,discovery:0,place:9,visited:[],shared:0,late:0,aiout:0,epilog:[],paper:[],rewrites:0}
}
function enroll(s){
s.phase='plan';s.i=s.mentor===4?0:1
s.qual[s.project%5]++
if(s.easy)change(s,{i:2,e:15,m:20})
}
function cost(s,id,prev){
let a=acts[id],e=a[4],m=a[5]
if(id===0&&has(s,4))e-=3
if(id===1){
if(s.b>=8)e+=4
if(has(s,2))e+=5
if(s.mentor===3)e+=4
if(s.mode===2)e-=4+(has(s,8)?3:0)
if(s.mode===1&&has(s,7))e-=3
if(prev===1&&has(s,9))e-=4
}
if(id===2){if(s.mentor===0)e-=3;if(s.mentor===3)m-=3}
if(id===3)e+=(has(s,6)?5:0)-(has(s,0)?3:0)-(s.mentor===2?2:0)
if((id===1||id===3)&&has(s,1)&&!endWeek(s))e-=2
if(id===4&&has(s,3))e-=5
if(s.mode===4&&(id===2||id===4)||s.mode===5&&(id===0||id===3))e-=3
if(s.easy&&e<0)e+=3
return {e,m}
}
function step(s,id,prev,position){
const title=names(id,s),delta=cost(s,id,prev),extra=[]
if(s.e+delta.e<0)return {error:'精力不足，先安排睡觉或社交吧。'}
const r=s.project,M=s.mentor,Q=s.qual
s.counts[id]++
if(s.mode===4&&(id===2||id===4)){s.job++;extra.push('面试 +1')}
if(s.mode===5&&(id===0||id===3)){s.phd++;extra.push('申请 +1')}
if(id===0){
delta.c=2;delta.i=(s.c===6?2:1)+Number(has(s,4))+Number(M===6&&s.n%2===1)
Q[0]++;if(s.c===6)Q[2]++
}
if(id===1||id===3){
if(prev===5){delta.i=1;extra.push('睡醒有灵感')}
let boost=s.i+(delta.i||0)>0
let key=id===1?'d':'p'
let room=id===1?caps.d-s.d:Math.min(caps.p,s.d+2)-s.p
if(id===3&&room<=0&&s.p<caps.p&&s.ms!=='revise')return {error:'还缺研究证据，先安排一次「'+routes[r][3]+'」。'}
if(boost&&room>2)delta.i=(delta.i||0)-1
delta[key]=boost?3:2
if(has(s,1)&&endWeek(s)){delta[key]+=2;extra.push('截止日爆发')}
if(position===2){s.late++;if(has(s,5)){delta[key]++;extra.push('深夜灵光')}}
if(id===1){
Q[1]++
if(!s.counted&&r===1){s.pending=prev===0?3:2;extra.push('下周交付 +'+s.pending)}
if(s.mode===1){Q[0]+=2+Number(M===1);delta.d--;extra.push('探索新意')}
if(s.mode===2){s.ver++;Q[1]+=2+Number(r===3)+Number(has(s,9));extra.push('独立复核')}
if(prev===1&&r===0){Q[1]++;extra.push('批次可比')}
if(prev===0&&r===2){delta.d+=2;extra.push('特征工程')}
if(prev===1&&r===2){delta.d--;extra.push('过拟合 −1')}
if(prev===5&&r===3){delta.d+=2;extra.push('清醒测量')}
if(prev===4&&r===4){delta.d+=2;extra.push('协同制样')}
if(prev===0&&r===5){Q[2]++;extra.push('找到引理')}
if(prev===1&&r===5){delta.d+=2;extra.push('连续推导')}
s.counted=true
}else{
if(prev===1&&r===0){delta.p++;extra.push('趁热作图')}
Q[3]++;Q[4]+=1+Number(M===2)+Number(has(s,0))+(has(s,10)?2:0)
if(has(s,10)&&prev===3){delta.p--;extra.push('再改一张图')}
if(s.mode===3){Q[3]+=2;Q[4]+=2;delta.p--;extra.push('精修稿件')}
if(s.p>=14)s.rewrites++
}
if(s.ms==='revise'){
if(id===1&&s.needD){s.needD--;extra.push('补验证')}
if(id===3&&!s.needD&&s.needP){s.needP--;extra.push('返修写作')}
}
if(s.m<25){delta[key]=Math.max(0,delta[key]-1);extra.push('心情低落 −1')}
}
if(id===2){
delta.g=2+Number(M===6&&s.n%2===0);delta.i=M===0?2:M===1?0:1;Q[2]++
if(prev===1){delta.d=M===5?2:1;extra.push('现场复盘');if(r===4)delta.g++}
if(prev===3){delta.p=1;extra.push('当面改稿')}
s.trust=mathCap(s.trust+1);if(s.trust>=7){delta.m+=5;extra.push("导师鼓励")}
}
if(id===4)delta.b=has(s,3)?3:2
s.qual=Q.map(v=>mathCap(v));return {id,title,gain:change(s,delta),extra}
}
function names(id,s){return id===0&&s.c>=6?'读文献':id===1?routes[s.project][3]:acts[id][0]}
function simulate(s,plan){
let t={...s,qual:[...s.qual],counts:[...s.counts],counted:false},rows=[]
for(let j=0;j<plan.length;j++){
let r=step(t,plan[j],plan[j-1],j)
if(r.error)return {error:r.error}
rows.push(r)
}
return {t,rows}
}
function startWeek(s){
if(s.plan.length!==3||s.phase!=='plan')return false
let r=simulate(s,s.plan);if(r.error)return false
Object.assign(s,r.t);s.report=r.rows;s.bonus=[];s.up=[]
if(r.rows.filter(r=>r.extra.some(x=>!x.includes('低落'))).length>=2)mark(s,'combo')
let q=[4,10,16].indexOf(s.n)
if(q>=0)s.ev={type:'quiz',...quiz(q)}
else s.ev={type:'story',index:drawStory(s)}
ceremony(s)
if(s.n===1)add(s,'入组 · '+routes[s.project][0],{i:1},routes[s.project][4])
if(has(s,2)&&!s.plan.includes(1))add(s,'实验室常客',{m:-4},'没进实验室的一周，连冰箱压缩机的声音都有点想念。')
if(s.pending&&s.n===18){add(s,'最后的计算交付',{d:s.pending});s.pending=0}
if(!s.discovery&&s.plan.includes(1)&&((s.n>=3&&s.ver>=2)||(s.n>=5&&s.mode===1)||s.n>=8))s.phase='anomaly'
else s.phase='event'
return true
}
function anomaly(s,k){
if(s.phase!=='anomaly')return
s.discovery=k+1
if(k===0){
const good=s.ver>=1||has(s,8)||s.mode===1
s.qual[0]=mathCap(s.qual[0]+(good?4:2));s.qual[2]=mathCap(s.qual[2]+2)
if(good)mark(s,'discovery')
add(s,good?'意外发现':'有待验证的线索',{e:-12,d:good?2:0,i:2},good?anomalies[s.project]:'暂时无法复现。之后做一次复核，就能解开这个疑问。')
}else if(k===1){s.qual[1]=mathCap(s.qual[1]+3);add(s,'补上对照',{d:3},'原始记录经得起第二双眼睛的检查。');mark(s,'honest')}
else{add(s,'联合排查',{b:2,m:8},'对方同意分享一组对照。');s.later.push(['同行的对照记录',{d:2}]);s.trust=mathCap(s.trust+1)}
s.phase='event'
}
function fit(s,k){
let [nov,rep,exp,wri,fig]=s.qual
return k===0?rep>=4&&wri>=3:k===1?nov>=6&&exp>=5&&fig>=4:!!s.flags.discovery&&rep>=5
}

function journal(s){
if(s.ms==='accepted')return '已接收 · '+outlets[s.journal][0]
if(s.ms==='sent')return s.n===18?'稿件仍在外审':'外审中 · '+outlets[s.journal][0]
if(s.ms==='revise')return '返修 · '+(s.needD?'先研究 '+s.needD+' 次，再':'')+'写作 '+s.needP+' 次'
if(s.ms==='wait')return '返修已交 · 等待复审'
if(s.ms==='filed')return '已决定暂缓投稿'
return s.n===18?'稿件留在抽屉里':'证据 16、论文 14 可投稿'
}
function publishing(s){
if(s.discovery===1&&s.ver&&!s.flags.discovery){mark(s,'discovery');add(s,'迟来的复核',{d:2},anomalies[s.project])}
if(s.ms==='draft'&&s.p>=14&&s.d>=16&&s.n<18&&s.n>=s.due){s.phase='submit';return}
if(s.ms==='sent'&&s.n>=s.due){
if(!s.match){
mark(s,'reject');s.rejections++;s.ms='draft'
add(s,'投稿后第 2 天 · 编辑来信',{m:-8},'“遗憾地通知您……” 退回原因是没有满足《'+outlets[s.journal][0]+'》的选稿要求。修改后可再投。')
if(s.n<18){s.phase='submit';return}
}else{
s.reviewer=s.journal===1?1:s.paper[1]<7?0:2
s.major=s.paper.reduce((a,b)=>a+b,0)<(s.journal===1?36:27)||s.paper[1]<6
s.phase='review';return
}
}else if(s.ms==='revise'&&!s.needD&&!s.needP){
s.ms='wait';s.due=s.n+1
add(s,'返修已交',{m:5},'逐条回复，标了页码和行号。这一次，附件也在。')
}else if(s.ms==='wait'&&s.n>=s.due){
if(s.second){s.second=false;s.ms='revise';s.needP=1;add(s,'复审 · 再修一轮',{m:-4},'论证还有一处没写清。补 1 次写作后重新提交。')}
else{s.pub=1;s.ms='accepted';mark(s,'accept');s.phase='share';return}
}
settle(s)
}
function submit(s,k){
if(s.phase!=='submit')return
if(k>=3){
s.ms=k===4?'filed':'draft';s.due=s.n+1
add(s,k===4?'暂缓投稿':'再打磨一周',{i:1},k===4?'我想先把学位论文讲清楚。':'把要求抄在了显示器旁。下周再投。')
}else{
s.journal=k;s.ms='sent';s.match=fit(s,k);s.submissions++;s.due=s.n+1
s.paper=[...s.qual]
add(s,'投稿 · '+outlets[k][0],{m:3},'确认，提交。过了五分钟，我已经刷新了十一次邮箱。')
}
settle(s)
}
const referee=[
['“请增加独立重复，说明结果是否稳定。”','补一组独立验证','只修改图片颜色','引用自己的摘要',0,'重复能检验稳定性。换颜色不能回答这个问题。'],
['“请证明这套方法适合所有可能的系统。”','承诺再做十个项目','界定范围，补充边界讨论','照抄原结论',1,'可以礼貌地解释范围，明确哪些情形还没有验证。'],
['“能否把这十八篇文章都引一下？”','直接加入全部文献','全部删掉，空白回复','逐篇核对，引用相关工作并解释',2,'回应具体关联，保留独立判断。']]
function replyReview(s,j){
if(s.phase!=='review')return
let a=referee[s.reviewer],ok=j===a[4];s.second=!ok
s.ms='revise';s.revision++;s.needD=s.major?1+Number(s.journal===1):Number(s.reviewer===0)
s.needP=1
if(ok)mark(s,'review')
add(s,(s.major?'大修':'小修')+' · '+a[1+j],{i:1},a[5]+(ok?'':' 还会有一轮文字复审。')+' 接下来'+journal(s).replace('返修 · ','')+'，之后自动送回复审。')
settle(s)
}
function celebrate(s,k){
if(s.phase!=='share')return
s.shared=k+1
add(s,'07:23 · 正式接收',{m:22,b:k===2?1:0},letters[k]);settle(s)
}
const endOptions=['继续读博','进入企业面试','留下一本组内手册','背上相机去旅行','领取学位证','把故事写到下一页','暂时告别实验室','用意外发现办一场展','接过实验室钥匙','五年后，回去看看','去做科学传播','按自己的节奏生活']
const hints=['申请材料 ≥ 3，且论文接收或机制 ≥ 7','面试经验 ≥ 3','默契 ≥ 10','心情 ≥ 75，精力 ≥ 35','顺利毕业','四项未满，心情 ≥ 15','心情低于 15','追出意外发现，可靠性 ≥ 7','兑现 4 个约定','摸猫 ≥ 6 次、兑现 ≥ 3 次、至少复核 2 次','一页 PPT 答对 ≥ 2 次，图表 ≥ 8','心情 ≥ 85，精力 ≥ 60，社交与睡眠各 ≥ 5 次']
function paths(s){
if(s.m<15)return [6]
if(!qualifies(s))return [5]
let a=[]
if(s.pats>=6&&countKept(s)>=3&&s.ver>=2)a.push(9)
if(s.phd>=3&&(s.pub||s.qual[2]>=7))a.push(0)
if(s.job>=3)a.push(1)
if(countKept(s)>=4)a.push(8)
if(s.b>=10)a.push(2)
if(s.m>=75&&s.e>=35)a.push(3)
if(s.flags.discovery&&s.qual[1]>=7)a.push(7)
if(s.talks>=2&&s.qual[4]>=8)a.push(10)
if(s.m>=85&&s.e>=60&&s.counts[4]>=5&&s.counts[5]>=5)a.push(11)
return a.concat(4)
}
function finish(s,id){
if(s.phase!=='defense'||!paths(s).includes(id))return
if(id!==5&&id!==6)mark(s,'grad')
if(id===9)mark(s,'years')
s.end=id;s.phase=id<=1?'epilogue':'end'
}
const followTexts=[
[['原来的问题长出了新的枝条。我终于有时间追下去了。','坐在本科生中间记笔记，重新体会到第一次听懂的快乐。'],['我们给每一份结果都配了一份能重做的说明。','第三排的同行举手说，他们也失败过。我们第一次知道彼此。'],['他拿回一条完全意外的线索。我想起那年的自己。','一摞草稿成了他最早的一次报告。'],['我把靠窗的位置留给了第一位学生。','样机开始运行时，那个在纸上推过很多遍的量终于动了。']],
[['面试官放下简历，第一次跟我讨论起了需求。','原来排错能力，也可以是简历上最亮的一行。'],['用户把器件倒过来用。后来我们真的改了图纸。','第二天接班的同事只发来两个字，收到。'],['新工牌上职位变长了。我还是喜欢把问题写在便利贴上。','我在新人的笔记本第一页写下，允许出错，记得记录。']]]
function continueAfter(s,k){
if(s.phase!=='epilogue')return
let list=s.end===0?afters:jobs,n=s.epilog.length
s.epilog.push([list[n][0],list[n][2+k],followTexts[s.end][n][k],k])
if(s.epilog.length===list.length){s.phase='end';mark(s,s.end?'job':'phd')}
}
function checkBadges(s){
if(s.counts[0]>=8)mark(s,'books')
if(s.counts[1]>=11)mark(s,'resident')
if(s.rewrites>=5)mark(s,'final')
if(s.ver>=3)mark(s,'rep')
if(s.submissions>1)mark(s,'again')
if(s.late>=8)mark(s,'owl')
if(s.pats>=12)mark(s,'catboss')
if(s.trust>=8)mark(s,'mentor')
if(s.job>=3&&s.phd>=3)mark(s,'both')
if(s.qual.every(v=>v>=7))mark(s,'all')
if(s.pub&&s.m>=80&&s.e>=60)mark(s,'balance')
if(s.n%6===0&&s.plan.every(x=>x===1||x===3))mark(s,'ddl')
}
