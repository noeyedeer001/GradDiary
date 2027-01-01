const labels={e:'精力',m:'心情',i:'灵感',b:'默契',c:'学分',g:'汇报',d:'证据',p:'论文'}
const caps={e:100,m:100,i:9,b:12,c:6,g:12,d:34,p:30}
const acts=[
['上课','book','积累学分','学分 +2，灵感 +1。修满后改为精读文献，灵感 +2。',-10,-3],
['做实验','flask','获取数据','证据 +2。有灵感时消耗 1 点，额外获得 1 份数据。',-22,-6],
['开组会','board','汇报进展','汇报 +2，灵感 +1。紧跟实验或写作，额外获得 1 份数据或 1 页论文。',-14,-5],
['写论文','paper','推进论文','论文 +2。消耗 1 点灵感多写 1 页。论文页数最多领先数据 2 页。',-17,-4],
['去社交','coffee','增进默契','默契 +2。达到 4 后每周额外恢复 4 精力，达到 8 后实验少消耗 4 精力。',5,18],
['好好睡觉','moon','恢复精力','认真睡一觉。下一项如果做实验或写作，额外获得 1 点灵感。',42,10]]
const sayings=[
['今天老师讲了一个“显然”。我用两页纸把它变得显然。','老师说这章不考。我在旁边画了三颗星。','这一页的公式，终于从符号变成了句子。'],
['把样品编号写在盒底，也写进了本子里。','进度条走完那刻，整个房间都亮了一点。','今天的曲线很普通。重复三遍，还是这么普通。真好。'],
['老师说“简单讲两句”。我的两句有二十七页。','投影仪和我都紧张地闪了一下。','我第一次在组会上说“这个我还不知道”，然后大家一起想了想。'],
['把“具有重要意义”换成了一个具体的数字。','写了两百字，删了三百字。文章变好了。','给图注添了两行。终于有人能独立看懂这张图了。'],
['小满分给我半个烤红薯。世界重新变得柔软。','实验楼下的路灯亮了，我们还在争论哪家炒饭最好吃。','和师兄去打球。他的反手和他的论文一样难接。'],
['睡了个没有进度条的好觉。','梦见老师发来一句“不用改了”。醒来居然很有精神。','一觉醒来，世界没有因为我离线而停止运行。']]
const weeks=['九月','十月','十二月','三月','五月','七月']
const years=['研一','研二','研三']
function date(n){return years[Math.floor((n-1)/6)]+' · '+weeks[(n-1)%6]}
const num=n=>('0'+n).slice(-2)
function shuffled(n){
let a=Array.from({length:n},(_,i)=>i)
for(let j=n-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function change(s,delta){
let out={}
for(let k of Object.keys(labels)){
let old=s[k],cap=k==='p'?Math.min(caps.p,s.d+2):caps[k]
s[k]=Math.max(0,Math.min(cap,s[k]+(delta[k]||0)))
if(s[k]!==old)out[k]=s[k]-old
}return out
}
function mark(s,key){s.flags[key]=true}
function quiz(q){
let ans=shuffled(5)[0],values=shuffled(8).slice(0,5).map(n=>n+11)
let options=values.map((v,k)=>{
let h=k===ans
if(q===0)return [String.fromCharCode(65+k)+'　'+(v/100).toFixed(2)+' mm　→　'+(h?v:v*10)+' μm']
if(q===1)return [(1+k)+' 号　　'+(h?2+v%3:6+v)+' 分']
return [String.fromCharCode(65+k)+'　　'+[v,v+(h?6:1),v-1].join('　')]
})
return {q,ans,options}
}
function eventView(s){
let e=s.ev
if(e.type==='quiz'){let q=challenges[e.q];return [q[0],'实验室挑战 · '+(e.q+1)+' / 3',q[1],...e.options]}
return pool[e.index]
}
function add(s,title,delta={},text=''){s.bonus.push({title,gain:change(s,delta),text})}
function choose(s,k){
let ev=s.ev,v=eventView(s),a=v[3+k]
if(!a||s.phase!=='event')return
s.head=v[0];s.choice=a[0]
if(ev.type==='quiz'){
let ok=ev.ans===k
if(ok){s.wins++;if(s.wins===3)mark(s,'ace')}
add(s,ok?'答对了！':'再看一眼',ok?{m:8,i:2,d:1}:{i:1},'答案是 '+v[3+ev.ans][0]+'。'+challenges[ev.q][ok?3:2])
}else{
let [,delta,story,opt={}]=a
if(delta.m<0&&has(s,7))delta={...delta,m:Math.ceil(delta.m/2)}
if(ev.index===4){s.aiout++;if(has(s,6))delta={...delta,m:(delta.m||0)-8}}
if(v[0]==='三层的秘密'&&!k)mark(s,'layer')
add(s,a[0],delta,story)
if(opt.flag)mark(s,opt.flag)
if(opt.next){if(s.n===18)add(s,...opt.next);else{s.later.push(opt.next);s.bonus[0].text+=' 下个关键周见。'}}
}
resolveChat(s)
if(s.n===6||s.n===12){
let first=s.n===6,ok=first?s.c>=6&&s.g>=4:s.d>=16&&s.p>=10
s.checks.push(ok)
add(s,(first?'开题':'中期')+(ok?' · 顺利过关':' · 补交材料'),ok?{m:12,i:2}:{m:-10},ok?'老师在表格上签了字。今晚吃点好的。':'进度暂时落后，仍可继续补齐毕业要求。')
}
publishing(s)
}
function settle(s){
if(slides[s.n]&&s.phase!=='slide'){beginSlide(s);return}
mark(s,'first');if(s.b>=8)mark(s,'friend')
checkBadges(s);let id=s.plan[(s.n-1)%3]
s.line=s.n===1?'第一天推开 404 的门，猫没抬头。师姐说，它已经送走四届学生了。':sayings[id][Math.floor(Math.random()*3)]
if(id===1&&s.n!==1)s.line=[routes[s.project][8],sayings[1][1],sayings[1][2]][s.n%3]
const dated={6:'从开题教室走出来，手机里多了一张大家帮我拍的背影。',7:'门口有人喊我前辈。我回了一句，师姐今天没来。',12:'原来中期的意思是，走到这里，已经知道有多少问题还没解决。',13:'我把日历翻到研三。最后一页纸薄得能看见桌子上的木纹。',17:'不知道最后一次组会是哪一次。今天我故意走得慢了一点。'};if(dated[s.n])s.line=dated[s.n]
if(s.n===18&&!qualifies(s))s.line='我把抽屉里的便签分成两叠。做完的收起来，没做完的留在最上面。'
else if(s.n===18)s.line='交钥匙前，我又擦了一次工位。三年前擦了两遍都嫌脏的桌子，今天擦了三遍，还是舍不得走。'
s.logs.unshift({mode:s.mode,n:s.n,head:s.head,line:s.line,rows:s.report,bonus:s.bonus,choice:s.choice})
s.phase='report'
}
const req=['c','g','d','p']
const qualifies=s=>req.every(k=>s[k]>=caps[k])
function advance(s){
if(s.phase!=='report')return
if(s.n===18){s.phase='defense';return}
s.n++;s.plan=[];s.phase='plan';s.ev=null;s.weather=Math.floor(Math.random()*4)
if(s.pending){s.later.push(['机房交付',{d:s.pending}]);s.pending=0}
s.up=s.later.map(([title,d])=>({title,gain:change(s,d)}));s.later=[]
change(s,{e:recharge(s),m:s.mentor===4?7:2});s.place=9
if(s.up.length)s.logs[0].echo=s.up
}
