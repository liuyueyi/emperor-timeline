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
 const click=text=>page.getByText(text,{exact:true}).first().click()
 const close=()=>page.getByRole('button',{name:'关闭'}).click()
 await click('纯享画卷')
 await click('全屏')
 await click('还原')
 await click('退出')
 await click('历史剧场')
 await click('Ⅱ 暂停')
 const select=page.locator('.film-tools select')
 await select.selectOption('742')
 await page.waitForTimeout(1100)
 await page.screenshot({path:'docs/theater.png'})
 await page.setViewportSize({width:390,height:844})
 await select.selectOption('755')
 await page.waitForTimeout(850)
 await page.screenshot({path:'docs/theater-phone.png'})
 await select.selectOption('762')
 await click('重播')
 await page.locator('.film-title').getByText(/712/).waitFor()
 await page.keyboard.press('Escape')
 await page.locator('.chapter').waitFor()
 assert.deepEqual(errors,[])
 console.log('cinema passed')
}finally{await browser?.close();await server.close()}
