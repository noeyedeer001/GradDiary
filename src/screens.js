const sceneNames=['敲门前，先在走廊练了一遍开场白。','每次提问前，投影仪都轻轻响一下。','书脊之间夹着上一届留下的电影票。','今天的番茄鸡蛋面里，真的有鸡蛋。','宿舍的灯像一句小声的“欢迎回来”。','那棵树每年开花都不看课题进度。','你终于把一个邮箱地址和一张脸对上了。','有人拖着行李离开，有人刚来。','你曾经以为自己什么都没有留下。','它睡着的时候，整个工位都是它的。']
const roomStyle=n=>n===9?'background-image:var(--room);background-size:cover;background-position:50% 55%':'background-image:var(--campus);background-size:306% 306%;background-position:'+([.48,50,99.52][n%3])+'% '+([.48,50,99.52][Math.floor(n/3)])+'%'
const picture=(n,c='strip')=>`<div class="${c}" role="img" aria-label="${places[n]}" style="${roomStyle(n)}"></div>`
function front(){
let wrap=$('front')
wrap.hidden=false;document.querySelector('main').hidden=true
if(s.phase==='home'){
wrap.innerHTML=`<div class="cover panel">
<div class="coverArt"><div class="coverDay">研一　·　九月　 /　 入校日</div>
<div class="mast"><div>THE GRAD DIARIES</div><h1>研究生日记</h1><span>404 实验室</span></div>
<div class="dust">${Array.from({length:16},(_,i)=>'<i style="left:'+((i*29)%99)+'%;top:'+((i*23)%86+10)+'%;animation-delay:-'+i*.29+'s"></i>').join('')}</div>
<button class="flat covercat" data-do="snooze" aria-label="窗边的猫">z Z</button></div>
<div class="coverFoot"><div><div class="tiny">综合楼 · 四楼　 /　 靠窗的空位</div><strong>${tagline}</strong></div>
<div class="startKeys">${btn('new','领取工位钥匙　▶','primary')}${btn('settings',icon('gear')+' 存档')}</div></div>
</div><div class="credits"><span>Neal Peng　✦　404 LAB</span><span>${btn('album','纪念册','flat')}　·　${btn('music',db.music?'关闭音乐':'打开音乐','flat')}　·　${btn('about','关于','flat')}</span></div>`
}else{
let second=s.phase==='traits'
wrap.innerHTML=`<div class="admit panel">
<div class="spread"><div><div class="tiny">404 LAB　/　新生报到　0${second?2:1}　·　02</div><h2>${icon(second?'face':'diary')}${second?'你会怎么度过这三年？':'你想把哪件事弄明白？'}</h2></div>${btn('back','‹ 返回','flat')}</div>
${second?`<p class="sub">选两项特质。每项特质都有代价，再点一次可以取消。</p><div class="pick traits">${talents.map(([n,d],i)=>btn('trait:'+i,'<b>'+n+'</b><small>'+d+'</small>',has(s,i)?'selected':'')).join('')}</div>`:
`<div class="identity"><label>日记署名　<input id="nickname" autocomplete="off" maxlength="10" value="${s.name}" aria-label="日记署名"></label>${btn('easy',s.easy?'☀ 轻松模式':'★ 标准模式','flat')}<span>${s.easy?'每周多回 6 精力，工作更省力。':'点此可切换轻松模式。'}</span></div>
<div class="pick fields">${routes.map(([n,d,t,a,q,sym],i)=>btn('field:'+i,'<b>'+icon(sym)+n+'</b><span>'+q+'</span><small>'+d+'</small>',s.project===i?'selected':'')).join('')}</div>
<h3>选一位周老师</h3><div class="mentors">${mentors.map((a,i)=>btn('mentor:'+i,a[0],s.mentor===i?'selected':'')).join('')}</div><div class="note">${mentors[s.mentor][1]}　${mentors[s.mentor][2]}</div>`}
<div class="spread ready">${btn('shuffle',icon('spark')+' 帮我随机','flat')}${btn(second?'enter':'traits',second?'开始这三年　▶':'下一步 · 选特质　▶','primary')}</div></div>`
}
}
function setup(op,j){
if(op==='snooze'){tone(659,.4);toast('这张椅子已经有猫了。你可以坐旁边。');return}
if(op==='new'){s.phase='route';s.traits=[]}
if(op==='back')s.phase=s.phase==='traits'?'route':'home'
if(op==='field')s.project=j
if(op==='mentor')s.mentor=j
if(op==='easy')s.easy=!s.easy
if(op==='traits')s.phase='traits'
if(op==='trait'){
if(has(s,j))s.traits=s.traits.filter(i=>i!==j)
else if(s.traits.length<2)s.traits.push(j)
else {toast('已选两项，先点一下要换掉的特质。');return}
}
if(op==='shuffle'){
if(s.phase==='route'){s.project=shuffled(6)[0];s.mentor=shuffled(7)[0]}
else s.traits=shuffled(11).slice(0,2)
}
if(op==='enter'){
if(s.traits.length!==2){toast('请选出两项特质。');return}
enroll(s);s.visited=[9];phase();toast('第一周 · 试试「上课 → '+routes[s.project][3]+' → 开组会」');return
}
save();front()
}
function scenery(){
$('graduation').hidden=s.n<13;$('graduation').innerHTML=icon('diary')+goal(s)+'　›'
let n=s.place,el=document.querySelector('.landscape')
let parent=document.querySelector('.scene');parent.dataset.time=s.plan.length;parent.dataset.season=['summer','autumn','autumn','winter','spring','summer'][s.n%6]
el.style.cssText=roomStyle(n)
$('location').innerHTML=icon('pin')+places[n]
$('cat').hidden=n!==9
$('air').hidden=n!==9&&n!==5
$('decor').innerHTML=n===9?`<span class="steam"></span><span class="blink"></span>${s.n>=7?'<i class="poster">'+icon(s.pub?'cup':'paper')+'</i>':''}${s.n>=13?'<i class="poster second">'+icon('flag')+'</i>':''}`:''
$('strategy').innerHTML=btn('mode',icon('bulb')+'本周侧重 · '+modes[s.mode][0]+'　⌄','flat')+'<span>'+routes[s.project][0]+'　/　'+(s.ms==='revise'?journal(s):s.n>6?'申请 '+s.phd+'　面试 '+s.job:mentors[s.mentor][0])+'</span>'+btn('track','研究档案 ›','flat')
}
function tour(){
show('tour',head('校园散步','pin')+'<p class="small">随时切换场景，不消耗时段。回到实验室就能摸猫。选中场景后也可以从这里安排活动。</p><div class="gallery">'+[9,0,1,2,3,4,5,6,7].map(n=>btn('placeMap:'+n,picture(n,'thumb')+'<span>'+places[n]+(s.visited.includes(n)?' ✓':'')+'</span>',n===s.place?'selected':'')).join('')+'</div><div class="note">'+sceneNames[s.place]+'</div>'+foot(btn('close','只切换场景')+btn('mapAction','安排'+names([2,2,0,4,5,4,2,5,5,1][s.place],s),'primary')),true)
}
function chooseMode(){
show('mode',head('这周更想做什么？','bulb')+'<p class="small">选择会保留到下次调整。改变侧重后，已排时段会重新计算。</p>'+modes.map(([n,d],i)=>i>=4&&s.n<=6?'<div class="rec">'+n+'　·　研二开放</div>':opt('focus:'+i,(s.mode===i?'✓ ':'')+n,d)).join(''),true)
}
function qualityHTML(){
return '<div class="quality">'+s.qual.map((v,i)=>'<div><small>'+grades[i]+'</small><strong>'+v+'</strong><i style="--fill:'+v*10+'%"></i></div>').join('')+'</div>'
}
function track(){
let question=routes[s.project]
show('track',head('《'+question[2]+'》','diary')+'<p>'+question[6]+'</p><div class="note">'+question[0]+'　·　'+question[1]+'<br>导师信任 '+s.trust+'/10，达到 7 后每次组会多恢复 5 心情。'+mentors[s.mentor][2]+'<br>'+s.traits.map(i=>talents[i][0]).join(' × ')+'</div><h3>研究记录</h3>'+
['提出问题','研究设计','取得证据','独立复核','整理初稿','正式接收'].map((t,i)=>'<div class="rec">'+([true,s.counts[0]>0,s.d>=6,s.ver>0,s.p>=14,s.pub][i]?'✓ ':'◇ ')+t+'</div>').join('')+
'<h3>稿件质量　<small>各项满分 10</small></h3>'+qualityHTML()+'<p>'+journal(s)+'</p><div class="small">阅读与探索提升新意，研究和复核提升可靠性，组会推进机制解释，写作提升表达和图表。'+(s.flags.discovery?'你已复核一次意外发现。':'追查异常有机会解锁第三本期刊。')+'</div>'+
outlets.map(([n,d,c],i)=>'<div class="rec">'+(fit(s,i)?'✓ ':'◇ ')+n+'　'+c+'</div>').join('')+
'<h3>毕业清单</h3>'+['第 6 周开题　学分 6、汇报 4','第 12 周中期　证据 16、论文 10','第 18 周　四项满格、心情 ≥ 15'].map((x,i)=>'<div class="rec">'+(s.checks[i]===undefined?'◇ ':s.checks[i]?'✓ ':'补交 ')+x+'</div>').join('')+'<p class="small">学分 6，汇报 12，证据 34，论文 30。论文接收与毕业分别结算。研二起在「本周侧重」积累申请和面试次数。</p>'+foot(btn('help','生存指南')+btn('close','回到工位','primary')),true)
}
function help(){
show('help',head('实验室生存指南','book')+'<p>三年共 18 个关键周。选三张卡开始一周，行动从左到右结算，可以重复。点已选项可撤回。精力不够时先睡一觉。</p><div class="note">第 18 周学分 6、汇报 12、证据 34、论文 30、心情至少 15 就能毕业。开题和中期没通过可以继续追赶。心情低于 25，研究和写作每次少产出 1。</div>'+
acts.map((a,i)=>'<div class="rec">'+icon(a[1])+'<b>'+names(i,s)+'</b>'+tag(cost(s,i,-1))+'<div>'+(i===1?routes[s.project][1]+' 研究基础产出 2，有灵感时可消耗 1 点额外增加 1 份。':a[3].replaceAll('实验','研究').replaceAll('数据','证据'))+'</div></div>').join('')+
'<h3>特质与导师</h3>'+s.traits.map(i=>'<p>'+talents[i].join('　')+'</p>').join('')+'<p>'+mentors[s.mentor][2]+'</p><p>周末恢复 '+recharge(s)+' 点精力，心情 +'+(s.mentor===4?7:2)+'。精力和心情上限 100，灵感 9，默契 12。卡片小字会按目前排程更新。事件显示基础效果，实际变化受上限及特质影响。</p><p>研二后可以准备深造或求职。点「本周侧重」切换。群聊的六次约定可以婉拒，答应后记得安排相邻行动。</p><p>最早在证据 16、论文 14 时可投稿。送审、补充验证和复审都需要时间，建议至少预留四周。</p><p class="small">数字 1–6 排程，退格键撤销末项，回车开始本周，Esc 关闭浮窗。点音符开关声音。齿轮菜单可导出完整存档。</p>'+foot(btn('track','研究档案')+btn('close','明白了','primary')),true)
}
function papers(){
let headText=cap('研究记录　/　'+date(s.n),'mail')
if(s.phase==='anomaly')show('anomaly',headText+'<h2>那个解释不了的点</h2><p>'+routes[s.project][7]+'</p>'+opt('anomaly:0','顺着异常追下去','精力 −12。探索模式、已复核或有好奇特质时能立刻发现线索，否则需再复核。')+opt('anomaly:1','先把原问题做扎实','证据 +3，可靠性 +3')+opt('anomaly:2','邀隔壁组联合排查','默契 +2，下周得到对照记录'))
if(s.phase==='submit')show('submit',headText+'<h2>'+(s.rejections?'退稿后，下一站去哪？':'把稿子送到哪里？')+'</h2>'+qualityHTML()+'<p class="small">按投稿时的稿件判定。未匹配会被编辑退回，匹配后进入外审。还剩 '+(18-s.n)+' 周，复审也要占一周。</p>'+outlets.map(([n,d,c],i)=>opt('submit:'+i,n+(fit(s,i)?'　✓ 符合要求':'　△ 暂不匹配'),d+' · '+c)).join('')+foot((s.n<17?btn('submit:3','再打磨一周'):'')+btn('submit:4','本局暂缓投稿')))
if(s.phase==='review'){
let r=referee[s.reviewer]
show('review',headText+'<h2>Reviewer #'+(s.reviewer+1)+' · '+(s.major?'大修':'小修')+'</h2><p>'+r[0]+'</p><div class="note">编辑请你逐条回应。选择不当会多一次文字返修。'+(s.major?'还需要补充研究。':'')+'</div>'+r.slice(1,4).map((x,i)=>opt('review:'+i,x)).join(''))
}
if(s.phase==='share'){[523,659,784,1047].forEach((f,i)=>tone(f,1,'triangle',.08,.18*i))
show('share',cap('收件箱　/　07:23','mail')+'<h2>We are pleased to inform you…</h2>'+picture(5)+'<p>《'+outlets[s.journal][0]+'》正式接收了你的论文。窗外有人在扫落叶。你把屏幕亮度调高了一格，又读了一遍。</p><b>想先告诉谁？</b>'+['周老师','家里人','一起熬夜的小满','先自己高兴一会儿'].map((x,i)=>opt('share:'+i,x)).join(''))}
}
function epi(){
let n=s.epilog.length,a=(s.end===0?afters:jobs)[n]
show('epilogue',cap('后续篇 · '+a[0],'flag')+picture((s.end===0?[2,6,1,0]:[0,1,7])[n])+(n?'<div class="note">'+s.epilog[n-1][2]+'</div>':'')+'<p>'+a[1]+'</p>'+opt('epi:0',a[2])+opt('epi:1',a[3]))
}
function person(){
if(s.late>=8)return '夜间灵感捕手'
if(s.ver>=4)return '复现守门员'
if(s.pats>=10)return '猫认可的学者'
if(countKept(s)>=4)return '课题组的定心丸'
if(s.rewrites>=4)return '最终版收藏家'
return talents[s.traits[0]][0]+'型研究者'
}
function ending(){
let v=endings[s.end],ok=!!s.flags.grad
show('end',cap('结局 '+num(s.end+1)+'　/　'+endings.length,'cup')+'<h2>'+v[0]+'</h2>'+picture(ok?8:5,'endpic')+'<p>'+v[1]+'</p>'+(s.end===9?'<blockquote>你曾经以为自己什么都没有留下。</blockquote>':'')+
s.epilog.map(a=>'<p class="small"><b>'+a[0]+'</b>　'+a[2]+'</p>').join('')+
'<div class="note">'+s.name+'　·　'+person()+'<br>《'+routes[s.project][2]+'》　'+routes[s.project][0]+'<br>研究 '+s.counts[1]+' 次　组会 '+s.counts[2]+' 次　摸猫 '+s.pats+' 次<br>投稿 '+s.submissions+' 次　编辑退稿 '+s.rejections+' 次　熬夜 '+s.late+' 次<br>挑战 '+s.wins+'/3　PPT '+s.talks+'/3　兑现约定 '+countKept(s)+'/6<br>'+journal(s)+(s.stage===3?'<br>纪念任务 · '+legacy[s.legacy][3]:'')+'</div>'+lastLetter()+foot(btn('card','保存纪念卡 ↓','primary')+btn('export','导出完整日记 ↓'))+foot(btn('album','纪念册')+btn('settings','存读档')+btn('reset','重新入学')))
}
function about(){show('about',head('关于 404','book')+'<p>'+tagline+'</p><p>Neal Peng　·　The Grad Diaries</p><p>谨献给每一个曾经在深夜改过「最终版」的人。人物、学校、期刊和评价规则均属虚构。</p><p class="small">游戏采用 AI 辅助编程、插画和叙事创作，音乐由浏览器合成。进度保存在本机，使用齿轮菜单可备份。建议定期导出。</p>'+foot(btn('close','收好','primary')),true)}
