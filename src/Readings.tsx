import {Lab} from './Lab.tsx'
import {savedArtStyle,artworkPath} from './artwork.ts'
import {Challenge} from './Challenge.tsx'
import {backdropFor} from './Epoch.tsx'
import {useEffect,useMemo,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Share2,ChevronLeft,ChevronRight,CalendarDays,Crown,History} from 'lucide-react'
import type {Entity,Emperor} from './history.ts'
import {allReigns,dateText,rulerTitle} from './centuries.ts'
import {PixelPortrait} from './PixelPortrait.tsx'
import {chapters,dailyPick,dayKey,topics,periods,linkedTopic,topicURL,calendarEvents} from './readings.ts'
import {recordType} from './Archive.tsx'
import {SelectionCard} from './SelectionCard.tsx'
import {KnowledgeCard} from './KnowledgeCard.tsx'
import './readings.css'
import './daily.css'

type Props={pause:()=>void,invite:(date:string,score:number,legacy?:boolean)=>void,biographies:Entity[],roster:Emperor[],events:Entity[],read:(r:Entity)=>void,share:(r:Entity,quote?:string)=>void,jump:(year:number,id?:string)=>void}
export function Readings({roster,events,read,share,jump,pause,invite,biographies}:Props){
 const [ready,enable]=useState(()=>location.hash.startsWith('#quiz')||!('IntersectionObserver' in window))
 useEffect(()=>{
  if(ready)return
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting))enable(true)
  },{rootMargin:'400px'})
  observer.observe(document.getElementById('challenge')!)
  const follow=()=>{if(location.hash.startsWith('#quiz'))enable(true)}
  window.addEventListener('hashchange',follow)
  return ()=>{observer.disconnect();window.removeEventListener('hashchange',follow)}
 },[ready])
 const [day,setDay]=useState(()=>dayKey(new Date()))
 useEffect(()=>{
  const timer=setInterval(()=>setDay(dayKey(new Date())),60000)
  return ()=>clearInterval(timer)
 },[])
 const [chosen,setChosen]=useState("")
 const [eventIndex,setEventIndex]=useState(0)
 function selectDate(value:string){setChosen(value);setEventIndex(0)}
 const {ruler,dated}=useMemo(()=>dailyPick(roster,[...events,...calendarEvents(roster)],day),[roster,events,day])
 const today=new Date(day*86400000).toISOString().slice(5,10)
 const date=chosen||today
 const dates=useMemo(()=>[...new Set(dated.map(e=>e.rawDate!.slice(5)))],[dated])
 const month=date.slice(0,2)
 const days=dates.filter(d=>d.startsWith(month))
 const next=dates.find(d=>d>=date)??dates[0]
 const matches=dated.filter(e=>e.rawDate!.endsWith(next))
 const position=eventIndex%Math.max(1,matches.length)
 const event=matches[position]
 const monthDay=(d:string)=>Number(d.slice(0,2))+'月'+Number(d.slice(3))+'日'
 const reign=ruler.raw.attested?dateText(ruler.year)+' 年见载':allReigns([ruler]).map(r=>r.rawDate+' 年').join('、')
 const [topic,choose]=useState(()=>linkedTopic(location.hash)?.topic??topics[0])
 const [step,turn]=useState(()=>linkedTopic(location.hash)?.step??0)
 const [status,report]=useState('')
 useEffect(()=>{
  function follow(){
   const link=linkedTopic(location.hash)
   if(!link)return
   choose(link.topic);turn(link.step)
   document.querySelector('.topic-reader')?.scrollIntoView({block:'start'})
  }
  follow()
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[])
 useEffect(()=>{report('')},[topic,step])
 async function shareTopic(){
  const url=topicURL(location.href,topic,step)
  const title='《'+topic.title+'》'
  try{
   if(navigator.share)return await navigator.share({title,text:title+' '+topic.intro,url})
   await navigator.clipboard.writeText(url)
   report('已复制第 '+(step+1)+' 章链接')
  }catch(error){
   if((error as Error).name!=='AbortError')window.prompt('复制专题链接',url)
  }
 }
 function selectTopic(t:typeof topic){choose(t);turn(0)}
 const rows=useMemo(()=>chapters(topic,events,biographies),[events,biographies,topic])
 const current=rows[step]
 const note=topic.notes?.[step]
 const cross=Boolean(topic.notes)
 const groups=periods.filter(p=>topics.some(t=>t.period===p&&Boolean(t.notes)===cross))
 return <section className="readings" id="readings" aria-label="每日选读">
 <div className="daily-pair">
 <section className="daily-ruler">
 <div className="daily-caption"><h2><Crown/>每日一帝</h2><time>{monthDay(today)}</time></div>
 <button className="daily-copy" data-reading={ruler.id} onClick={()=>read(ruler)}>
 <span className="daily-portrait"><PixelPortrait row={ruler}/></span>
 <span className="daily-text"><b>{rulerTitle(ruler)}{ruler.name!==rulerTitle(ruler)&&<em>{ruler.name}</em>}</b>
 <time>{reign}</time><small>{String(ruler.raw.intro??ruler.description??'')}</small></span></button>
 <div className="daily-actions"><button onClick={()=>read(ruler)}>查看人物档案 <ArrowRight/></button>
 <button onClick={()=>share(ruler)}><Share2/>制作人物卡</button></div>
 </section>
 {event&&<section className="daily-history">
 <div className="daily-caption"><h2><CalendarDays/>历史上的今天</h2>
 <div className="daily-dates">
 <button aria-label="上个纪念日" onClick={()=>selectDate(dates.filter(d=>d<date).at(-1)??dates.at(-1)!)}><ChevronLeft/></button>
 <select aria-label="纪念日月份" value={month} onChange={e=>{
  const m=e.target.value
  const target=m+date.slice(2)
  selectDate(dates.includes(target)?target:dates.filter(d=>d.startsWith(m)).at(-1)!)
 }}>
 {Array.from({length:12},(_,i)=><option key={i} value={String(i+1).padStart(2,'0')}>{i+1}月</option>)}</select>
 <select aria-label="浏览纪念日" value={date} onChange={e=>selectDate(e.target.value)}>
 {days.map(d=><option key={d} value={d}>{Number(d.slice(3))}日</option>)}</select>
 <button aria-label="下个纪念日" onClick={()=>selectDate(dates.find(d=>d>date)??dates[0])}><ChevronRight/></button>
 {chosen&&<button onClick={()=>selectDate('')}>今天</button>}
 </div></div>
 <div className="daily-events" aria-live="polite">
 <div key={event.id} className="daily-event">
 <button className="daily-copy" data-reading={event.id} onClick={()=>read(event)}>
 <span className="daily-calendar"><span>{Number(next.slice(0,2))} 月</span><strong>{next.slice(3)}</strong></span>
 <span className="daily-text"><b>{event.title}</b><time dateTime={event.rawDate}>{event.year} 年{event.raw.calendar?' · '+String(event.raw.calendar):''}{date!==next?' · 今日暂无记录，预览下一纪念日':''}</time><small>{event.description}</small></span></button>
 <div className="daily-actions"><button onClick={()=>jump(event.year!,event.dynastyId)}><History/>回到 {event.year} 年</button>
 {matches.length>1&&<button aria-label="切换同日事件" onClick={()=>setEventIndex((position+1)%matches.length)}>同日 {position+1}/{matches.length}<ChevronRight/></button>}
 <button onClick={()=>share(event)}><Share2/>制作事件卡</button></div>
 </div>
 </div>
 </section>}
 </div>
 <Lab roster={roster} read={read}/>
 {current&&<section className="topic-reader" aria-label="历史专题" style={{backgroundImage:'linear-gradient(90deg,#27180ff7,#3c291bd9 48%,#38271644),url('+import.meta.env.BASE_URL+artworkPath(topic.art,savedArtStyle())+')'}}>
 <div className="topic-heading">
 <strong>历史专题 <small>共 {topics.length} 篇</small></strong>
 <button onClick={shareTopic}><Share2 size={16}/>分享专题</button>
 </div>
 <div className="topic-periods" role="group" aria-label="选择专题分类">
 {['跨朝代','按时期'].map((label,i)=><button key={label} aria-pressed={cross===(i===0)} onClick={()=>{if(cross!==(i===0))selectTopic(topics.find(t=>!!t.notes===(i===0))!)}}>{label}</button>)}
 {groups.map(p=><button key={p} aria-pressed={topic.period===p} onClick={()=>{if(topic.period!==p)selectTopic(topics.find(t=>t.period===p)!)}}>{p}</button>)}
 </div>
 {status&&<small role="status">{status}</small>}
 <div className="topic-choices" role="group" aria-label={topic.period+'专题'}>{topics.filter(t=>t.period===topic.period).map(t=><button key={t.title} aria-pressed={t===topic} onClick={()=>selectTopic(t)}>{t.title}</button>)}</div>
 <p>{topic.intro}</p>
 <div className="topic-years">{rows.map((r,i)=><button key={r.id} title={topic.notes?.[i].title??r.title} aria-label={dateText(r.year)+'年 '+(topic.notes?.[i].title??r.title)} aria-current={i===step?'step':undefined} onClick={()=>turn(i)}>{dateText(r.year)}</button>)}</div>
 <div aria-live="polite" className="topic-body" data-reading={current.id}><small>{topic.title}　·　第 {step+1} / {rows.length} 章　·　{dateText(current.year)} 年</small>
 <h2>{note?.title??current.title}</h2><p key={current.id}>{note?.text??current.description}</p></div>
 <div className="topic-actions">
 <button onClick={()=>read(current)}><BookOpen/>读档案</button>
 <button onClick={()=>jump(current.year!)}>回到长卷</button>
 <button onClick={()=>share(current,note?note.title+'。'+note.text:undefined)}><Share2/>制卡</button>
 <button aria-label="上一章" disabled={!step} onClick={()=>turn(step-1)}><ArrowLeft/></button>
 <button onClick={()=>turn((step+1)%rows.length)}>{step===rows.length-1?'重读':'下一章'}<ArrowRight/></button>
 </div>
 </section>}
 {ready?<Challenge {...{day,roster,events,read,jump,pause,invite,biographies}}/>:<button id="challenge" onClick={()=>enable(true)}>进入历史挑战</button>}
 </section>
}

