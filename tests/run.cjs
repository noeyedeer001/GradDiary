// Deterministic state simulations + headless command and save/restore regression tests.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const html=fs.readFileSync('docs/index.html','utf8'),src=fs.readFileSync('src/index.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
let seed=45;const math=Object.create(Math);math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
const source=[...src.matchAll(/<script src="(.+?)"><\/script>/g)].map(m=>fs.readFileSync(path.join('src',m[1]),'utf8')).join('\n;\n')
let record=null,els={},events={},writes=0
let get=k=>els[k]??={style:{setProperty(){}},dataset:{},classList:{toggle(){}},focus(){},setAttribute(){},addEventListener(){},hidden:true}
const env={console,assert,Math:math,localStorage:{getItem(){return record},setItem(k,v){record=v;writes++}},document:{documentElement:get('root'),getElementById:get,querySelector:get,querySelectorAll(){return []},addEventListener(k,v){events[k]=v}},setTimeout(){},clearTimeout(){},window:{}}
let cmd=key=>events.click({target:{closest:()=>({dataset:{do:key}})}})
const reload=()=>vm.runInNewContext(script,{...env})
reload()
assert(get('front').innerHTML.includes('本游戏已通过同行评审，但审稿人仍建议补充实验。'))
for(let op of ['about','close','settings','close','album','close','new','field:3','mentor:1','traits','shuffle','enter','tour','placeMap:2','placeMap:9','close','track','help','close','chat','close','cat','cat','mode','focus:2','add:0','add:1','add:2','settings','store:0','close','del:2','settings','load:0','yesload:0','go'])cmd(op)
assert.equal(JSON.parse(record).s.phase,'event')
assert.equal(JSON.parse(record).s.pats,1)
reload();cmd('choose:0');assert.equal(JSON.parse(record).s.phase,'report')
cmd('next');assert.equal(JSON.parse(record).s.n,2)
cmd('chat');cmd('reply:1');cmd('close');cmd('settings');cmd('reset');cmd('yesreset')
assert.equal(JSON.parse(record).s.phase,'home')
console.log('Standalone initial UI and 3-slot save tests OK')
const cases=`
for(let i=0;i<3;i++){let x=fresh();x.n=13;x.legacy=i;x.bonus=[];for(let [m,a,b] of legacy[i][4]){x.mode=m;x.plan=[a,b,5];ceremony(x);x.n++}assert.equal(x.stage,3);assert(x.flags[legacy[i][2]])}
assert.equal(new Set(pool.map(x=>x[0])).size,pool.length)
let outcomes=Array.from({length:6},()=>({runs:0,grad:0,published:0,ready:0,end:0}))
let seen=new Set(),done=new Set(),phases=new Set(),pub=new Set(),traits=new Set(),advisors=new Set(),evs=new Set(),surprises=0
for(let t=0;t<2400;t++){
let z=fresh(),p=t%6,f=Math.floor(t/6)%5
z.project=p;z.mentor=t%7;z.traits=shuffled(11).slice(0,2);z.easy=t%11===0
advisors.add(z.mentor);z.traits.forEach(x=>traits.add(x));enroll(z)
let ready=0
function ui(){
if(t>=12)return
s=z;db.s=z;phase()
assert.equal(s.phase,z.phase)
assert(safeGame(JSON.parse(JSON.stringify(s))),'save state '+z.phase+' '+z.n)
assert(!$('pop').innerHTML?.includes('undefined'),'undefined markup in '+z.phase)
}
for(let n=1;n<=18;n++){
assert.equal(z.n,n);assert.equal(z.phase,'plan');if(n===13)z.legacy=t%3
if(f<3&&n%2===0){z.pats++;change(z,{m:3})}
let invite=current(z),commit=f===0&&invite
if(commit)z.chats[n]=1
if(f!==4)z.mode=n<7?(n%2?0:2):n<=11?f===1?4:f===2?5:1:n%3
let draft=z
for(let k=0;k<3;k++){
let id=shuffled(6)[0]
if(f<3){
id=draft.e<25?5:draft.c<6?0:draft.ms==='revise'&&draft.needD?1:draft.ms==='revise'&&draft.needP?3:draft.g<12&&(draft.d>draft.g||n%4===0)?2:draft.m<30||draft.b<4?4:draft.d<=draft.p||draft.d<34&&draft.p===30?1:draft.p<30?3:draft.b<12?4:5
if(commit)id=[5,...invite[7]][k]
}
if(f===3)id=draft.e<24?5:1
let r=simulate(z,z.plan.concat(id))
if(r.error){id=5;r=simulate(z,z.plan.concat(id))}
z.plan.push(id);draft=r.t
}
ui()
let old=JSON.stringify(z),plan=simulate(z,z.plan);assert.equal(old,JSON.stringify(z))
assert(startWeek(z))
assert.deepEqual(z.qual,plan.t.qual)
if(z.phase==='anomaly'){ui();anomaly(z,t%3);surprises++}
let v=eventView(z);assert(v.length>=5)
if(z.ev.type==='story'){seen.add(z.ev.index);assert(!evs.has(n+'-'+z.ev.index+'-'+t));evs.add(n+'-'+z.ev.index+'-'+t)}
ui()
choose(z,z.ev.type==='quiz'&&f!==4?z.ev.ans:shuffled(2)[0])
for(let step=0;step<8&&z.phase!=='report';step++){
ui();phases.add(z.phase)
if(z.phase==='submit')submit(z,z.submissions>=1||f<2?0:shuffled(3)[0])
else if(z.phase==='review')replyReview(z,f===4?1:referee[z.reviewer][4])
else if(z.phase==='share')celebrate(z,t%4)
else if(z.phase==='slide'){z.slide.picked=f===4?[2,3]:[0,1];evaluateSlide(z)}
else throw Error(z.phase)
}
ui();pub.add(z.ms)
assert.equal(z.phase,'report');assert.equal(z.logs.length,n)
for(let k in caps)assert(z[k]>=0&&z[k]<=caps[k])
assert(z.p<=z.d+2)
if(!ready&&qualifies(z))ready=n
advance(z)
}
assert.equal(z.phase,'defense');ui()
if(f<3){let q=outcomes[p];q.runs++;q.grad+=Number(qualifies(z)&&z.m>=15);q.published+=Number(z.pub>0);q.ready+=Number(!!ready&&ready<14);q.end+=ready||19}
for(let id of paths(z)){
let c=JSON.parse(JSON.stringify(z));finish(c,id)
while(c.phase==='epilogue')continueAfter(c,t%2)
assert.equal(c.phase,'end');assert.equal(c.end,id);done.add(id)
if(t<12){s=c;phase();assert(safeGame(c));album();log();ending()}
}
}
console.log('Cases',2400,'weeks',43200,'events',seen.size,'of',pool.length,'endings',[...done],'traits',traits.size,'mentors',advisors.size,'badges',badges.length,'publication',[...pub],'anomalies',surprises)
console.table(outcomes)
assert.equal(done.size,endings.length);assert.equal(seen.size,pool.length)
assert.equal(traits.size,11);assert.equal(advisors.size,7)
assert(!safeGame({...fresh(),name:'<img>'}));assert.equal(legacy.length,3);assert.equal(badges.length,37);for(let i=0;i<3;i++){assert.equal(legacy[i][4].length,3)}
console.log('All checks passed')
`
record=null
vm.runInNewContext(source+'\n'+cases,{...env})
