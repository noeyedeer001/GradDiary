const $=id=>document.getElementById(id)
const key='grad404.release.v2',bg=['#ddecff','#cdf2df','#ffe9af','#ffdbce','#f8d9e6','#e0dffb']
let db={s:fresh(),album:{},ends:{},slots:[null,null,null],music:false},stored=true
try{let raw=JSON.parse(localStorage.getItem(key));if(raw?.s?.v===2&&safeGame(raw.s)&&raw.slots?.length===3&&raw.slots.every(v=>!v||safeGame(v))&&raw.album&&raw.ends)db=raw}catch{stored=false}
let s=db.s,view='',timer,ct,ac,loop,beat=0,prevFocus
function save(){
const newBadges=badges.filter(([k])=>s.flags[k]&&!db.album[k])
if(newBadges.length)toast('获得纪念章　'+newBadges.map(b=>b[1]).join(' · '))
Object.assign(db.album,s.flags);if(s.phase==='end')db.ends[s.end]=true
db.s=s
try{localStorage.setItem(key,JSON.stringify(db));stored=true}catch{stored=false}
$('autosave').innerHTML=icon('save')+(stored?'进度已自动保存':'浏览器未允许存档 · 请勿关闭')
}
function tone(f,len=.12,wave='sine',v=.055,delay=0){
if(!db.music||!window.AudioContext)return
ac=ac||new AudioContext()
if(ac.state==='suspended')ac.resume()
let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
o.type=wave;o.frequency.value=f;o.connect(g);g.connect(ac.destination)
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len+.04)
}
function tune(){
if(loop||!db.music)return
const melody=[76,79,81,0,79,76,74,0,72,0,76,79,74,0,0,0,76,79,83,0,81,79,76,0,74,0,72,0,71,72,74,0,72,76,79,0,81,0,84,83,79,0,76,0,74,0,0,0,69,72,76,0,74,72,67,0,69,0,71,0,72,0,0,0],chords=[[48,55,59,64],[43,50,55,59],[45,52,55,60],[41,48,55,57],[41,48,52,57],[40,47,55,59],[38,45,53,57],[43,50,55,62]]
const hz=n=>440*2**((n-69)/12)
loop=setInterval(()=>{if(document.hidden)return
let b=beat++%64
if(melody[b])tone(hz(melody[b]-12),.81,'triangle',.04)
if(b%2===0)tone(hz(chords[b>>3][b%8>>1]),1.45,'sine',.035)
},285)
}
function musicIcon(){
$('sound').className=db.music?'':'off';$('sound').title=db.music?'关闭音乐与音效':'打开音乐与音效';$('sound').setAttribute('aria-label',$('sound').title);$('sound').innerHTML=icon('note')
}
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;$('toast').className='show';timer=setTimeout(()=>$('toast').className='',2700)}
function btn(action,txt,cls=''){return `<button data-do="${action}" class="${cls}">${txt}</button>`}
function tag(d){return '<span class="tags">'+Object.entries(d||{}).filter(([,v])=>v).map(([k,v])=>`<span class="${v<0?'minus':''}">${labels[k]} ${v>0?'+':''}${v}</span>`).join('')+'</span>'}
function txt(d){return Object.entries(d).filter(([,v])=>v).map(([k,v])=>labels[k]+(v>0?' +':' ')+v).join('　')}
function bar(k,c){return `<div class="bar"><div style="--color:${c};width:${100*s[k]/caps[k]}%"></div></div>`}
function meter(k,j){return `<div class="meter"><span>${labels[k]}</span>${bar(k,['#76abe9','#f8b658','#51c5a6','#b19de4'][j])}<b class="${s[k]===caps[k]?'good':''}">${s[k]}/${caps[k]}</b></div>`}
function stats(){
$('stats').innerHTML=`<div class="titlebar"><h2>${icon('face')}${s.name.slice(0,7)}</h2>${btn('track','研究档案 ›','flat')}</div>
${['e','m'].map((k,j)=>`<div class="stat">${icon(j?'heart':'bolt')}<span>${labels[k]}</span>${bar(k,j?'#ff817e':'#ffcc47')}<b class="${s[k]<25?'bad':''}">${s[k]}</b></div>`).join('')}
<div class="details"><span>${icon('bulb')}灵感<b>${s.i}</b></span><span>${icon('coffee')}默契<b>${s.b}</b></span></div>
<div class="titlebar separator"><h2>${icon('flag')}毕业进度</h2>${btn('album','毕业去向 ›','flat')}</div>${req.map(meter).join('')}`
}
function scene(){
let w=s.n%6===3?3:s.weather
document.querySelector('.scene').className='scene panel '+['clear','rain','dusk','snow'][w]
$('date').innerHTML=icon(w===2?'moon':'sun')+date(s.n)
$('week').textContent='第 '+num(s.n)+' / 18 周'
if($('air').dataset.n!=s.n){
$('air').dataset.n=s.n
$('air').innerHTML=Array.from({length:w===1?80:28},(_,n)=>`<b style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-duration:${(w===1?.6:3)*(1+Math.random())}s;animation-delay:-${Math.random()*5}s"></b>`).join('')}
}
function forecast(i=-1){
if(s.phase!=='plan')return
let r=simulate(s,s.plan),hint
if(i>=0){
let test=simulate(s,s.plan.length<3?[...s.plan,i]:[i]),row=test.rows?.at(-1)
hint=test.error||names(i,r.t)+'　'+(txt(row.gain)||'已达上限')+'　'+(row.extra.join(' · ')||acts[i][2])
}else if(s.plan.length){
let delta={};for(let k in labels)delta[k]=r.t[k]-s[k]
hint='预计　'+txt(delta)
let more=r.rows.flatMap(a=>a.extra);if(more.length)hint+='　✦ '+more.join(' · ')
}else if(s.ms==='revise')hint=journal(s)+'，即使进度已满也可返修。'
else if(s.n<=6)hint=s.n===1?'小贴士　研究后开组会，可以多整理 1 份证据。':'第 6 周开题目标　学分 6、汇报 4。'+(s.c===6?'学分已满，可以精读文献了。':'每次上课获得 2 学分。')
else if(s.n<=12)hint='第 12 周中期目标　证据 16、论文 10。写作最多领先证据 2 页。'
else hint='第 18 周答辩目标　四项毕业进度全满，心情至少 15。发表论文是加分项。'
if(s.chats[s.n]===1&&i<0){let a=current(s),[x,y]=a[7],ready=s.plan.some((v,i)=>v===x&&s.plan[i+1]===y);hint=(ready?'✓ 约定已排好':'约定 · '+a[6])+'　'+(s.plan.length?hint:'')}
$('hint').innerHTML=icon('bulb')+hint
}
function render(){
save();musicIcon()
if(['home','route','traits'].includes(s.phase)){front();return}
$('front').hidden=true;document.querySelector('main').hidden=false
stats();scene();scenery();groupInfo()
let r=s.phase==='plan'?simulate(s,s.plan):{t:s,rows:s.report},t=r.t
$('choices').innerHTML=acts.map((a,i)=>{
let count=s.plan.filter(x=>x===i).length
let {e,m}=cost(s.plan.length===3?s:t,i,s.plan.length===3?-1:s.plan.at(-1))
return `<button class="act" data-do="add:${i}" style="--bg:${bg[i]}" aria-label="${names(i,t)}，${a[3]}"><kbd>${i+1}</kbd>${count?'<span class="count">'+count+'</span>':''}${icon(a[1])}${names(i,t)}<small>${icon('bolt')}${e>0?'+':''}${e}　${icon('heart')}${m>0?'+':''}${m}</small></button>`}).join('')
$('queue').innerHTML=[0,1,2].map((j)=>{let id=s.plan[j]
return `<div class="slot">${id===undefined?'<div><strong>＋</strong>时段'+'一二三'[j]+'</div>':`<button style="--bg:${bg[id]}" data-do="del:${j}" title="移除安排">${icon(acts[id][1])}${r.rows[j].title}<small>×</small></button>`}</div>`}).join('')
$('guide').textContent=s.plan.length===0?'选择 3 项行动，可重复':s.plan.length===3?'已排满 · 点击时段可移除':'还可安排 '+(3-s.plan.length)+' 项'
$('go').innerHTML='开始本周 <span>▶</span>'
$('track').innerHTML=icon('mail')+(s.n===1&&s.phase==='plan'?'新同学，欢迎来到 404！':journal(s))+' ›'
forecast()
}
function show(id,body,canClose=false){
if($('veil').hidden)prevFocus=document.activeElement
view=id;$('veil').hidden=false;document.querySelector('main').inert=true;$('front').inert=true
let pop=$('pop');pop.dataset.page=id;pop.innerHTML=body;pop.scrollTop=0;pop.dataset.close=canClose?'1':'0';pop.focus({preventScroll:true})
}
function head(name,sym){return `<div class="spread"><h2>${icon(sym)}${name}</h2>${btn('close','×','close')}</div>`}
function hide(){
$('veil').hidden=true;document.querySelector('main').inert=false;$('front').inert=false;view=''
if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true})
}
function closePage(){if(s.phase==='end')ending();else hide()}
function cap(t,i='cal'){return `<div class="caption">${icon(i)}${t}</div>`}
function foot(actions){return '<div class="actions">'+actions+'</div>'}
function opt(id,name,txt=''){return btn(id,name+(txt?'<span>'+txt+'</span>':''),'option')}
function summary(l){
return `<p>${l.line}</p>${l.rows.map(a=>`<div class="rec">${icon(acts[a.id][1])}<b>${a.title}</b>${tag(a.gain)}<small>${a.extra.join(' · ')}</small></div>`).join('')}
${l.bonus.map(a=>`<div class="note"><b>${a.title}</b>${a.text?'<p>'+a.text+'</p>':''}${tag(a.gain)}</div>`).join('')}
${(l.echo||[]).map(a=>'<p>后续 · '+a.title+'　'+txt(a.gain)+'</p>').join('')}`}
function phase(){
render()
switch(s.phase){
case 'epilogue':epi();break
case 'anomaly':case 'share':case 'review':case 'submit':papers();break
case 'slide':slideView();break
case 'event':{
let v=eventView(s),ev=s.ev
show('event',picture(s.ev.type==='quiz'?1:s.n===6||s.n===12?0:({0:2,1:9,2:1,3:9,4:s.n%2?3:5,5:4})[s.plan[2]])+cap(date(s.n)+'　/　'+v[1],ev.type==='quiz'?'bulb':'mail')+'<h2>'+v[0]+'</h2><p>'+v[2]+'</p>'+
(ev.type==='quiz'&&ev.q===1?plot(ev):'')+(ev.type==='quiz'?'<p class="small">答对可得灵感 +2、证据 +1、心情 +8　'+challenges[ev.q][2]+'</p>':'')+
v.slice(3).map(([name,d,t,o],i)=>opt('choose:'+i,name,ev.type==='topic'?t:ev.type==='quiz'?'':tag(d)+(o?.next?'<span>后续 · '+o.next[0]+'</span>':''))).join('')+
'<p class="small">当前精力 '+s.e+'　心情 '+s.m+'　灵感 '+s.i+'　默契 '+s.b+'</p>');break}
case 'report':{
let l=s.logs[0]
show('report',cap(date(s.n)+'　/　第 '+num(s.n)+' 周周记','diary')+'<h2>'+l.head+'</h2>'+summary(l)+
(s.n===18?'':'<p class="small">周末自动恢复　精力 +'+(recharge(s))+'　心情 +'+(s.mentor===4?7:2)+'</p>')+foot(btn('next',s.n===18?'查看答辩结果 ▶':'收好日记，进入下周 ▶','primary')));break}
case 'defense':{
const opts=endOptions
show('defense',picture(7)+cap('研三 · 七月　/　毕业季','flag')+'<h2>'+((qualifies(s)&&s.m>=15)?'答辩通过。接下来呢？':'今天，先写到这里。')+'</h2><p>'+req.map(k=>labels[k]+' '+s[k]+'/'+caps[k]).join('　')+'　心情 '+s.m+'</p><p class="small">'+(s.m<15?'心情低于 15，先给自己一些休息的时间。':!qualifies(s)?'毕业要求还差 '+req.filter(k=>s[k]<caps[k]).map(k=>labels[k]+' '+(caps[k]-s[k])).join('、')+'。':'你的选择决定了毕业后的第一站。')+'</p>'+paths(s).map(id=>opt('finish:'+id,opts[id])).join(''));break}
case 'end':ending();break
default:hide()
}}
function album(){
show('album',head('三年纪念册','cup')+'<h3>结局　'+Object.keys(db.ends).length+' / 12</h3><p class="small">除第 6、7 项外均需通过答辩。在毕业季选择去向解锁对应结局。</p>'+endings.map(([n],i)=>'<div class="rec">'+num(i+1)+'　'+(db.ends[i]?'<b class="good">✓ '+n+'</b>':hints[i])+'</div>').join('')+'<h3>纪念章　'+badges.filter(([k])=>db.album[k]).length+' / '+badges.length+'</h3><div class="tiles">'+badges.map(([k,n,h,i])=>'<div class="tile '+(db.album[k]?'':'lock')+'">'+icon(i)+'<b>'+n+'</b><small>'+h+'</small></div>').join('')+'</div>'+foot(btn('close','收好纪念册','primary')),true)
}
function log(){
show('log',head('我的日记本','diary')+'<p class="small">'+(s.logs.length?'已记录 '+s.logs.length+' 个关键周。展开可回看本周选择。':'扉页上只有一行字。愿多年以后，仍记得自己最初想问的问题。')+'</p>'+s.logs.map(l=>'<details><summary>'+date(l.n)+'　'+l.head+'</summary>'+summary(l)+'</details>').join('')+foot((s.logs.length?btn('export','导出日记 ↓'):'')+btn('close','合上日记','primary')),true)
}
function exportLog(){
let rows=['研究生日记　·　综合楼 404 室　'+s.name+'',projects[s.project]?.[0]||'新生报到',...s.logs.slice().reverse().map(l=>[date(l.n)+'　'+l.head,l.line,'侧重　'+modes[l.mode][0],'选择　'+l.choice,...l.rows.map(a=>a.title+'　'+txt(a.gain)+'　'+a.extra.join(' ')),...l.bonus.map(a=>a.title+'　'+a.text+'　'+txt(a.gain)),...(l.echo||[]).map(a=>a.title+'　'+txt(a.gain))].join('\r\n'))]
if(s.phase==='end')rows.push(...endings[s.end],...s.epilog.map(a=>a.slice(0,3).join('　')),'毕业留言簿',lastLetter().replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<\/small>/g,'　').replace(/<\/p>/g,'\r\n').replace(/<[^>]*>/g,''))
let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n\r\n')],{type:'text/plain;charset=utf-8'}));link.download='研究生日记_第'+num(s.n)+'周.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