export function SharedReading({row}:{row:Entity}){
 const [quote,edit]=useState<string>()
 const archive=new URL(location.href)
 archive.searchParams.delete('card')
 const timeline=new URL(archive)
 timeline.searchParams.delete('record')
 const ruler='biographyIds' in row?row as Emperor:undefined
 const art=artworkPath(backdropFor(row.scope,row.year,ruler?.polityId),savedArtStyle())
 const title=ruler?rulerTitle(ruler)+' · '+ruler.name:row.title||String('name' in row?row.name:'长卷摘录')
 const intro=[row.raw.intro,row.description,row.raw.bio,row.raw.summary].find(v=>typeof v==='string'&&v.trim())
 useEffect(()=>{document.title=title+' · 帝王纪'},[title])
 return <div className="shared-reading">
 <a href={import.meta.env.BASE_URL}><img src={import.meta.env.BASE_URL+'seal.svg'} alt=""/>帝王纪</a>
 <article>
 <div className="shared-art" style={{backgroundImage:'url('+import.meta.env.BASE_URL+art+')'}}>
 {ruler&&<PixelPortrait row={ruler}/>}</div>
 <div className="shared-copy">
 <small>知识卡 · {recordType(row)}　{row.rawDate??(row.year?dateText(row.year)+' 年':'')}</small>
 <h1>{title}</h1>
 <p>{String(intro??'查看档案，了解这条记录的相关人物与出处。')}</p>
 <a href={archive.href}>阅读完整档案 <ArrowRight/></a>
 <a href={timeline.href}>回到{timeline.searchParams.get('year')?dateText(Number(timeline.searchParams.get('year')))+' 年的':''}长卷</a>
 <button onClick={()=>edit("")}><Share2/>我也制作一张</button>
 </div>
 </article>
 {quote!==undefined?<KnowledgeCard row={row} quote={quote||undefined} close={()=>edit(undefined)}/>:<SelectionCard open={edit}/>}
 </div>
}
