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
 page.setDefaultTimeout(30000)
 await button('历史剧场').click()
 await button('Ⅱ 暂停').click()
 const chapter=page.getByLabel('剧场章节')
 await chapter.selectOption('755')
 await button('开启讲解').click()
 await speak()
 assert(await page.evaluate(()=>voice.src.includes('/soda/')))
 await button('声音设置').click()
 const choice=page.getByLabel('讲解音色')
 assert.equal(await choice.inputValue(),'soda')
 await page.locator('.mixer').screenshot({path:'docs/mimo.png'})
 await choice.selectOption('birch')
 await page.waitForFunction(()=>voice.src.includes('/birch/')&&voice.currentTime>.15)
 await page.reload()
 await button('声音设置').click()
 assert.equal(await choice.inputValue(),'birch')
 await choice.selectOption('soda')
 await button('完成').click()
 await button('历史剧场').click()
 await button('Ⅱ 暂停').click()
 await chapter.selectOption('713')
 await button('开启讲解').click()
 await speak()
 console.log(await page.evaluate(()=>[voice.duration,voice.src.split('/').slice(-2)]))
 assert.deepEqual(errors,[])
 console.log('MiMo switch and cache passed')
}finally{await browser?.close();await server.close()}
