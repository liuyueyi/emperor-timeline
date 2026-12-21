import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import type {Emperor,HistoricalEvent,Entity} from '../src/history.ts'
import {allReigns,dateText,rulerTitle,polityLabel} from '../src/centuries.ts'
import {createHash} from 'node:crypto'
import {metrics,rankingFiles,rankRulers} from '../src/rankings.ts'

const base='https://liuyueyi.github.io/emperor-timeline/'
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function sharing(file:string,title:string,description:string,article=false){
 const image=base+'seal-512.png'
 const tags={
  'og:site_name':'帝王纪','og:locale':'zh_CN','og:type':article?'article':'website',
  'og:title':title,'og:description':description,'og:url':base+file,'og:image':image,
  'og:image:alt':'帝王纪印章','twitter:card':'summary','twitter:title':title,
  'twitter:description':description,'twitter:image':image,'twitter:image:alt':'帝王纪印章'
 }
 return Object.entries(tags).map(([key,value])=>
  '<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escape(value)+'">').join('\n')
}
const profile=(r:Emperor)=>'person-'+(/^[a-z0-9-]+$/.test(r.id.slice(7))?r.id.slice(7):createHash('sha256').update(r.id).digest('hex').slice(0,20))+'.html'
const label=(r:Emperor)=>[...new Set([rulerTitle(r),r.name])].join(' · ')
const dates=(r:Emperor)=>r.raw.attested?'见载于'+dateText(r.year)+'年':allReigns([r]).map(s=>s.rawDate+'年').join('、')
const intro=(r:Emperor)=>String(r.raw.intro||r.description||'')
type Link={name:string,file:string}
function referenceLinks(refs:unknown){
 if(!Array.isArray(refs))return ''
 return refs.filter(ref=>typeof ref?.title==='string'&&typeof ref.url==='string'&&/^https?:\/\//i.test(ref.url))
  .map(ref=>'<a href="'+escape(ref.url)+'">'+escape(ref.title)+'</a>').join(' ')
}
function relations(r:Emperor){
 if(!Array.isArray(r.raw.people))return ''
 const entries=r.raw.people.filter(p=>typeof p?.name==='string').map(p=>
  '<dt><strong>'+escape(p.name)+'</strong>　'+escape(String(p.role||''))+'</dt><dd>'+escape(String(p.note||''))+'</dd>')
 return entries.length?'<article id="relations"><h2>相关人物与关系</h2><dl>'+entries.join('')+'</dl></article>':''
}
function questions(r:Emperor,eras:string){
 const who=rulerTitle(r)||r.name
 const pairs=[[who+(r.raw.attested?'见载于哪一年？':'何时在位？'),dates(r)+(r.raw.attested?'。见载年份不能确定完整在位期。':'。')]]
 if(eras)pairs.push([who+'用过哪些年号？',eras+'。'])
 if(r.birthYear&&r.deathYear&&!r.raw.alternateBirth&&!r.approx)
  pairs.push([who+'的生卒年份是什么？',dateText(r.birthYear)+'年生，'+dateText(r.deathYear)+'年卒。'])
 return pairs.map(([q,a])=>({ '@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a} }))
}
function collection(items:Link[]){
 return {'@type':'ItemList',itemListElement:items.map(({name,file},i)=>({'@type':'ListItem',position:i+1,name,url:base+file}))}
}
export function publish(dir:string,files:string[],html:string){
 const save=(file:string,data:string)=>writeFileSync(join(dir,file),data)
 const {roster,biographies,eras,events:history,polities}:{roster:Emperor[],polities:Entity[],events:HistoricalEvent[],eras:{name:string,year:number,endYear:number,focus:string}[],biographies:{id:string,title:string,rawDate?:string,description?:string}[]}=JSON.parse(readFileSync('public/scroll.json','utf8'))
 const bios=new Map(biographies.map(b=>[b.id,b]))
 const pages=['','about.html']
 function page(file:string,title:string,description:string,body:string,entity:object,parent?:Link,faq?:ReturnType<typeof questions>){
  if(pages.includes(file))throw new Error('Duplicate URL '+file)
  pages.push(file)
  const trail=[{name:'帝王纪时间轴',file:''},...(file==='emperors.html'?[]:[{name:'历代帝王名录',file:'emperors.html'}]),...(parent?[parent]:[]),{name:title,file}]
  const schema={'@context':'https://schema.org','@type':parent===eventTopic||parent===yearTopic?'WebPage':parent?'ProfilePage':'CollectionPage',name:title,url:base+file,inLanguage:'zh-CN',mainEntity:entity,
   hasPart:faq?{'@type':'FAQPage',mainEntity:faq}:undefined,
   breadcrumb:{'@type':'BreadcrumbList',itemListElement:trail.map((t,i)=>({'@type':'ListItem',position:i+1,name:t.name,item:base+t.file}))}}
  save(file,'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
   '<title>'+escape(title)+' · 帝王纪</title><link rel="canonical" href="'+base+file+'"><meta name="description" content="'+escape(description)+'">'+
   sharing(file,title+' · 帝王纪',description,!!parent)+
   '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'+
   '<link rel="icon" href="seal.svg"><link rel="stylesheet" href="knowledge.css"></head>'+
   '<body id="top"><header><a href="./"><img src="seal.svg" width="36" height="36" alt="">帝王纪</a><nav aria-label="专题导航">'+
   [['emperors.html','君主名录'],['events.html','事件年表'],['years.html','查年份'],['reign-length.html','排行榜']].map(([url,text])=>
    '<a href="'+url+'"'+(file===url?' aria-current="page"':'')+'>'+text+'</a>').join('')+'</nav></header>'+
   '<nav aria-label="当前位置">'+trail.slice(0,-1).map(t=>'<a href="'+(t.file||'./')+'">'+escape(t.name)+'</a>').join(' / ')+'</nav><main><h1>'+escape(title)+'</h1>'+body+'</main><footer><a href="about.html">数据来源与纪年说明</a><a href="#top">返回顶部 ↑</a></footer></body></html>')
 }
 const topics=metrics.map((metric,i)=>({file:rankingFiles[i],name:'历代君主'+metric+'排行榜'}))
 const eraTopic={file:'tang-eras.html',name:'唐代与武周年号公元纪年对照表'}
 const eventTopic={file:'events.html',name:'中国历史事件年表'}
 const yearTopic={file:'years.html',name:'历史年份查询'}
 topics.push(eraTopic,eventTopic,yearTopic)
 const topicNav='<nav aria-label="历史专题">'+topics.map(t=>'<a href="'+t.file+'">'+t.name+'</a>').join(' ')+'</nav>'
 const personLink=(r:Emperor)=>'<a href="'+profile(r)+'">'+escape(label(r))+'</a>'
 function table(head:string[],rows:string[]){
  return '<div style="overflow:auto"><table style="width:100%;text-align:left;border-spacing:0 8px"><thead><tr>'+
   head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'
 }
 metrics.forEach((metric,i)=>{
  const rows=rankRulers(roster,i,i===2)
  const first=rows[0].value
  const leaders=rows.filter(x=>x.value===first).map(x=>label(x.r)).join('、')
  const answer='本站有 '+rows.length+' 条君主记录可比较'+metric+'。其中，'+leaders+'的'+
    ['分段在位年份差之和最大','生卒年份差最大','首次登基年与出生年的差值最小'][i]+'，为 '+first+' 年。'+
    (i?'年份差不代表实足周岁。':'')
  const note='范围包括先秦诸侯及并立政权。排除约年、仅有见载年和资料不足的记录。'+
    (i?'生年有异说者也不计入。按'+(i===1?'卒年':'首次登基年')+'减出生年估算，不能视为实足周岁。':'复位者分段计算后相加。')+
    '跨公元前后扣除不存在的公元零年。同年记 0 年，未计月日，数值相同者并列。'
  let rank=0
  const body=rows.map(({r,value},j)=>{
   if(!j||value!==rows[j-1].value)rank=j+1
   const years=i?dateText(r.birthYear)+'年—'+dateText(i===1?r.deathYear:r.year)+'年':dates(r)
   return '<tr><td>'+rank+'</td><td>'+personLink(r)+'</td><td>'+escape(polityLabel(r))+'</td><td>'+escape(years)+'</td><td><strong>'+value+' 年</strong></td></tr>'
  })
  page(topics[i].file,topics[i].name,answer,'<p>'+escape(answer)+'</p><p>'+note+'</p>'+topicNav+
   table(['名次','君主','政权',['在位年份','生卒年份','出生至登基'][i],'年份差'],body),
   collection(rows.map(({r})=>({name:label(r),file:profile(r)}))))
 })
 const tang=roster.filter(r=>r.scope==='tang')
 const eraRows=eras.map(e=>{
  const r=tang.find(p=>p.name===e.focus)
  if(!r)throw new Error('Unmatched era '+e.name)
  const range=e.year===e.endYear?e.year+'年':e.year+'—'+e.endYear+'年'
  return {name:e.name+'（'+range+'）',file:profile(r),row:'<tr><th scope="row">'+escape(e.name)+'</th><td>'+range+'</td><td>'+personLink(r)+'</td></tr>'}
 })
 const eraIntro='按公元年份列出唐代及武周的 '+eras.length+' 条纪年记录。同一年可能改元或更换君主，关联人物仅作查阅入口。'
 page(eraTopic.file,eraTopic.name,eraIntro,'<p>'+eraIntro+'</p>'+topicNav+
  table(['纪年','公元年份','关联人物'],eraRows.map(e=>e.row)),collection(eraRows))
 const eventRows=history.sort((a,b)=>a.year!-b.year!).map(e=>{
  const slug=e.id.slice(6)
  const file='event-'+(/^[a-z0-9-]+$/.test(slug)?slug:createHash('sha256').update(e.id).digest('hex').slice(0,20))+'.html'
  const when=(e.approx?'约':'')+dateText(e.year)+(e.endYear&&e.endYear!==e.year?'—'+dateText(e.endYear):'')+'年'
  const name=e.title+'（'+when+'）'
  const related=roster.filter(r=>e.personIds.includes(r.id)||r.eventIds.includes(e.id))
  const participants=Array.isArray(e.raw.participants)?e.raw.participants.join('、'):''
  const description=when+'，'+e.description
  const body='<p>'+escape(description)+'</p>'+
   (participants?'<p>资料所列人物　'+escape(participants)+'</p>':'')+
   (typeof e.raw.narrative==='string'?'<article><h2>事件经过</h2><p>'+escape(e.raw.narrative)+'</p></article>':'')+
   (typeof e.raw.impact==='string'?'<article><h2>历史影响</h2><p>'+escape(e.raw.impact)+'</p></article>':'')+
   (related.length?'<article><h2>关联君主档案</h2><p>含时代背景关联，不能据此认定本人参与。</p>'+related.map(personLink).join(' ')+'</article>':'')+
   '<article><h2>资料索引</h2>'+referenceLinks(e.raw.references)+'<p style="overflow-wrap:anywhere"><code>'+escape(e.origin)+'</code></p></article>'
  page(file,name,description,body,{'@type':'Event',name:e.title,url:base+file,description},eventTopic)
  return {file,name,related,event:e,year:e.year!,end:e.endYear??e.year!,link:'<a href="'+file+'">'+escape(name)+'</a>'}
 })
 const eventIntro='按起始年份排列的 '+eventRows.length+' 条历史事件。标有“约”的年份为推定。'
 page(eventTopic.file,eventTopic.name,eventIntro,'<p>'+eventIntro+'</p>'+eventRows.map(e=>e.link).join(' '),collection(eventRows))
 const reigns=allReigns(roster)
 const runs=reigns.filter(r=>!r.approx&&!r.raw.attested)
 const yearData=[
  reigns.map(r=>({file:profile(r),year:r.year,end:r.raw.attested?r.year:r.endYear,name:polityLabel(r)+' · '+label(r)+'（'+(r.raw.attested?'见载于'+dateText(r.year):r.rawDate)+'年）'})),
  eventRows.map(({file,name,year,end})=>({file,name,year,end}))
 ]
 const yearIntro='按公历年份查看在位君主、见载记录与历史事件。同年交替的君主会一并列出，约年仅供参考。'
 const examples=[-221,220,626,747,755,1127,1644]
 // Give documented years permanent addresses. Avoid generating empty pages for gaps.
 const years=[...new Set([...examples,...eventRows.filter(e=>!e.event.approx).map(e=>e.year)])].sort((a,b)=>a-b)
 const yearPages=years.map(y=>{
  const file='year-'+(y<0?'bc'+(-y):y)+'.html'
  const name=dateText(y)+'年'+(y===747?' · 唐玄宗天宝六载':'')
  const people=reigns.filter(r=>r.year<=y&&y<=r.endYear&&(!r.raw.attested||r.year===y))
  const events=eventRows.filter(e=>e.year<=y&&y<=e.end)
  const era=eras.filter(e=>e.year<=y&&y<=e.endYear).map(e=>e.name)
  const intro=y===747?'公元747年是唐玄宗李隆基在位的天宝六载。天宝元年为742年。':
   dateText(y)+'年'+(era.length?'对应的唐代或武周年号为'+era.join('、')+'。':'的历史记录。')
  const title=name+'的在位君主与历史事件'
  const summary=intro+(events.find(e=>e.year===y)?.event.description||'')
  const body='<p>'+escape(intro)+'</p><a href="./?year='+y+'&amp;view='+(y>=618&&y<=907?'tang':'world')+'">在时间轴查看这一年 →</a>'+
   (events.length?'<h2>当年及跨年事件</h2>'+events.map(e=>'<article><h3>'+e.link+'</h3><p>'+escape(e.event.description||'')+'</p>'+referenceLinks(e.event.raw.references)+'</article>').join(''):'')+
   (people.length?'<h2>在位君主与见载记录</h2><p>同年交替者一并列出。约年仅供参考，见载年不代表完整在位期。</p>'+
    people.map(r=>'<article><h3>'+personLink(r)+'</h3><p>'+escape(polityLabel(r)+' · '+dates(r))+'</p></article>').join(''):'')
  const entity={'@type':'Article',headline:title,description:summary,url:base+file,
   about:[...people.map(r=>({'@type':'Person',name:r.name,url:base+profile(r)})),
    ...events.map(e=>({'@type':'Event',name:e.event.title,url:base+e.file,description:e.event.description}))]}
  page(file,title,summary,body,entity,yearTopic)
  return {file,name,year:y}
 })
 const yearLinks=yearPages.map(p=>'<a data-year="'+p.year+'" href="'+p.file+'">'+p.name+'</a>').join(' ')
 const samples=examples.map(y=>'<article><h2>'+dateText(y)+'年</h2>'+yearData.map(rows=>rows.filter(x=>x.year<=y&&x.end>=y).map(x=>
  '<a href="'+x.file+'">'+escape(x.name)+'</a>').join(' ')).join('<br>')+'</article>').join('')
 page(yearTopic.file,yearTopic.name,yearIntro,'<p>'+yearIntro+'</p>'+
  '<form hidden><label>纪年<select name="era"><option value="1">公元</option><option value="-1">公元前</option></select></label>'+
  '<label>年份<input type="number" required min="1" max="1912" name="year" value="755"></label><button>查询</button></form>'+
  '<section aria-live="polite"></section><h2>按年份查阅</h2>'+yearLinks+'<h2>历史年份选读</h2>'+samples+
  '<script type="application/json" id="records">'+JSON.stringify(yearData).replaceAll('<','\\u003c')+'</script><script src="years.js"></script>',
  collection(yearPages))
 const groups:Record<string,Emperor[]>={}
 for(const r of roster)(groups[r.polityId||r.scope]??=[]).push(r)
 const links=Object.entries(groups).map(([id,rows])=>{
  const list=rows!.sort((a,b)=>a.year!-b.year!)
  const file='rulers-'+id.replace(/[^a-z0-9_-]/gi,c=>'-'+c.charCodeAt(0).toString(16)+'-')+'.html'
  const title=polityLabel(list[0])+'君主年表'
  const summary=title+'收录 '+list.length+' 条人物记录，按起始年或见载年排列。'
  const groupEvents=eventRows.filter(e=>e.related.some(r=>list.includes(r)))
  const polity=polities.find(p=>p.id===id)
  const span=polity?(polity.approx?'约':'')+dateText(polity.year)+'—'+dateText(polity.endYear)+'年':'待考'
  const overview='<dl class="overview"><div><dt>政权纪年</dt><dd>'+span+'</dd></div><div><dt>君主记录</dt><dd>'+list.length+
   ' 条</dd></div><div><dt>关联事件</dt><dd>'+groupEvents.length+' 条</dd></div></dl>'+
   '<a href="#roster">跳至君主列表 ↓</a>'+referenceLinks(polity?.raw.references)
  const eventSection=(rows:typeof eventRows)=>rows.length?'<article><h2>关联历史事件</h2><p>包含时代背景事件，按起始年排列。</p>'+rows.map(e=>e.link).join(' ')+'</article>':''
  const articles=list.map(r=>{
   const name=label(r),period=dates(r)
   const timeline='<a href="./?record='+encodeURIComponent(r.id)+'&amp;year='+r.year+'">在时间轴中查看</a>'
   const eras=Array.isArray(r.raw.eraName)?r.raw.eraName.filter(v=>typeof v==='string').join('、'):''
   const answer=name+'（'+polityLabel(r)+'）'+(r.raw.attested?period+'，完整在位时间待考':'的在位时间为'+period)+'。'+(eras?'年号有'+eras+'。':'')
   const events=r.biographyIds.flatMap(id=>{
    const b=bios.get(id)
    return b?['<li><strong>'+escape([b.rawDate,b.title].filter(Boolean).join(' · '))+'</strong><p>'+escape(b.description||'')+'</p></li>']:[]
   })
   const sources=[...new Set([r.origin,String(r.raw.profileOrigin||'')].filter(Boolean))]
   const faq=questions(r,eras)
   const peers=r.approx||r.raw.attested?[]:runs.filter(p=>p.polityId!==r.polityId&&p.year<=r.year!&&p.endYear>=r.year!)
   const comparison=peers.length?'<article><h2>'+dateText(r.year)+'年还有哪些政权的君主在位？</h2><p>按首次在位年对照，含同年交替，未必同时在位。约年和仅有见载年的记录未列入。</p>'+
    table(['政权','君主','在位年份'],peers.map(p=>'<tr><td>'+escape(polityLabel(p))+'</td><td>'+personLink(p)+'</td><td>'+escape(p.rawDate)+'年</td></tr>'))+'</article>':''
   const body='<p>'+escape(answer)+'</p>'+(r.approx?'<p>年份为推定，年界仅供示意。</p>':'')+
    '<p>'+escape(intro(r))+'</p>'+timeline+
    relations(r)+eventSection(groupEvents.filter(e=>e.related.includes(r)))+
    (events.length?'<article><h2>生平纪事</h2><ol>'+events.join('')+'</ol></article>':'')+
    comparison+(r.scope==='tang'?'<a href="'+eraTopic.file+'">'+eraTopic.name+'</a>':'')+
    '<article><h2>常见问题</h2>'+faq.map(q=>'<h3>'+escape(q.name)+'</h3><p>'+escape(q.acceptedAnswer.text)+'</p>').join('')+'</article>'+
    '<article><h2>资料索引</h2><p>'+escape(String(r.raw.introNote||'本站整理记录，路径及条目编号如下。'))+'</p>'+
    referenceLinks(r.raw.references)+
    sources.map(s=>'<p style="overflow-wrap:anywhere"><code>'+escape(s)+'</code></p>').join('')+'</article>'
   page(profile(r),name+'的在位时间与生平',answer,body,{'@type':'Person',name:r.name,alternateName:rulerTitle(r),url:base+profile(r),description:answer},{name:title,file},faq)
   return '<article><h2><a href="'+profile(r)+'">'+escape(name)+'</a></h2>'+escape(period)+timeline+'<p>'+escape(r.description||intro(r))+'</p></article>'
  })
  page(file,title,summary,'<p>'+escape(summary)+'</p>'+overview+(list.some(r=>r.approx)?'<p>标有“约”的年界为示意，部分世系缺录。</p>':'')+eventSection(groupEvents)+'<h2 id="roster">君主列表</h2>'+articles.join(''),collection(list.map(r=>({name:label(r),file:profile(r)}))))
  return {file,name:title,count:list.length,span}
 })
 const summary='按 '+links.length+' 个朝代与政权分组，收录 '+roster.length+' 条君主记录。'
 const featured=yearPages.filter(p=>examples.includes(p.year))
 page('emperors.html','历代帝王名录',summary,'<p>'+summary+'约年为推定，见载年仅表示文献记录。</p>'+
  '<a href="llms.txt">纯文本目录</a><h2>历史专题</h2>'+topicNav+'<h2>年份选读</h2>'+
  featured.map(p=>'<a href="'+p.file+'">'+p.name+'</a>').join(' ')+
  '<h2>朝代与政权</h2>'+table(['年表','政权纪年','君主记录'],links.map(l=>'<tr><td><a href="'+l.file+'">'+escape(l.name)+'</a></td><td>'+l.span+'</td><td>'+l.count+' 条</td></tr>')),collection(links))
 const dynasties=['秦','唐','明','后金与清'].map(name=>links.find(l=>l.name===name+'君主年表')!)
 const guide=`
  <div class="guide-head">
   <div><h2>中国历代帝王与历史年份</h2><p>${links.length} 个朝代与政权　·　${roster.length} 条君主记录</p></div>
   <div class="guide-links"><a href="emperors.html">历代帝王名录</a><a href="events.html">历史事件表</a><a href="years.html">年份查询</a></div>
  </div>
  <div class="guide-spread">
   <article>
    <span>唐代纪年选读</span>
    <h3><a href="year-747.html">天宝六载 <small>公元747年</small></a></h3>
    <p>公元747年，唐玄宗李隆基在位。${escape(history.find(e=>e.id==='event:tang-event-xiaobolu')!.description!)}</p>
    <a href="event-tang-event-xiaobolu.html">小勃律之役与史料出处　→</a>
   </article>
   <div class="guide-list">
    <div><h3>唐与武周 · 君主选录</h3><a href="tang-eras.html">年号对照 →</a></div>
    ${runs.filter(r=>r.scope==='tang'&&['李渊','李世民','李治','武曌','李隆基'].includes(r.name)).map(r=>
     '<a href="'+profile(r)+'"><strong>'+escape(rulerTitle(r))+'</strong><span>'+escape(r.name)+'</span><time>'+escape(dates(r))+'在位</time></a>').join('')}
   </div>
  </div>
  <div class="guide-years"><h3>重要年份</h3>${featured.map(p=>'<a href="'+p.file+'">'+dateText(p.year)+'年</a>').join('')}</div>
  <div class="guide-courts"><h3>朝代年表</h3>${dynasties.map(l=>'<a href="'+l.file+'">'+escape(l.name)+'</a>').join('')}<a href="llms.txt">纯文本目录 ↗</a></div>`
 save('index.html',html.replace(/(<section id="guide"[^>]*>)(<\/section>)/,(_,open,close)=>open+guide+close))
 save('llms.txt','# 帝王纪\n\n> '+summary+'约年为推定，见载年仅表示文献记录。\n\n## 查阅入口\n- [名录]('+base+'emperors.html)\n- [资料说明]('+base+'about.html)\n\n## 专题与年份选读\n'+[...topics,...featured].map(l=>'- ['+l.name+']('+base+l.file+')').join('\n')+
  '\n\n## 朝代与政权\n'+links.map(l=>'- ['+l.name+']('+base+l.file+') — '+l.span+'，收录 '+l.count+' 条君主记录').join('\n'))
 save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>')
 const core=['./','scroll.json','manifest.webmanifest','seal.svg','seal-192.png','seal-512.png','emperors.html','knowledge.css','years.js','years.html',...files.filter(f=>f.startsWith("assets/")&&html.includes(f))]
 save('sw.js','const version="diji-'+Date.now()+'",core='+JSON.stringify(core)+'\n'+readFileSync('scripts/offline.js','utf8'))
}
