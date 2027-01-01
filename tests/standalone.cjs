const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict')
const script=fs.readFileSync(path.resolve(__dirname,'../docs/index.html'),'utf8').split('<script>')[1].split('</script>')[0]
let seed=133;const math=Object.create(Math);math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
let current,events={},files=[],drawn=0,els={},clicks=0,refreshes=0
const el=id=>els[id]??={hidden:true,style:{setProperty(){}},addEventListener(event,cb){events[id+event]=cb},classList:{toggle(){}},dataset:{},focus(){},setAttribute(){}}
const document={documentElement:el('root'),getElementById:el,querySelector:el,querySelectorAll:()=>[],addEventListener(e,h){events[e]=h},body:{appendChild(){}},createElement(tag){
if(tag==='canvas')return {getContext(){return {drawImage(){drawn++},fillRect(){},strokeRect(){},fillText(){}}},toBlob(h){h(new Blob(['test']))}}
return {click(){files.push(this.download)},remove(){}}
}}
const state=()=>JSON.parse(current).s
const boot=()=>{refreshes++;vm.runInNewContext(script,{Math:math,console,document,window:{},localStorage:{getItem:()=>current,setItem(k,v){current=v}},setTimeout(){},clearTimeout(){},URL,Blob,Image:class {async decode(){}}})}
const press=v=>{clicks++;events.click({target:{closest:()=>({dataset:{do:v}})}})}
async function verify(){
boot()
for(const v of ['new','field:0','mentor:4','easy','traits','trait:2','trait:8','enter','tour','placeMap:2','placeMap:9','close'])press(v)
const plan=[[0,1,2],[5,1,4],[0,1,3],[5,1,3],[5,0,2],[5,1,2],[5,1,3],[5,1,3],[5,1,2],[5,1,3],[4,5,3],[5,1,2],[5,1,3],[5,4,2],[5,1,3],[5,1,3],[5,3,1],[5,1,3]]
let recovered=new Set
for(let n=1;n<=18;n++){
 assert.equal(state().n,n)
 press('cat')
 if([2,5,8,11,14,17].includes(n)){press('chat');press('reply:1');press('close')}
 if(n===13){press('legacy');press('legacyPick:0');press('close')}
 press('mode');press('focus:'+(n>6&&n<=11?5:2))
 for(let id of plan[n-1])press('add:'+id)
 if(n<=3){press('settings');press('store:'+(n-1));press('close')}
 assert.equal(state().plan.length,3,'invalid week '+n)
 press('go')
 for(let r=0;r<9;r++){
 let z=state()
 if(!recovered.has(z.phase)){boot();assert.equal(state().phase,z.phase);recovered.add(z.phase)}
 if(z.phase==='anomaly')press('anomaly:0')
 else if(z.phase==='event')press('choose:'+(z.ev.ans??1))
 else if(z.phase==='submit')press('submit:0')
 else if(z.phase==='review')press('review:'+z.reviewer)
 else if(z.phase==='share')press('share:2')
 else if(z.phase==='slide'){press('place:0');boot();assert.equal(state().slide.picked.length,1);press('place:1');press('speak')}
 else if(z.phase==='report'){press('next');break}
 else throw Error('unknown '+z.phase)
 }
}
assert.equal(state().phase,'defense')
assert.equal(state().logs.length,18)
assert.equal(state().pub,1)
assert(el('pop').innerHTML.includes('继续读博'))
press('finish:0')
while(state().phase==='epilogue'){boot();press('epi:0')}
assert.equal(state().end,0);boot()
press('export');press('card');await new Promise(r=>setImmediate(r));assert.equal(drawn,1)
press('settings');press('backup')
let keep=current
press('load:1');press('yesload:1');assert.equal(state().n,2)
press('settings');await events.filechange({target:{files:[{size:keep.length,text:async()=>keep}]}})
press('restore')
assert.equal(state().phase,'end');assert.equal(files.length,3);assert(JSON.parse(current).slots.every(Boolean))
if(process.argv.includes('--fixture')){
 const dest=path.join(__dirname,'../test-results')
 fs.mkdirSync(dest,{recursive:true})
 fs.writeFileSync(path.join(dest,'campaign.json'),keep)
}
console.log('Full campaign, all slot writes, JSON restore and export handlers OK.',{clicks,refreshes,files})
}
verify().catch(e=>{console.error(e);process.exitCode=1})
