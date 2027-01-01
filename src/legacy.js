const legacy=[
['给下届留一套能复现的记录','按顺序完成三次交接，获得 2 份申请材料。','replica','复现之火',
[[2,0,1,'找回当年的输入和设置','我翻到两年前的批注，上面写着“未来的我一定知道”。抱歉，他不知道。'],
[2,1,3,'独立复核并写下偏差','重复值没有完全重合，但我终于能解释它们之间的距离。'],
[3,3,2,'用一页纸教会另一人','小陆照着记录做完了最后一步。原来我不用一直守在这里。']]],
['带着原型去一趟校外','接住三轮真实反馈，获得 2 次面试经验。','outside','走出四楼',
[[4,4,2,'请一个外行来听组会','对方只问了一个问题。你这个东西，我什么时候用得上？'],
[0,1,4,'做一次研究，再找人试用','原来她希望在手机上看结果。昨天我还在改大屏投影的颜色。'],
[4,3,2,'把反馈整理成演示稿','第一次展示结束，后排有人问能不能带走试试。我说好。']]],
['给 404 留下一本相册','收齐三张照片，获得 12 心情和 2 默契。','photo','有空常来',
[[0,4,5,'拍下散场后的周末','拍完合照，大家就地分掉了食堂最后一袋糖炒栗子。'],
[1,1,2,'拍下组会亮灯的瞬间','照片里每个人都在看屏幕。只有我知道，下一秒全楼就停电了。'],
[3,4,3,'采访同门，给照片写注脚','最后一张照片里没人。小满说，留给以后坐进来的人吧。']]]
]
const shortActions=['阅读','研究','组会','写作','社交','睡觉']
function goal(s){
if(s.legacy==null||s.legacy<0)return '研三 · 想留点什么？'
const v=legacy[s.legacy],t=v[4][s.stage]
return t?'第 '+(s.stage+1)+' 站 · '+modes[t[0]][0]+' · '+shortActions[t[1]]+' → '+shortActions[t[2]]:'✓ '+v[3]+'　已完成'
}
function ceremony(s){
if(s.legacy==null||s.legacy<0||s.stage>=3)return
let v=legacy[s.legacy],t=v[4][s.stage]
if(s.mode!==t[0]||!s.plan.some((x,i)=>x===t[1]&&s.plan[i+1]===t[2]))return
s.stage++
add(s,'研三纪念 · '+t[3],{i:1},t[4])
if(s.stage===3){
mark(s,v[2])
if(s.legacy===0)s.phd+=2
if(s.legacy===1)s.job+=2
add(s,v[3],s.legacy===2?{b:2,m:12}:{m:6},['交接完成。申请材料 +2。','演示完成。面试经验 +2。','相册的第一页写着，想家时可以翻开。'][s.legacy])
}
}
function legacyPage(){
let selected=s.legacy!=null&&s.legacy>=0
let choices=legacy.map(([name,award,flag,done,list],j)=>selected&&s.legacy!==j?'':(selected?'<h3>'+name+'</h3><p>'+award+'</p>':opt('legacyPick:'+j,name,award))+'<div class="note">'+list.map(([m,x,y,n],i)=>'<div>'+(selected&&i<s.stage?'✓ ':'◇ ')+n+'<br><small>'+modes[m][0]+'　·　'+shortActions[x]+' → '+shortActions[y]+'</small></div>').join('<hr>')+'</div>').join('')
show('legacy',head('毕业前，想留点什么？','diary')+'<p>可选任务，每周推进一站。在指定侧重下相邻安排两项行动。按顺序完成三站，收下一段专属回忆。选择后本局保留，没完成也不影响毕业。</p>'+choices+foot((selected&&s.stage<3?btn('applyLegacy','切换到本阶段侧重','primary'):'')+btn('close',selected?'回到工位':'再想想')),true)
}
for(const v of legacy)badges.push([v[2],v[3],v[0],'diary'])
