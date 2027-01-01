// The group thread is reconstructed from choices, including promises and replies.
const group=[
[2,'小满','21:16','谁能陪我做一次对照？','仪器约到了，时间是早上七点。','那是我昨晚能抢到的最晚的早上。','我来，测完一起去食堂','研究后紧接社交',[1,4],{b:2,m:7},'你来时带了两杯豆浆。其中一杯我记到毕业。','你没赶上，我把另一杯豆浆放你桌上了。','我早八，给你留饭卡','行！我争取在早八之前结束上一天。'],
[5,'周老师','22:58','大家都休息了吗？','明天组会想换个形式，一个人只放一页，讲一个没解决的问题。','对，标题页也算一页。','我先读篇文献，明天第一个讲','上课或读文献后紧接组会',[0,2],{i:2,g:1},'你那一页，我后来又看了几遍。那个问号留得好。','还没准备好就下次吧。问号可以先留着。','这次我来负责计时','好。你也帮我计时，超时就直接按铃。'],
[8,'阿遥','00:03','重金寻人，报酬一袋橘子','去年那张主图，有人知道是从哪个数据表画出来的吗？','我有七个版本，每一个都叫“唯一正确”。','我来复测，顺手写个说明','研究后紧接写作',[1,3],{d:2,p:1},'收到你整理的表格了。这次真能复现。橘子在门卫。','我找到原表了。在回收站。别学我。','我把师兄拉进群问问','谢谢，有一点小问题。我就是那位师兄。'],
[11,'小满','16:40','周末谁都不许偷偷来卷','我买了两张快到期的电影票。','周六下午，两点到四点。散场后回宿舍睡觉。有人来吗？','我来，电影结束就收工','社交后紧接睡觉',[4,5],{m:16,b:2},'电影讲了什么我没记住。你笑得整排椅子都在晃。','片尾字幕播完了。下次我提前约你。','这周赶稿，帮我多吃点爆米花','你那桶我也吃了。现在有点后悔。'],
[14,'小陆','09:02','新生求助，组会要穿正装吗','上一次在这么多人面前讲话，还是军训的时候。','我给第一页做了十九种动画，还是觉得有点空。','先吃顿饭，再陪你彩排','社交后紧接组会',[4,2],{b:2,g:1,i:1},'我讲完了！有人提问的时候，我竟然有点开心。','我自己对着镜子练了三次。原来猫也会听。','别紧张，大家都在赶自己的 PPT','这话太有用了。我已经把领带解了。'],
[17,'老陈','17:50','交接本，最后差一页','有些仪器的小毛病只有你们这一届知道。','能不能留一页纸，给下一个坐在窗边的人？','写好说明，再带新人试一次','写作后紧接研究',[3,1],{m:12,b:1},'新同学照着你的那一页，一次就开机了。','我先把你以前的记录复印了一份。辛苦了。','我把旧记录留在抽屉里','行。记得把抽屉里那袋过期咖啡也带走。']]
for(let row of group)row.splice(4,2,row[4]+'<br>'+row[5])
const faces=['小满','周老师','阿遥','老陈','小陆','我']
function portrait(name){
const ix=Math.max(0,faces.indexOf(name))
const hair=['#693934','#373343','#4b3b33','#81716c','#352e45','#322c40'][ix]
const cloth=['#e87968','#5894b6','#679268','#c49242','#9981cc','#4874bc'][ix]
let rows=['....hhhh....','..hhhhhhhh..','.hhhhhhhhhh.','.hhhhhhhhhh.','.hhhffhhffh.','.hhfffffffh.','.hfkkffkkfh.','.hffffffffh.','.hhffkkffhh.','...cffffc...','..cccfwccc..','.ccccwwcccc.']
if(ix===1||ix===5){rows[6]='.hkwwkkwwkh.';rows[7]='.hfkkffkkfh.';rows[8]='..hffffffh..'}
if(ix===0){rows[9]='hh.cffffc.hh';rows[8]='.hhpffffphh.'}
if(ix===3){rows[1]='...hhffhh...';rows[2]='..hffffffh..';rows[3]='.hhffffffhh.'}
let col={h:hair,f:'#ffd6a8',k:ink,w:'#fff',c:cloth,p:'#ea8b77'}
return '<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true" class="avatar">'+rows.map((l,y)=>[...l].map((c,x)=>col[c]?'<path fill="'+col[c]+'" d="M'+x+' '+y+'h1v1h-1z"/>':'').join('')).join('')+'</svg>'
}
function current(s){return group.find(a=>a[0]===s.n)}
function countKept(s){return Object.values(s.chats).filter(v=>v===2).length}
function resolveChat(s){
let a=current(s)
if(!a||s.chats[s.n]!==1)return
let [x,y]=a[7],ok=s.plan.some((v,i)=>v===x&&s.plan[i+1]===y)
s.chats[s.n]=ok?2:3
add(s,ok?'说到做到 · '+a[1]:'错过约定 · '+a[1],ok?a[8]:{m:-5},a[ok?9:10])
if(countKept(s)>=4)mark(s,'promise')
}
function bubble(name,line){
return '<div class="message '+(name==='我'?'mine':'')+'">'+portrait(name)+'<div><small>'+name+'</small><p>'+line+'</p></div></div>'
}
function groupInfo(){
let a=current(s),open=a&&s.phase==='plan',z=s.chats[s.n]
$('group').classList.toggle('unread',!!open&&!z)
$('ping').hidden=!(open&&(!z||z===1))
if(open)$('ping').innerHTML=portrait(a[1])+'<span><b>'+(z?'本周约定':a[1])+'</b>'+(z?a[6]:a[3])+'</span>'
}
function chat(){
let msgs=bubble('小满','欢迎新同学！群公告第二条，谁最后走谁关灯。')+bubble('阿遥','第一条，别把猫关里面。上次它在打印机上印了四百张空白页。')
msgs+=bubble('周老师',mentors[s.mentor][1]);
for(let a of group){
let n=a[0],z=s.chats[n]
if(n>s.n)break
msgs+='<div class="time">'+date(n)+'　'+a[2]+'</div>'+bubble(a[1],a[3]+'<br>'+a[4])
if(z===4)msgs+=bubble('我',a[11])+bubble(a[1],a[12])
if(z&&z<=3)msgs+=bubble('我',a[5])
if(z===2||z===3)msgs+=bubble(a[1],a[z===2?9:10])
if(!z&&(s.n>n||s.phase!=='plan'))msgs+='<div class="time">当时你正在忙，没有回复。</div>'
}
let a=current(s),reply=''
if(s.n===18)msgs+='<div class="time">研三 · 七月　08:12</div>'+bubble('小陆',countKept(s)>=4?'你以前答应过的事情都有人记得。今天我们给你占了第一排。':'答辩加油！我们都来了。')+bubble('周老师','放慢一点讲。那些图，你比我们熟。')
if(a&&s.phase==='plan'&&!s.chats[s.n])reply='<div class="note">答应后，本周需要按顺序相邻安排两项行动。兑现可得 '+txt(a[8])+'。错过约定会扣 5 心情。婉拒没有惩罚。</div>'+opt('reply:1',a[5],a[6])+opt('reply:4',a[11])
if(a&&s.chats[s.n]===1)reply='<div class="note">本周约定　'+a[6]+'。<br>兑现奖励　'+txt(a[8])+'</div>'
show('chat','<div class="chathead">'+head('404 互助群（6）','chat')+'<div class="small">已兑现 '+countKept(s)+' / 6 个约定　·　兑现 4 个可解锁毕业去向</div></div>'+msgs+reply+foot(btn('close','返回工位','primary')),true)
$('pop').scrollTop=$('pop').scrollHeight
}
function lastLetter(){
let notes=[]
for(let a of group)if(s.chats[a[0]]===2)notes.push(bubble(a[1],a[9]))
return '<details><summary>翻开毕业留言簿 · '+(notes.length+3)+' 条留言</summary>'+notes.join('')+bubble('周老师',mentors[s.mentor][3])+bubble('周老师',s.pub?'论文接收那天，我在火车上。信号一直断，只发出一个“好”。其实我还想说，真替你高兴。':'第一次组会你坐在最后一排。后来你每次都给新人留着身边的座位。我看见了。')+bubble('小满',s.pats>=5?'你走以后，猫还会在老时间跳上那摞书。放心，我会替你摸它。':'工位归下一届了。抽屉里那张入组时的合照，我给你留着。')+'</details>'
}
