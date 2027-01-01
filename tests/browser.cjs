// Optional integration tests for the release. Only serves this project's HTML on a loopback socket.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict'),pw=require('playwright')
const html=fs.readFileSync(path.resolve(__dirname,'../docs/index.html'))
const files=new Map([['/',html],['/index.html',html]])
for(const name of ['about.html','assets/room.png','assets/campus.png']){
 files.set('/'+name,fs.readFileSync(path.resolve(__dirname,'../docs',name)))
}
const server=http.createServer((req,res)=>{
 if(!files.has(req.url)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',req.url.endsWith('.png')?'image/png':'text/html;charset=utf-8')
 res.end(files.get(req.url))
})
const dir=path.join(__dirname,'../test-results')
const fixture=path.join(dir,'campaign.json')
const engines=['chromium','firefox','webkit']
const requested=process.argv[2]
if(requested)assert(engines.includes(requested))
if(!fs.existsSync(fixture))require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'standalone.cjs'),'--fixture'])
async function check(engine,width,height){
 const browser=await pw[engine].launch({headless:true})
 let page
 const label=engine+'-'+width
 const snap=stage=>page.screenshot({path:path.join(dir,label+'-'+stage+'.png'),animations:'disabled',fullPage:true})
 try{
 page=await browser.newPage({viewport:{width,height},acceptDownloads:true,locale:'zh-CN',reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000)
 const base='http://127.0.0.1:'+server.address().port
 await page.goto(base+'/about.html')
 const click=async key=>page.locator('[data-do="'+key+'"]:visible').first().click()
 const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await page.locator('figure img').evaluate(img=>img.decode())
 await fits();await snap('00-preview')
 await page.locator('#options button').first().click()
 await page.locator('#options button').first().click()
 await page.getByText(/其中一杯我记到毕业/).waitFor()
 await page.locator('#routes button').last().click()
 await page.getByText('最后一个反例',{exact:true}).waitFor()
 await fits()
 await page.locator('#fullGame').click()
 await page.waitForURL(base+'/index.html')
 await page.getByText('本游戏已通过同行评审，但审稿人仍建议补充实验。').waitFor()
 await page.locator('#arrival').waitFor({state:'hidden'})
 await page.locator('#illustration').evaluate(img=>img.decode())
 await page.evaluate(async()=>{
  const cs=getComputedStyle(document.documentElement)
  const urls=[cs.getPropertyValue('--room'),cs.getPropertyValue('--campus')].map(v=>v.match(/url\(["']?([^"')]+)["']?\)/)?.[1])
  if(!urls[0]||!urls[1])throw Error('Missing scene art CSS vars')
  await Promise.all(urls.map(u=>{const i=new Image();i.src=u;return i.decode()}))
 })
 await page.evaluate(()=>document.fonts.ready)
 await fits();await snap('01-cover');await click('new')
 await page.locator('#nickname').fill('小满同学')
 await click('field:1');await click('mentor:3');await fits();await snap('02-profile')
 await click('traits');await click('trait:2');await click('trait:7');await click('enter')
 await fits();await snap('03-desk')
 await click('music');await page.locator('#sound.off').waitFor({state:'detached'})
 await click('music');await page.locator('#sound.off').waitFor()
 for(let key of ['tour','placeMap:2','placeMap:9','close','cat','mode','focus:1','add:0','add:1','add:2','settings','store:0','close','go'])await click(key)
 await snap('04-story');await page.reload()
 await click('choose:0');await click('next');await click('chat');await click('reply:1');await click('close')
 await page.getByText('本周约定',{exact:true}).first().waitFor()
 await fits();await click('settings')
 const data=page.waitForEvent('download');await click('backup')
 const save=JSON.parse(fs.readFileSync(await (await data).path(),'utf8'));assert.equal(save.s.n,2)
 await click('load:0');await click('yesload:0')
 await page.getByText('第 01 / 18 周',{exact:true}).waitFor()
 await click('settings')
 await page.locator('#file').setInputFiles(fixture)
 await click('restore')
 await page.locator('[data-do="card"]').waitFor()
 await snap('05-graduation')
 for(const key of ['card','export']){
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:15000}),click(key)])
  const bytes=fs.readFileSync(await download.path())
  if(key==='card'){
   assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
   assert.equal(bytes.readUInt32BE(16),1080);assert.equal(bytes.readUInt32BE(20),1480)
   fs.writeFileSync(path.join(dir,label+'-06-card.png'),bytes)
  }else assert(bytes.toString('utf8').includes('毕业留言簿'))
 }
 assert.deepEqual(errors,[]);console.log(engine,width,'passed')
 }catch(e){
  if(page&&!page.isClosed())await snap('failed').catch(()=>{})
  throw e
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',async()=>{try{
 for(let engine of requested?[requested]:engines)for(let [w,h] of [[1366,768],[390,844]]){
  try{await check(engine,w,h)}catch(e){console.error(engine,w,e);process.exitCode=1}
 }
} catch(e){console.error(e);process.exitCode=1}finally{server.close()}})
