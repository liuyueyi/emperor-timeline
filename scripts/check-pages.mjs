import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {preview} from 'vite'

const base='/emperor-timeline/'
const live=process.argv.includes('--live')
const server=live?null:await preview({base,preview:{host:'127.0.0.1',port:4194}})
try{
 const root=live?'https://liuyueyi.github.io'+base:server.resolvedUrls.local[0]
 const files=['','about.html','sitemap.xml','llms.txt','seal-512.png','knowledge.css','years.js','quiz-v2.json',
  'years.html','year-747.html','event-tang-event-xiaobolu.html','emperors.html','person-tang-emp-taizong.html','event-tang-event-xuanwu.html']
 const errors=[]
 for(const file of files){
  try{
   const url=new URL(file,root)
   const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)})
   assert.equal(res.status,200)
   assert.doesNotMatch(res.headers.get('x-robots-tag')||'',/noindex|nosnippet/i)
   const bytes=Buffer.from(await res.arrayBuffer())
   const local=readFileSync('dist/'+(file||'index.html'))
   assert(bytes.equals(local),'响应与本地构建内容不同')
   console.log('OK',url.href)
  }catch(error){errors.push((file||'index.html')+' '+error.message)}
 }
 assert.equal(errors.length,0,errors.join('\n'))
}finally{
 await server?.close()
}
