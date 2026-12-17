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
  window.levels=[]
  window.samples=[]
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(dest,...args){
   if(dest===this.context.destination){
    const ctx=this.context
    window.hz=ctx.sampleRate
    const meter=ctx.createScriptProcessor(2048,1,1)
    meter.onaudioprocess=e=>{
     const block=e.inputBuffer.getChannelData(0)
     window.levels.push(Math.max(...block.map(Math.abs)))
     if(window.record)window.samples.push(...block)
    }
    connect.call(this,meter)
    connect.call(meter,dest)
   }
   return connect.call(this,dest,...args)
  }
 })
 await page.goto(server.resolvedUrls.local[0])
 const button=name=>page.getByRole('button',{name,exact:true})
 await button('开启声音').waitFor()
 assert.equal(await page.evaluate(()=>window.hz),undefined)
 await button('开启声音').click()
 await page.waitForFunction(()=>window.levels.some(x=>x>.01))
 await button('声音设置').click()
 await page.getByLabel('背景音乐').press('ArrowRight')
 await page.locator('.mixer').screenshot({path:'docs/sound.png'})
 await button('完成').click()
 await page.evaluate(()=>window.record=true)
 const jump=async (year,scene)=>{
  const input=page.getByLabel('跳转年份')
  await input.fill(String(year));await input.press('Enter')
  await page.locator('.sound[data-scene="'+scene+'"]').waitFor()
  await page.waitForTimeout(4000)
 }
 await jump(742,'market')
 await jump(755,'battle')
 await jump(756,'rain')
 await page.evaluate(()=>window.record=false)
 const {hz,count,peak}=await page.evaluate(()=>({hz:window.hz,count:window.samples.length,peak:Math.max(...window.levels)}))
 console.log({hz,count,peak})
 assert(count>hz*9&&peak<.98)
 const wav=Buffer.alloc(44+2*count)
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
 wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(hz,24);wav.writeUInt32LE(hz*2,28)
 wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(count*2,40)
 for(let i=0;i<count;i+=65536){
  const raw=await page.evaluate(i=>{
   const bytes=new Uint8Array(Int16Array.from(window.samples.slice(i,i+65536),x=>x*32767).buffer)
   let str=''
   for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
   return btoa(str)
  },i)
  Buffer.from(raw,'base64').copy(wav,44+2*i)
 }
 for(let i=0;i<count;i++){
  const offset=44+2*i
  wav.writeInt16LE(Math.round(wav.readInt16LE(offset)*Math.min(1,i/3000,(count-1-i)/8000)),offset)
 }
 ;(await import('node:fs')).writeFileSync('docs/tang-sound.wav',wav)
 await page.reload()
 await button('历史剧场').click()
 await button('静音').waitFor()
 await page.waitForFunction(()=>window.levels.some(v=>v>.003))
 await button('Ⅱ 暂停').click()
 await page.waitForTimeout(650)
 assert(await page.evaluate(()=>window.levels.slice(-4).every(x=>x<.0001)))
 await page.setViewportSize({width:390,height:844})
 await button('声音设置').click()
 assert.equal(await page.getByLabel('背景音乐').inputValue(),'37')
 await page.screenshot({path:'docs/sound-mobile.png'})
 await button('完成').click()
 await button('静音').click()
 await page.reload()
 await button('开启声音').waitFor()
 await button('历史剧场').click()
 assert.equal(await page.evaluate(()=>window.hz),undefined)
 assert.deepEqual(errors,[])
 console.log('sound passed')
}finally{await browser?.close();await server.close()}
