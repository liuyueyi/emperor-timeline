import {createServer} from 'vite'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const data=JSON.parse(readFileSync('public/scroll.json','utf8'))
const server=await createServer({server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true}})
try{
 const {PersonReading}=await server.ssrLoadModule('/src/PersonReading.tsx')
 for(const item of data.people){
  const html=renderToStaticMarkup(createElement(PersonReading,{item,data,read:()=>{}}))
  assert(/人物小传|帝王档案中的记载|提及此人的生平纪事|在位与生平/.test(html),item.name)
  if(item.raw.feats?.length)assert(html.includes('主要事迹'))
  assert(!html.includes('[object Object]'))
 }
 console.log('人物志详情渲染通过',data.people.length)
 const {App}=await server.ssrLoadModule('/src/main.tsx')
 for(const [tab,records] of [[1,[data.roster.find(e=>e.name==='李隆基'),data.people[0]]],[2,[data.events[0]]],[4,[data.cases[0]]],[5,[]],[6,[data.polities[0]]],[7,[]]]){
  for(const row of [undefined,...records]){
   const html=renderToStaticMarkup(createElement(App,{data,initialTab:tab,initialRecord:row}))
   assert(html.includes('role="dialog"'))
   if(row)assert(html.includes('record-head')&&html.includes('史料出处'))
   else if(tab!==6)assert(html.includes('archive-search'))
   assert(!html.includes('[object Object]'))
  }
 }
 console.log('抽屉索引、详情与来源板块通过')
 const world=renderToStaticMarkup(createElement(App,{data,initialTab:11}))
 assert(world.includes('王维')&&world.includes('杨国忠')&&world.includes('诗人文士'))
 for(const row of data.people.filter(p=>p.raw.steps)){
  const detail=renderToStaticMarkup(createElement(App,{data,initialTab:11,initialRecord:row}))
  assert(detail.includes('生平纪事')&&detail.includes('人物小传')&&!detail.includes('[object Object]'),row.name)
 }
 for(let year=1271;year<=1912;year++){
  const html=renderToStaticMarkup(createElement(App,{data,wide:true,initialYear:year}))
  assert(html.includes('<h1>'),String(year))
  assert(!html.includes('[object Object]'),String(year))
  if(year===1370)assert(html.includes('废除丞相')&&html.includes('1398 年'))
  if(year===1780)assert(html.includes('1799 年'))
 }
 console.log('元明清 642 个年份 React 页面渲染通过')
}finally{await server.close()}
