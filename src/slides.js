// One slide, two blocks. Both order and the two choices persist mid-round.
const slides={
6:['开题','周老师','“这个方向我听懂了。你自己想解决的那一个问题，能不能用一页讲清楚？”','先说哪里卡住了，再说打算怎么验证。',
['现有方案的缺口','两组可对比的方案','发展史，从公元前讲起','三分钟校徽动画','堆满一页的参考文献','一张巨大的地球夜景'],
'一句话讲清问题，再用两组对照把想法落到实处。','老师按住了翻页笔。“停，就这一页。后面的可以不放了。”'],
12:['中期','老陈','“我拿着你的这一页，换一位同学，能把结果做出来吗？”','先把条件交代清楚，再给出判断是否复现的依据。',
['研究对象与前提条件','多次测量的波动范围','最漂亮的那一次','仪器购置价格','一张开机成功的照片','配色方案与字体'],
'交代样品和条件，让别人知道怎样重做。给出重复测量的波动，让别人知道怎样比对。','老陈从眼镜上方瞥了我一眼。“这一页回头给我，我贴机房。”'],
18:['毕业答辩','答辩主席','“最后一个问题。你最有把握的结论是什么？它在哪些情况下可能不成立？”','先给证据，再交代边界。',
['对照数据与核心结论','适用范围与局限','本领域广阔前景','过去三年的打卡记录','致谢，字号加大','论文影响因子'],
'选最能支持结论的对照证据，也说清楚哪些情形还没验证。','老师点点头，把手里的纸翻了过去。“好。我没有问题了。”']
}
function beginSlide(s){
s.slide={order:shuffled(6),picked:[]}
s.phase='slide'
}
function evaluateSlide(s){
let a=s.slide.picked
if(s.phase!=='slide'||a.length!==2)return
let v=slides[s.n],right=a[0]===0&&a[1]===1,half=a.includes(0)&&a.includes(1)
if(right){s.talks++;if(s.talks===3)mark(s,'talk')}
add(s,v[0]+' · '+(right?'一页讲清':'现场改稿'),right?{m:8,i:1,g:1}:{i:1},'我放上了“'+v[4][a[0]]+'”和“'+v[4][a[1]]+'”。'+(right?v[6]:(half?'两块都找对了，调换一下讲述顺序更清晰。':'老师指了指屏幕。')+v[5]))
s.slide=null
settle(s)
}
function slideView(){
let v=slides[s.n],p=s.slide.picked
let page=`<div class="slide"><small>404 LAB　/　${v[0]}　　　01 / 01</small><h3>${projects[s.project][2]}</h3>${[0,1].map(j=>btn('remove:'+j,'0'+(j+1)+'　'+(p[j]===undefined?'＋ 放入内容':v[4][p[j]]+'　×'),p[j]===undefined?'blank':'filled')).join('')}</div>`
show('slide',cap('一页 PPT 挑战　/　'+v[0],'board')+'<h2>还有 30 秒，投影亮了</h2>'+bubble(v[1],v[2])+page+'<p class="small">按顺序选两块内容，点上方已选项可撤回。不限时。'+v[3]+'</p><div class="tiles choices">'+s.slide.order.map(i=>btn('place:'+i,v[4][i],p.includes(i)?'picked':'')).join('')+'</div>'+foot(btn('speak',p.length===2?'就讲这一页 ▶':'已选择 '+p.length+' / 2', 'primary')))
}
function plot(ev){
const nums=ev.options.map(([v])=>Number(v.split('　　')[1].split(' ')[0]))
let points=nums.map((v,i)=>[51+79*i,20+(30-v)*4])
return `<svg class="plot" role="img" aria-label="五种方案的偏差曲线" viewBox="0 0 410 190">
${[0,10,20,30].map(v=>`<path d="M43 ${20+4*v}h348" stroke="#496470"/><text x="32" y="${24+4*v}" text-anchor="end">${30-v}</text>`).join('')}
<polyline fill="none" stroke="#80ebdc" stroke-width="3" points="${points.map(p=>p.join(',')).join(' ')}"/>
${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" fill="#ffce71"/><text x="${x}" y="165" text-anchor="middle">${1+i}</text>`).join('')}
<text x="388" y="181" text-anchor="end">编号</text><text x="8" y="11">偏差</text></svg>`
}
