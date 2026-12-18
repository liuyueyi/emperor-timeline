import {preview} from 'vite'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({preview:{host:'127.0.0.1',port:4188}})
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 const page=await browser.newPage({viewport:{width:1440,height:960}})
 await page.addInitScript(()=>localStorage.setItem('scroll-background','pixel'))
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(15000)
 await page.goto(server.resolvedUrls.local[0])
 await page.locator('.pixel-walker[data-adjusting=true]').first().waitFor()
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.locator('.pixel-walker[data-adjusting=false]').first().waitFor()
 await page.emulateMedia({reducedMotion:'no-preference'})
 if(await page.locator('.mode').getAttribute('aria-pressed')==='false')await page.locator('.mode').click()
 const input=page.getByLabel('跳转年份')
 for(const [year,kind] of [[-220,'qin'],[-100,'han'],[245,'sanguo'],[300,'jin'],[608,'sui'],[930,'wudai'],[1043,'song'],[1320,'yuan'],[1410,'ming'],[1770,'qing']]){
  await page.getByLabel('播放设置').click()
  await input.fill(String(year));await input.press('Enter')
  await page.waitForTimeout(1000)
  const range=await page.locator('.scene').getAttribute('data-kind')
  console.log(year,range)
  assert.equal(range,kind)
  const art=year===-100?'xihan':year===930?'houtang':kind
  await page.waitForFunction(k=>[...document.querySelectorAll('.mountains')].every(i=>i.src.endsWith('/'+k+'.png')&&i.naturalWidth===1536&&i.style.opacity==='1'),art)
  const box=await page.locator('.scene').boundingBox()
  await page.screenshot({path:'docs/range-legacy-'+art+'.png',clip:{x:0,y:box.y-40,width:1440,height:box.height+80}})
 }
 const years={
  beiwei:490,liusong:450,xixia:1090,nanqi:490,liang:525,chen:570,dongwei:540,xiwei:540,
  beiqi:560,beizhou:570,liao:1020,jurchen:1180,chu:-204,hanwang:-204,xihan:-100,xin:15,
  gengshi:24,donghan:120,houliang:915,houtang:930,houjin:940,houhan:949,houzhou:955
 }
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:width===390?844:960})
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'})
  for(const [scope,year] of Object.entries(years)){
   await page.goto(server.resolvedUrls.local[0]+'?year='+year+'&polity=polity:'+scope)
   await page.waitForSelector('.incoming .mountains')
   const img=page.locator('.incoming .mountains').first()
   assert.ok((await img.getAttribute('src')).endsWith('/'+scope+'.png'),scope+' '+await img.getAttribute('src'))
   await page.waitForFunction(()=>[...document.querySelectorAll('.incoming .mountains')].every(i=>i.naturalWidth===1536&&i.naturalHeight===360))
   await page.screenshot({path:'docs/range-'+scope+'-'+width+'.png'})
   console.log(width,scope)
  }
 }
 for(const [year,art] of [[712,'early'],[713,'panorama'],[835,'panorama'],[836,'late']]){
  await page.goto(server.resolvedUrls.local[0]+'?year='+year)
  await page.waitForSelector('.incoming .mountains[src$="/'+art+'.png"]')
 }
 await page.route('**/ranges/beiwei.png',r=>r.abort())
 await page.goto(server.resolvedUrls.local[0]+'?year=490&polity=polity:beiwei')
 await page.waitForSelector('.incoming .mountains[src$="/jin.png"]')
 assert.deepEqual(errors,[])
 console.log('ranges passed')
}finally{await browser?.close();await server.close()}
