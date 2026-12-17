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
 const {readFileSync}=await import('node:fs')
 const clip=readFileSync('public/mimo/v1/soda/cf6bdadadd822604.mp3')
 let requests=0,personal=0
 const token='test-only-secret'
 const mock=async(route,isMimo)=>{
  const req=route.request()
  const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'authorization, api-key, content-type'}
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
  const body=req.postDataJSON()
  if(isMimo){
   personal++
   assert.equal(req.headers()['api-key'],token)
   assert.equal(body.audio.voice,'苏打')
   assert(body.messages[1].content.includes('渔阳烽火'))
   return route.fulfill({headers,json:{choices:[{message:{audio:{data:clip.toString('base64')}}}]}})
  }
  requests++
  assert.equal(req.headers().authorization,'Bearer '+token)
  assert.equal(body.voice,'river')
  assert.equal(body.model,'test-model')
  assert(body.input.includes('渔阳烽火'))
  return route.fulfill({headers,contentType:'audio/mpeg',body:clip})
 }
 await page.route('https://speech.example.test/v1/audio/speech',route=>mock(route,false))
 await page.route('https://api.xiaomimimo.com/**',route=>mock(route,true))
 await button('历史剧场').click()
 await button('Ⅱ 暂停').click()
 await page.getByLabel('剧场章节').selectOption('755')
 await button('开启讲解').click()
 await speak()
 assert(await page.evaluate(()=>voice.src.includes('/soda/')))
 await button('声音设置').click()
 await page.locator('.mixer').screenshot({path:'docs/official-speech.png'})
 await button('自配 AI TTS').click()
 const input=label=>page.getByLabel(label,{exact:true})
 await input('语音接口地址').fill('http://speech.example.test/v1/audio/speech')
 await button('应用个人配置').click()
 await page.getByText(/请使用 HTTPS/).waitFor()
 await input('语音接口地址').fill('https://speech.example.test/v1/audio/speech')
 await input('模型').fill('test-model')
 await input('音色').fill('river')
 await page.locator('.mixer').screenshot({path:'docs/personal-speech.png'})
 await input('API Key').fill(token)
 await button('应用个人配置').click()
 await page.waitForFunction(()=>voice.src.startsWith('blob:')&&!voice.paused&&voice.currentTime>.05)
 await button('完成').click()
 await button('关闭讲解').click()
 await button('开启讲解').click()
 await speak()
 assert.equal(requests,1)
 await button('声音设置').click()
 await input('接口类型').selectOption('mimo')
 assert.equal(await input('API Key').inputValue(),'')
 await input('API Key').fill(token)
 const last=await page.evaluate(()=>voice.src)
 await button('应用个人配置').click()
 await page.waitForFunction(old=>voice.src!==old&&voice.currentTime>.05,last)
 assert.equal(personal,1)
 assert(!await page.evaluate(t=>JSON.stringify([localStorage,sessionStorage]).includes(t),token))
 await button('清空个人缓存').click()
 await page.getByText(/个人音频缓存已清除/).waitFor()
 await button('官方 MiMo').click()
 await page.waitForFunction(()=>voice.src.includes('/soda/')&&voice.currentTime>.05)
 await page.setViewportSize({width:390,height:844})
 await button('自配 AI TTS').click()
 await button('应用个人配置').scrollIntoViewIfNeeded()
 assert(await page.evaluate(()=>document.querySelector('.mixer').getBoundingClientRect().right<=innerWidth))
 await page.screenshot({path:'docs/voice-settings-phone.png'})
 await page.route('https://speech.example.test/bad',route=>route.fulfill({status:401,headers:{'Access-Control-Allow-Origin':'*'}}))
 await input('语音接口地址').fill('https://speech.example.test/bad')
 await input('模型').fill('invalid-model')
 await input('音色').fill('test-voice')
 await button('应用个人配置').click()
 await button('开启讲解').waitFor()
 await page.getByRole('alert').waitFor()
 assert(await page.evaluate(()=>voice.paused))
 assert.deepEqual(errors,[])
 console.log('Official local and personal TTS modes passed', {requests,personal})
}finally{await browser?.close();await server.close()}
