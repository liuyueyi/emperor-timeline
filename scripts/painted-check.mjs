import {preview} from 'vite'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({preview:{host:'127.0.0.1',port:4189}})
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(15000)
 const years={
  beiwei:490,liusong:450,xixia:1090,nanqi:490,liang:525,chen:570,dongwei:540,xiwei:540,
  beiqi:560,beizhou:570,liao:1020,jurchen:1180,chu:-204,hanwang:-204,xihan:-100,xin:15,
  gengshi:24,donghan:120,houliang:915,houtang:930,houjin:940,houhan:949,houzhou:955,
  qin:-220,sanguo:245,jin:300,sui:608,wudai:950,song:1043,yuan:1320,ming:1410,qing:1770
 }
 const polity={qin:'dynasty:qin',sanguo:'regime:sanguo:魏',jin:'regime:jin:西晋',sui:'dynasty:sui',
  wudai:'regime:wudai:南唐',song:'polity:beisong',yuan:'dynasty:yuan',ming:'dynasty:ming',qing:'dynasty:qing'}
 const go=scope=>page.goto(server.resolvedUrls.local[0]+'?year='+years[scope]+'&polity='+encodeURIComponent(polity[scope]||'polity:'+scope))
 async function expectArt(path){
  await page.waitForFunction(p=>{
   const tiles=[...document.querySelectorAll('.incoming .mountains')]
   return tiles.length===3&&tiles.every(i=>i.src.endsWith('/'+p)&&i.style.opacity==='1'&&i.naturalWidth===(p.startsWith('ranges/')?1536:2172))
  },path)
  assert.equal(await page.locator('.incoming .architecture').count(),path.startsWith('painted/')?0:1)
 }
 const settings=page.getByLabel('播放设置')
 const choice=label=>page.getByRole('button',{name:label,exact:true})
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:width===390?844:960})
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'})
  await go('beiwei')
  await expectArt('painted/beiwei.webp')
  await settings.click()
  const person=await choice('像素人物').getAttribute('aria-pressed')
  await choice('像素').click()
  await expectArt('ranges/beiwei.png')
  assert.equal(await choice('像素人物').getAttribute('aria-pressed'),person)
  await page.reload()
  await expectArt('ranges/beiwei.png')
  await settings.click()
  await choice('精绘').click()
  await expectArt('painted/beiwei.webp')
  assert.equal(await page.locator('.year-ruler').getAttribute('aria-valuenow'),'490')
  await page.screenshot({path:'docs/painted-settings-'+width+'.png'})
  for(const scope of Object.keys(years)){
   if(process.argv.includes('--sample')&&!['beiwei','liusong','xixia'].includes(scope))continue
   console.log(width,scope)
   await go(scope)
   await expectArt('painted/'+scope+'.webp')
   await page.screenshot({path:'docs/painted-'+scope+'-'+width+'.png'})
  }
 }
 await page.setViewportSize({width:1440,height:960})
 await page.emulateMedia({reducedMotion:'no-preference'})
 await go('beiwei')
 await page.locator('.rail-toggle').click()
 await page.locator('.concurrent button').filter({hasText:'南齐'}).click()
 await expectArt('painted/nanqi.webp')
 assert.equal(await page.locator('.year-ruler').getAttribute('aria-valuenow'),'490')
 await go('houjin')
 await expectArt('painted/houjin.webp')
 const box=await page.locator('.incoming .scroll-paper').boundingBox()
 for(const [delta,scope] of [[520,'houtang'],[-520,'houjin']]){
  const x=box.x+box.width/2,y=box.y+box.height*.28
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+delta,y,{steps:12})
  await page.mouse.up()
  await expectArt('painted/'+scope+'.webp')
 }
 for(const [year,art] of [[712,'early'],[713,'panorama'],[835,'panorama'],[836,'late']]){
  await page.goto(server.resolvedUrls.local[0]+'?year='+year)
  await expectArt(art+'.png')
 }
 await page.route('**/painted/beiwei.webp',r=>r.abort())
 await go('beiwei')
 await expectArt('ranges/beiwei.png')
 await page.route('**/ranges/beiwei.png',r=>r.abort())
 await page.reload()
 await expectArt('ranges/jin.png')
 assert.deepEqual(errors,[])
 console.log('painted passed')
}finally{await browser?.close();await server.close()}
