import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=file=>readFileSync('dist/'+file,'utf8')
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
const base=urls[0]
assert.equal(base,'https://liuyueyi.github.io/emperor-timeline/')
assert(readFileSync('dist/seal-512.png').length>0)
const listed=new Set(urls)
for(const [,url] of read('llms.txt').matchAll(/\]\((https:[^)]+)\)/g))assert(listed.has(url),url)
assert.equal(new Set(urls).size,urls.length)
const linked=new Set()
let profiles=0,cited=0,events=0,relations=0,questions=0
const data=JSON.parse(read('scroll.json'))
const encode=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
for(const url of urls){
 const file=url.slice(base.length)
 const html=read(file||'index.html')
 assert(url.startsWith(base),url)
 assert(!/<meta[^>]+(?:noindex|nofollow|nosnippet)/i.test(html),url)
 assert(html.includes('property="og:url" content="'+url+'"'),url)
 for(const key of ['og:title','og:description','og:image','og:url','og:type','twitter:card','twitter:title','twitter:description','twitter:image']){
  const tags=[...html.matchAll(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]+)"','g'))]
  assert.equal(tags.length,1,url+' '+key)
  if(key.endsWith(':image'))assert.equal(tags[0][1],base+'seal-512.png')
 }
 assert(html.includes('rel="canonical" href="'+url+'"'),url)
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
 assert.equal(schema.url,url)
 if(file==='about.html')continue
 for(const [,href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)){
  if(href==='llms.txt'){assert(read(href).startsWith('# 帝王纪'));continue}
  if(href.startsWith('#')){assert(html.includes('id="'+href.slice(1)+'"'),file);continue}
  if(href.startsWith('./')||/^https?:/.test(href))continue
  const target=new URL(href,url).href
  assert(listed.has(target),href)
  linked.add(target)
 }
 if(!file)continue
 if(file.startsWith('year-')){
  assert.equal(schema.mainEntity['@type'],'Article')
  assert(schema.mainEntity.about.length>0,file)
  for(const item of schema.mainEntity.about)assert(listed.has(item.url),item.url)
 }
 if(schema.mainEntity['@type']==='Event'){
  events++
  assert.equal(schema.mainEntity.url,url)
  assert(html.includes('<p>'+encode(schema.mainEntity.description)+'</p>'),file)
  assert(!html.includes('[object Object]'),file)
 }
 if(schema['@type']==='ProfilePage'){
  if(html.includes('id="relations"'))relations++
  assert.equal(schema.hasPart['@type'],'FAQPage')
  for(const q of schema.hasPart.mainEntity){
   questions++
   assert(html.includes('<h3>'+encode(q.name)+'</h3><p>'+encode(q.acceptedAnswer.text)+'</p>'),file)
  }
  profiles++
  assert.equal(schema.mainEntity['@type'],'Person')
  assert(html.includes('<main><h1>')&&!html.includes('[object Object]'),url)
  if(/<a href="https?:/.test(html))cited++
 }
}
assert.equal(profiles,data.roster.length)
const body=file=>read(file).split('<body')[1].replace(/<script[^>]*>.*?<\/script>/gs,'')
for(const file of ['index.html','year-747.html']){
 const content=body(file)
 for(const text of ['天宝六载','李隆基','高仙芝','小勃律','person-tang-emp-xuanzong.html','event-tang-event-xiaobolu.html'])assert(content.includes(text),file+' '+text)
}
assert(body('index.html').includes('href="year-747.html"'))
assert(read('llms.txt').includes(base+'year-747.html'))
assert(body('year-747.html').includes('zh.wikisource.org'))
assert.equal(events,data.events.length)
assert.equal(relations,data.roster.filter(r=>r.raw.people?.length).length)
assert(read('event-qin-event-mieliu.html').includes('前230—前221年'))
assert(read('event-xia-event-zhishui.html').includes('约前2080—前2070年'))
assert(read('event-tang-event-xuanwu.html').includes('href="person-tang-emp-taizong.html"'))
assert(read('person-tang-emp-taizong.html').includes('href="event-tang-event-xuanwu.html"'))
for(const url of urls.slice(1))assert(linked.has(url),url)
assert(read('person-tang-emp-zhongzong.html').includes('683—684年、705—710年'))
for(const file of ['reign-length.html','lifespan.html','accession-age.html']){
 const html=read(file)
 const rows=[...html.matchAll(/<tr><td>(\d+)<\/td>.*?<strong>(\d+) 年<\/strong>/g)]
 assert.equal(rows.length,Number(html.match(/本站有 (\d+) 条/)[1]))
 let rank=0,previous
 for(const [i,[,position,n]] of rows.entries()){
  const value=Number(n)
  if(i)assert(file==='accession-age.html'?value>=previous:value<=previous,file)
  if(value!==previous)rank=i+1
  assert.equal(Number(position),rank)
  previous=value
 }
 assert(read('llms.txt').includes(base+file))
}
assert.equal(read('tang-eras.html').split('<th scope="row">').length-1,JSON.parse(read('scroll.json')).eras.length)
console.log({pages:urls.length,profiles,cited,events,relations,questions})
