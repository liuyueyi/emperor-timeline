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
 for(const year of [-2080,-2070,-1900,-1300,-841,-770,-260,-230,-221]){
  await page.goto(server.resolvedUrls.local[0]+'?year='+year)
  await page.locator('.year-ruler').waitFor()
  const value=await page.locator('.year-ruler').getAttribute('aria-valuenow')
  assert.equal(Number(value),year)
  if(year< -221){
   const art=year===-260?'changping':year===-230?'sqin':year< -1600?'xia':year< -1046?'shang':year< -770?'xizhou':year< -475?'chunqiu':'zhanguo'
   await page.waitForFunction(key=>Array.from(document.querySelectorAll('.incoming .mountains')).some(img=>img.src.endsWith('/'+key+'.webp')&&img.naturalWidth),art)
   if(year===-260||year===-2070)await page.waitForTimeout(900)
   if(year===-260||year===-2070)await page.screenshot({path:'dist/early'+year+'.jpg'})
  }
  if(year===-1900)assert.equal(await page.locator('.early-gap canvas').count(),7)
  if(year===-1300){
   await page.locator('.facts button').first().click()
   await page.locator('.family-tree').waitFor()
   assert.match(await page.locator('.family-tree').innerText(),/祖丁/)
  }
  if(year===-2070){
   await page.getByText('查看世系 ›',{exact:true}).click()
   await page.locator('.lineage-list button').filter({hasText:'不降'}).click()
   await page.getByText(/具体在位年代待考/).first().waitFor()
  }
  if(year===-260){
   for(const [name,key] of Object.entries({秦:'sqin',楚:'schu',田齐:'sqi',燕:'syan',赵:'szhao',魏:'swei',韩:'shan'})){
    await page.locator('.state-switch').getByRole('button',{name,exact:true}).click()
    await page.waitForFunction(k=>Array.from(document.querySelectorAll('.incoming .mountains')).some(img=>img.src.endsWith('/'+k+'.webp')&&img.naturalWidth),key)
   }
   await page.locator('.state-switch').getByText('家谱').click()
   await page.locator('.family-tree').waitFor()
   assert.match(await page.locator('.family-tree').innerText(),/韩咎/)
   await page.getByRole('button',{name:'关闭',exact:true}).click()

   await page.getByText('舆图路线',{exact:true}).first().click()
   const map=page.getByLabel('代表时期')
   for(const year of [500,350,260]){
    await page.locator('.state-bar').getByText('约前'+year+'年',{exact:true}).click()
    assert.ok(await page.locator('.state-layer polygon').count()>=7)
   }
   await page.screenshot({path:'dist/states-map.jpg'})
   await page.locator('.transfer-years button').first().click()
   assert.match(await page.locator('.transfer-years').innerText(),/郢归秦/)
   await page.locator('.transfer-years button').last().click()
   assert.match(await page.locator('.transfer-years').innerText(),/洛邑归秦/)
   await page.locator('.state-bar').getByText('约前500年',{exact:true}).click()
   await page.locator('.map-nav button').last().click()
   assert.match(await page.locator('.map-nav b').innerText(),/499/)
   assert.ok(await page.locator('.state-layer circle').count()>=6)
   await page.screenshot({path:'dist/spring-map.jpg'})
   await map.selectOption('商')
   assert.match(await page.locator('.map-nav b').innerText(),/1600/)
   assert.ok(await page.locator('.geo circle').count()>0)
  }
  console.log(year,'OK')
 }
 for(const [year,state] of [[-655,'虞'],[-655,'虢'],[-525,'郯'],[-478,'卫'],[-336,'中山']]){
  await page.goto(server.resolvedUrls.local[0]+'?year='+year)
  await page.locator('.state-switch').getByRole('button',{name:state,exact:true}).click()
  await page.locator('.portrait canvas[data-ink]').waitFor()
  if(state==='郯'){
   await page.locator('.portrait').click()
   await page.getByText(/本条仅标出史料见载年/).first().waitFor()
   await page.locator('.record-head canvas[data-ink]').waitFor()
   assert.equal(await page.locator('.life-path').count(),0)
   await page.screenshot({path:'dist/tan.jpg'})
  }
  if(state==='中山'){
   await page.locator('.state-switch').getByText('家谱').click()
   await page.locator('.kin-note').first().waitFor()
   await page.locator('.family-center canvas[data-ink]').waitFor()
   await page.screenshot({path:'dist/zhongshan.jpg'})
  }
 }
 await page.setViewportSize({width:390,height:844})
 await page.goto(server.resolvedUrls.local[0]+'?year=-260')
 await page.locator('.early-note').waitFor()
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.waitForTimeout(900)
 await page.screenshot({path:'dist/early-mobile.jpg'})
 for(const [period,y] of [['夏',-2070],['商',-1600],['西周',-1046],['春秋',-770],['战国',-475]]){
  await page.locator('.early-steps').getByText(period,{exact:true}).click()
  await page.locator('.year-ruler[aria-valuenow="'+y+'"]').waitFor()
 }
 await page.getByLabel('播放设置').click()
 await page.getByRole('button',{name:'像素',exact:true}).click()
 await page.getByLabel('播放设置').click()
 for(const [period,key] of [['夏','xia'],['商','shang'],['西周','muye'],['春秋','chunqiu'],['战国','zhanguo']]){
  await page.locator('.early-steps').getByText(period,{exact:true}).click()
  await page.waitForFunction(k=>Array.from(document.querySelectorAll('.incoming .mountains')).some(img=>img.src.endsWith('/'+k+'.png')&&img.naturalWidth),key)
 }
 await page.goto(server.resolvedUrls.local[0]+'?year=-500')
 for(const state of ['杞','许','邾','莒','滕','薛']){
  const button=page.locator('.state-switch').getByRole('button',{name:state,exact:true})
  await button.click()
  await page.waitForFunction(el=>el.getAttribute('aria-pressed')==='true',await button.elementHandle())
 }
 await page.getByText('舆图路线',{exact:true}).first().click()
 await page.locator('.state-layer').waitFor()
 await page.screenshot({path:'dist/mobile-map.jpg'})
 await page.setViewportSize({width:1366,height:900})
 await page.evaluate(()=>localStorage.setItem('scroll-background','painted'))
 await page.goto(server.resolvedUrls.local[0]+'?year=-260')
 await page.locator('.state-switch').getByRole('button',{name:'赵',exact:true}).click()
 await page.waitForTimeout(900)
 await page.screenshot({path:'dist/zhao.jpg'})
 await page.getByRole('button',{name:'探索',exact:true}).first().click()
 await page.getByText('上古传说 · 三皇五帝',{exact:true}).first().click()
 await page.locator('.legends').waitFor()
 await page.locator('.legends button').click()
 await page.locator('.year-ruler[aria-valuenow="-2080"]').waitFor()
 assert.deepEqual(errors,[])
}finally{await browser?.close();await server.close()}
