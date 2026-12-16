import {pixels} from '../src/pixels.ts'
import {preview} from 'vite'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({preview:{host:'127.0.0.1',port:4192}})
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 const page=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(8000)
 await page.goto(server.resolvedUrls.local[0])
 const input=page.getByLabel('跳转年份')
 async function jump(year){
  await input.fill(String(year))
  await input.press('Enter')
  await page.locator('.world-trigger').filter({hasText:year+'年'}).waitFor()
 }
 const rows=JSON.parse(readFileSync('public/scroll.json','utf8')).emperors.sort((a,b)=>a.year-b.year||a.endYear-b.endYear)
 const roster=JSON.parse(readFileSync('public/scroll.json','utf8')).roster.sort((a,b)=>a.year-b.year)
 const gallery=await page.evaluate(records=>{
  const c=document.createElement('canvas')
  c.width=1584;c.height=Math.ceil(records.length/12)*138
  const g=c.getContext('2d')
  g.fillStyle='#f6ecd6';g.fillRect(0,0,c.width,c.height)
  g.textAlign='center';g.font='16px Microsoft YaHei'
  records.forEach(([name,grid],i)=>{
   const x=i%12*132,y=Math.floor(i/12)*138
   g.fillStyle='#e8d6b5';g.beginPath();g.roundRect(x+4,y+4,124,130,8);g.fill()
   grid.forEach((col,j)=>{
    if(col){g.fillStyle='#'+col;g.fillRect(x+26+j%40*2,y+12+Math.floor(j/40)*2,2,2)}
   })
   g.fillStyle='#46261b';g.fillText(name,x+66,y+121,116)
  })
  return c.toDataURL()
 },Array.from(new Map(roster.map(r=>[r.name,pixels(r)]))))
 writeFileSync('docs/emperors.png',Buffer.from(gallery.split(',')[1],'base64'))
 const images=[]
 for(const r of rows){
  const year=({李显:708,李旦:711})[r.name]??Math.floor((r.year+r.endYear)/2)
  await jump(year)
  if(await page.locator('.walker').getAttribute('data-person')!==r.name)
   await page.locator('.badges button').getByText(r.name,{exact:true}).click()
  await page.locator('.walker[data-person="'+r.name+'"]').waitFor()
  assert.equal(await page.locator('.departing').count(),0)
  images.push({name:r.name,year,src:await page.locator('.walker>canvas').evaluate(c=>c.toDataURL())})
 }
 assert.equal(new Set(images.map(i=>i.src)).size,22)
 const sheet=await page.evaluate(async images=>{
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1020
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  c.fillStyle='#f6edda';c.fillRect(0,0,1080,1020)
  c.textAlign='center'
  for(const [i,p] of images.entries()){
   const img=new Image()
   img.src=p.src
   await img.decode()
   const x=90+i%6*180,y=Math.floor(i/6)*255
   c.fillStyle='#ecddbf';c.beginPath();c.roundRect(x-84,y+6,168,243,12);c.fill()
   c.drawImage(img,x-72,y+12,144,176)
   c.fillStyle='#4e271b';c.font='bold 22px Microsoft YaHei';c.fillText(p.name,x,y+211)
   c.font='15px Microsoft YaHei';c.fillText(p.year+' 年',x,y+235)
  }
  c.font='bold 28px Microsoft YaHei';c.fillText('帝王纪 · 大唐长卷',900,890)
  c.font='17px Microsoft YaHei';c.fillText('二十二人像素图鉴',900,928)
  return canvas.toDataURL()
 },images)
 writeFileSync('docs/tang-portraits.png',Buffer.from(sheet.split(',')[1],'base64'))
 for(const [year,mood] of [[712,'dawn'],[741,'light'],[742,'market'],[754,'market'],[755,'smoke'],[756,'rain'],[758,'embers'],[762,'dusk'],[763,'']]){
  await jump(year)
  assert.equal(await page.locator('.scene').getAttribute('data-mood'),mood)
  if([742,755,756].includes(year)){
   const box=await page.locator('.scene').boundingBox()
   const margin=Math.ceil(box.height*.2)
   await page.screenshot({path:'docs/tang-'+year+'.png',clip:{x:0,y:box.y-margin,width:page.viewportSize().width,height:box.height+margin*2},animations:'disabled'})
  }
 }
 await page.emulateMedia({reducedMotion:'no-preference'})
 await jump(756)
 await page.locator('.badges button').getByText('李亨',{exact:true}).click()
 await page.locator('.departing').waitFor({state:'attached'})
 await page.locator('.departing').waitFor({state:'detached'})
 assert.equal(await page.locator('.walker canvas').count(),1)
 await jump(742)
 await page.getByText('自动播放',{exact:true}).click()
 const frames=await page.evaluate(async()=>{
  const samples=new Set()
  const strip=document.createElement('canvas')
  strip.width=1152;strip.height=176
  const g=strip.getContext('2d')
  g.imageSmoothingEnabled=false
  g.fillStyle='#f5e9ce';g.fillRect(0,0,1152,176)
  for(let i=0;i<32;i++){
   await new Promise(r=>setTimeout(r,45))
   const actor=document.querySelector('.walker>canvas')
   samples.add(actor.toDataURL())
   if(i%4===3)g.drawImage(actor,Math.floor(i/4)*144,0,144,176)
  }
  return {count:samples.size,url:strip.toDataURL()}
 })
 writeFileSync('docs/tang-stride.png',Buffer.from(frames.url.split(',')[1],'base64'))
 assert(frames.count>5)
 assert.deepEqual(errors,[])
 console.log('22 portraits, 9 scene checkpoints, succession, reduced motion and playback passed',frames.count)
}finally{await browser?.close();await server.close()}
