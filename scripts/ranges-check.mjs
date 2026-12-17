import {preview} from 'vite'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({preview:{host:'127.0.0.1',port:4188}})
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 const page=await browser.newPage({viewport:{width:1440,height:960}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 await page.goto(server.resolvedUrls.local[0])
 await page.locator('.pixel-walker[data-adjusting=true]').first().waitFor()
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.locator('.pixel-walker[data-adjusting=false]').first().waitFor()
 await page.emulateMedia({reducedMotion:'no-preference'})
 if(await page.locator('.mode').getAttribute('aria-pressed')==='false')await page.locator('.mode').click()
 const input=page.getByLabel('跳转年份')
 for(const [year,kind] of [[-220,'qin'],[-100,'han'],[245,'sanguo'],[300,'jin'],[608,'sui'],[930,'wudai'],[1043,'song'],[1320,'yuan'],[1410,'ming'],[1770,'qing']]){
  await input.fill(String(year));await input.press('Enter')
  await page.waitForTimeout(1000)
  const range=await page.locator('.scene').getAttribute('data-kind')
  console.log(year,range)
  assert.equal(range,kind)
  await page.waitForFunction(k=>[...document.querySelectorAll('.mountains')].every(i=>i.src.endsWith('/'+k+'.png')&&i.naturalWidth===1536&&i.style.opacity==='1'),kind)
  const box=await page.locator('.scene').boundingBox()
  await page.screenshot({path:'docs/range-'+kind+'.png',clip:{x:0,y:box.y-40,width:1440,height:box.height+80}})
 }
 assert.deepEqual(errors,[])
 console.log('ranges passed')
}finally{await browser?.close();await server.close()}
