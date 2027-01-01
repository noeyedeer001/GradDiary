function cleanName(v){return String(v).replace(/[^\p{L}\p{N}· _-]/gu,'').trim().slice(0,10)||'小研'}
function safeGame(z){
try{
const inRange=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
if(!z||!Number.isInteger(z.legacy)||z.legacy< -1||z.legacy>2||!inRange(z.stage,3)||z.v!==2||z.name!==cleanName(z.name)||!inRange(z.project,5)||!inRange(z.mentor,6)||!inRange(z.mode,5)||!inRange(z.n,18)||z.n<1||!inRange(z.place,9))return false
if(!['home','route','traits','plan','event','slide','submit','anomaly','review','share','report','defense','epilogue','end'].includes(z.phase))return false
if(z.qual.length!==5||!z.qual.every(v=>inRange(v,10))||z.traits.length>2||!z.traits.every(v=>inRange(v,10))||!Object.keys(caps).every(k=>inRange(z[k],caps[k])))return false
if(!z.plan.every(v=>inRange(v,5))||z.plan.length>3||!z.flags||!z.chats||!Array.isArray(z.visited)||!Array.isArray(z.later)||!Array.isArray(z.logs)||!Array.isArray(z.counts)||!z.epilog||!Array.isArray(z.seen))return false
if(z.phase==='plan'&&simulate(z,z.plan).error)return false
if(z.phase==='end'&&!inRange(z.end,11))return false
if(!['home','plan','traits','route'].includes(z.phase)&&z.report.length!==3)return false
if(z.phase==='event'&&eventView(z).length<5||z.phase==='slide'&&(!z.slide?.picked||!slides[z.n]))return false
if(!z.logs.every(l=>l.rows?.length===3&&l.bonus.every(t=>typeof t.title==='string')&&l.rows.every(r=>inRange(r.id,5))))return false
return !/[<>&]|__proto__/.test(JSON.stringify(z))
}catch{return false}
}
function settings(){
let playable=s.phase==='plan'||s.phase==='end'
show('settings',head('设置与存档','gear')+'<p>每次操作都会自动保存。手动存档可保留不同路线。备份文件包括本局、三个存档位和纪念册。</p><p class="small">换浏览器或移动文件前，记得导出备份。老版游戏请继续从原文件进入，两版进度互不覆盖。</p>'+db.slots.map((z,j)=>`<div class="rec"><b>存档 ${j+1}</b>${z?z.name+' · '+date(z.n):'空位'}<div style="margin-left:auto;display:flex;gap:8px">${playable?btn('store:'+j,z?'覆盖':'保存'):''}${z?btn('load:'+j,'读取'):''}</div></div>`).join('')+foot(btn('backup','导出备份 ↓')+btn('import','导入备份 ↑'))+foot(btn('music',db.music?'关闭音乐':'开启音乐')+(playable?btn('reset','重新入学'):btn('about','关于游戏')))+foot(btn('close','返回','primary')),true)
}
function downloadFile(blob,name){
let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let pendingDB=null
async function restore(e){
const f=e.target.files[0];e.target.value='';if(!f)return
try{
if(f.size>2000000)throw Error()
let x=JSON.parse(await f.text())
if(!safeGame(x.s)||!Array.isArray(x.slots)||x.slots.length!==3||!x.slots.every(t=>t===null||safeGame(t))||!x.album||!x.ends)throw Error()
pendingDB={s:x.s,slots:x.slots,album:Object.fromEntries(badges.filter(([k])=>x.album[k]===true).map(([k])=>[k,true])),ends:Object.fromEntries(endings.map((_,i)=>i).filter(i=>x.ends[i]===true).map(i=>[i,true])),music:db.music}
show('confirm',cap('导入备份','save')+'<h2>'+x.s.name+' · '+date(x.s.n)+'</h2><p>将替换当前进度和三个手动存档，保留已解锁的纪念册。请确认这是自己的备份。</p>'+foot(btn('cancel','取消')+btn('restore','确认恢复','primary')),true)
}catch{pendingDB=null;toast('文件无效或版本不匹配，现有存档未改变。')}
}
async function memoryCard(){
try{
let pic=new Image();pic.src=document.getElementById('illustration').src;await pic.decode()
let canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1480
let c=canvas.getContext('2d')
const draw=(text,x,y,size,color='#342c40',bold=true)=>{c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px "Microsoft YaHei","PingFang SC",sans-serif';c.fillText(text,x,y,920)}
c.fillStyle='#fff6df';c.fillRect(0,0,1080,1480)
c.strokeStyle='#3d3042';c.lineWidth=6;c.strokeRect(28,28,1024,1424)
draw('研究生日记',74,128,68);draw('404 LAB   /   三年纪念卡',650,116,29,'#945531')
c.drawImage(pic,60,174,960,400)
draw(s.name+'  ·  '+person(),74,658,40)
draw('结局 '+num(s.end+1)+'　'+endings[s.end][0],74,750,54,'#ab472e')
draw(routes[s.project][0]+'　 /　《'+routes[s.project][2]+'》',74,824,32)
let nums=[['研究行动',s.counts[1]],['组会',s.counts[2]],['晚间赶工',s.late],['投稿',s.submissions],['编辑退稿',s.rejections],['摸猫',s.pats],['兑现约定',countKept(s)],['答对挑战',s.wins],['AI 断供',s.aiout]]
nums.forEach(([label,n],j)=>{let x=74+j%3*320,y=878+Math.floor(j/3)*102;c.fillStyle='#f4e6c6';c.fillRect(x,y,295,86);draw(label,x+15,y+54,29);draw(n+' 次',x+195,y+54,30,'#277565')})
draw(s.end===9?'“你曾经以为自己什么都没有留下。”':'“你看，三年前的我也曾经坐在这里。”',74,1269,36)
draw(tagline,74,1394,30,'#705647')
canvas.toBlob(b=>b?downloadFile(b,'研究生日记_毕业纪念卡.png'):toast('当前浏览器无法导出图片，请改用日记导出。'),'image/png')
}catch{toast('图片暂时无法写入，请尝试导出日记。')}
}
function extended(op,j){
if(['new','snooze','back','traits','trait','easy','enter','mentor','field','shuffle'].includes(op)){setup(op,j);return true}
switch(op){
case 'legacy':legacyPage();break
case 'legacyPick':if(s.n>=13&&s.legacy<0){s.legacy=j;save();scenery();legacyPage()}break
case 'applyLegacy':extended('focus',legacy[s.legacy][4][s.stage][0]);break
case 'tour':tour();break
case 'placeMap':
s.place=j;if(!s.visited.includes(j))s.visited.push(j);if(s.visited.length>=9)mark(s,'tour');scenery();save();tour();break
case 'mapAction':hide();command('add:'+([2,2,0,4,5,4,2,5,5,1][s.place]));break
case 'mode':chooseMode();break
case 'focus':if(simulate({...s,mode:j},s.plan).error){toast('切换后精力不足，先调整排程。');break}s.mode=j;hide();render();break
case 'anomaly':anomaly(s,j);phase();break
case 'review':replyReview(s,j);phase();break
case 'share':celebrate(s,j);phase();break
case 'epi':continueAfter(s,j);phase();break
case 'card':memoryCard();break
case 'about':about();break
case 'backup':mark(s,'restore');save();downloadFile(new Blob([JSON.stringify(db)],{type:'application/json'}),'GradDiary_404_备份.json');break
case 'import':$('file').click();break
case 'restore':if(pendingDB){
let old=db
try{db=pendingDB;Object.assign(db.album,old.album);Object.assign(db.ends,old.ends);s=db.s;phase();toast('已恢复备份')}
catch{db=old;s=db.s;phase();toast('文件不完整，旧进度已保留。')}
pendingDB=null
}break
default:return false
}
return true
}
