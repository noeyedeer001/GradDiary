function confirmPage(op,j){
let info={store:['覆盖已有存档？','将现在的进度写入存档 '+(j+1)+'，原档案将被替换。'],load:['读取这个存档？','当前自动进度将被替换，已收集的纪念章和结局保留。'],reset:['重新入学？','本轮自动进度会重置。手动存档、纪念章和结局都会保留。']}[op]
show('confirm',cap('404 实验室 · 存档','save')+'<h2>'+info[0]+'</h2><p>'+info[1]+'</p>'+foot(btn('cancel','取消')+btn('yes'+op+':'+j,'确定','primary')),true)
}
function pet(){
let hit=s.pat!==s.n
if(hit){s.pats++;s.pat=s.n;if(s.pats===5)mark(s,'cat');let delta=change(s,{m:s.flags.badge?5:3});stats();save();forecast();tone(784,.25);tone(659,.31,'sine',.06,.12)
$('flair').textContent=['它把爪子搭在了你的手背上。','呼噜呼噜……','猫在等你先下班。','你获得了一根橘色的猫毛。','它给你的选题投了一票。'][(s.pats-1)%5]+(delta.m?' 心情 +'+delta.m:' 心情已满')}
else $('flair').textContent='本周摸猫额度已耗尽。喵。'
clearTimeout(ct);$('flair').className='';void $('flair').offsetWidth;$('flair').className='show';ct=setTimeout(()=>$('flair').className='',3300)
}
function command(v){
let [op,n]=v.split(':'),j=Number(n||0)
if(op!=='music'&&db.music){tune();tone(440+j*48)}
if(extended(op,j))return
switch(op){
case 'music':db.music=!db.music
if(db.music){tune();tone(659,.4)}else{clearInterval(loop);loop=null}
save();musicIcon();if(s.phase==='home')front();if(view==='settings')settings();toast(db.music?'音乐已开启 · 窗边的下午':'音乐与音效已关闭');break
case 'cat':pet();break
case 'chat':chat();break
case 'reply':if(s.phase==='plan'&&current(s)&&!s.chats[s.n]){s.chats[s.n]=j;save();groupInfo();forecast();chat()}break
case 'log':log();break
case 'export':exportLog();break
case 'track':track();break
case 'album':album();break
case 'settings':settings();break
case 'help':help();break
case 'close':closePage();break
case 'reset':case 'load':confirmPage(op,j);break
case 'cancel':if(view==='confirm'&&s.phase==='end')ending();else settings();break
case 'store':if(db.slots[j]){confirmPage(op,j);break}
case 'yesstore':db.slots[j]=JSON.parse(JSON.stringify(s));save();settings();toast(stored?'已写入存档 '+(j+1):'暂存于本页，关闭后会丢失');break
case 'yesload':s=JSON.parse(JSON.stringify(db.slots[j]));$('air').dataset.n='';phase();toast('已回到 '+date(s.n));break
case 'yesreset':s=fresh();$('air').dataset.n='';phase();break
case 'add':{
if(s.plan.length===3){toast('本周已经排满，点击时段可以撤回。');break}
let r=simulate(s,s.plan.concat(j))
if(r.error){toast(r.error);break}
s.plan.push(j);render();break}
case 'del':{
let p=s.plan.slice();p.splice(j,1)
let r=simulate(s,p)
if(r.error){p=s.plan.slice(0,j);toast('后面的行动依赖这一项，已一并撤回。')}
s.plan=p;render();break}
case 'go':
if(!s.plan.length){toast('先点击行动卡，安排三个时段。');break}
if(s.plan.length<3){toast('还有 '+(3-s.plan.length)+' 个时段，试试安排休息？');break}
if(startWeek(s)){tone(660,.32,'triangle',.09,.1);phase()}break
case 'place':{
let p=s.slide.picked,idx=p.indexOf(j)
if(idx>=0)p.splice(idx,1)
else if(p.length===2){toast('先点一下要替换的内容。');break}
else p.push(j)
save();slideView();break}
case 'remove':s.slide.picked.splice(j,1);save();slideView();break
case 'speak':if(s.slide.picked.length<2){toast('请先选好两块内容。');break}evaluateSlide(s);phase();break
case 'choose':choose(s,j);phase();break
case 'submit':submit(s,j);phase();break
case 'next':advance(s);phase();if(s.up?.length&&s.phase==='plan')toast(s.up.map(a=>a.title+'　'+txt(a.gain)).join('，'));break
case 'finish':finish(s,j);[523,659,784,1047].forEach((f,k)=>tone(f,1,'triangle',.1,k*.18));phase();break
}}
document.addEventListener('input',e=>{if(e.target.id==='nickname'){s.name=cleanName(e.target.value);save()}})
$('file').addEventListener('change',restore)
for(let el of document.querySelectorAll('[data-i]'))el.innerHTML=icon(el.dataset.i)
for(let el of document.querySelectorAll('nav button span')){el.parentElement.setAttribute('aria-label',el.textContent);el.parentElement.title=el.textContent}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-do]')
if(b){if(b.dataset.do==='go'&&s.plan.length===3)$('flair').className='';command(b.dataset.do);return}
if(e.target===$('veil')&&$('pop').dataset.close==='1')closePage()
})
document.addEventListener('keydown',e=>{
if(e.key==='Escape'&&view&&$('pop').dataset.close==='1'){closePage();return}
if(view||s.phase!=='plan'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
if(/^[1-6]$/.test(e.key))command('add:'+(+e.key-1))
if(e.key==='Backspace'&&s.plan.length){e.preventDefault();command('del:'+(s.plan.length-1))}
if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();command('go')}
})
$('choices').addEventListener('pointerover',e=>{let b=e.target.closest('.act');if(b&&e.pointerType==='mouse')forecast(+b.dataset.do.split(':')[1])})
$('choices').addEventListener('pointerleave',()=>forecast())
phase()
// Show the cover only once the room can be painted. Support old browsers and failed decodes.
const revealDesk=()=>{ $('arrival').hidden=true }
const illustration=$('illustration')
if(typeof illustration.decode==='function'){
 const fallback=setTimeout(revealDesk,4500)
 illustration.decode().catch(()=>{}).then(()=>{clearTimeout(fallback);revealDesk()})
}else revealDesk()
