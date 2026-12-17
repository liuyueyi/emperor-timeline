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
 await page.addInitScript(()=>{
  const create=window.Audio
  window.Audio=class extends create{constructor(){super();window.voice=this}}
 })
 await page.goto(server.resolvedUrls.local[0])
 const button=name=>page.getByRole('button',{name,exact:true})
 const speak=()=>page.waitForFunction(()=>window.voice&&!voice.paused&&voice.currentTime>.25)
 const jump=async year=>{
  const input=page.getByLabel('跳转年份')
  await input.fill(String(year))
  await input.press('Enter')
  await page.waitForFunction(y=>document.querySelector('.year-ruler').getAttribute('aria-valuenow')===String(y),year)
 }
 const dock=page.locator('.tools')
 const pos=async()=>page.evaluate(()=>{
  const box=s=>document.querySelector(s).getBoundingClientRect()
  const mid=s=>box(s).left+box(s).width/2
  return [(mid('.walker')-box('.scene').left)/box('.scene').width,mid('.walker')-mid('.year-focus'),box('.tools').bottom-innerHeight]
 })
 await button('自动播放').click()
 await speak()
 await button('暂停播放').click()
 assert(await page.evaluate(()=>voice.paused))
 await button('关闭讲解').click()
 for(const year of [618,755,906]){
  await jump(year)
  await page.waitForTimeout(480)
  const [p,d,h]=await pos()
  console.log(year,p,d,h)
  assert(Math.abs(d)<2&&Math.abs(h)<1)
  assert(year===618?p<.23:year===755?p>.46&&p<.56:p>.82)
  await page.screenshot({path:'docs/journey-'+year+'.png'})
 }
 await jump(617)
 await page.waitForTimeout(850)
 await jump(618)
 await page.locator('.outgoing').waitFor({state:'attached'})
 await page.waitForTimeout(465)
 await page.screenshot({path:'docs/journey-turn.png'})
 await page.locator('.outgoing').waitFor({state:'detached'})
 await jump(617)
 await page.waitForTimeout(1350)
 const paper=await page.locator('.incoming .scroll-paper').boundingBox()
 const px=paper.x+paper.width*.5,py=paper.y+paper.height*.6
 await page.mouse.move(px,py)
 await page.mouse.down()
 await page.mouse.move(px-245,py,{steps:12})
 await page.mouse.up()
 assert(+await page.locator('.year-ruler').getAttribute('aria-valuenow')>=620)
 assert.equal(await page.locator('.scene').getAttribute('data-kind'),'tang')
 await page.setViewportSize({width:390,height:844})
 await jump(906)
 await page.evaluate(()=>scrollTo(0,0))
 await page.waitForTimeout(750)
 await page.screenshot({path:'docs/journey-phone.png'})
 await page.evaluate(()=>scrollTo(0,document.body.scrollHeight))
 await page.waitForTimeout(350)
 assert(await page.evaluate(()=>document.querySelector('.tools').getBoundingClientRect().top>=document.querySelector('.profile').getBoundingClientRect().bottom-1))
 assert(Math.abs((await pos())[2])<1)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.emulateMedia({reducedMotion:'reduce'})
 await jump(907)
 assert.equal(await page.locator('.outgoing').count(),0)
 assert.deepEqual(errors,[])
 console.log('Journey passed')
}finally{await browser?.close();await server.close()}
