import {Challenge} from './Challenge.tsx'
import {useEffect,useMemo,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Share2} from 'lucide-react'
import type {Entity,Emperor} from './history.ts'
import {dateText,rulerTitle} from './centuries.ts'
import {PixelPortrait} from './PixelPortrait.tsx'
import {chapters,dailyPick,dayKey,topics} from './readings.ts'
import {recordType} from './Archive.tsx'
import {SelectionCard} from './SelectionCard.tsx'
import {KnowledgeCard} from './KnowledgeCard.tsx'
import './readings.css'

type Props={pause:()=>void,invite:(date:string,score:number,legacy?:boolean)=>void,biographies:Entity[],roster:Emperor[],events:Entity[],read:(r:Entity)=>void,share:(r:Entity)=>void,jump:(year:number,id?:string)=>void}
export function Readings({roster,events,read,share,jump,pause,invite,biographies}:Props){
 const [day,setDay]=useState(()=>dayKey(new Date()))
 useEffect(()=>{
  const timer=setInterval(()=>setDay(dayKey(new Date())),60000)
  return ()=>clearInterval(timer)
 },[])
 const {ruler,event,today}=useMemo(()=>dailyPick(roster,events,day),[roster,events,day])
 const [choice,choose]=useState(0),[step,turn]=useState(0)
 const topic=topics[choice]
 const rows=useMemo(()=>chapters(topic,events),[events,topic])
 const current=rows[step]
 return <section className="readings" id="readings" aria-label="每日选读">
 <div className="daily-pair">
 <section>
 <div className="daily-caption">每日一帝<button onClick={()=>share(ruler)}><Share2/>制作人物卡</button></div>
 <button className="daily-copy" data-reading={ruler.id} onClick={()=>read(ruler)}>
 <PixelPortrait row={ruler}/><span><b>{rulerTitle(ruler)} · {ruler.name}</b>
 <small>{String(ruler.raw.intro??ruler.description??'')}</small></span><ArrowRight/></button>
 </section>
 {event&&<section>
 <div className="daily-caption">历史上的今天<button onClick={()=>share(event)}><Share2/>制作事件卡</button></div>
 <button className="daily-copy" data-reading={event.id} onClick={()=>read(event)}>
 <span><b>{event.title}</b><time>{!today&&'今日暂无同日记录 · 下一条纪念日 '}{event.rawDate}</time>
 <small>{event.description}</small></span><ArrowRight/></button>
 </section>}
 </div>
 {current&&<section className="topic-reader" aria-label="历史专题" style={{backgroundImage:'linear-gradient(90deg,#27180ff7,#3c291bd9 48%,#38271644),url('+import.meta.env.BASE_URL+topic.art+'.png)'}}>
 <div className="topic-choices">{topics.map((t,i)=><button key={t.scope} aria-pressed={i===choice} onClick={()=>{choose(i);turn(0)}}>{t.title}</button>)}</div>
 <p>{topic.intro}</p>
 <div className="topic-years">{rows.map((r,i)=><button key={r.id} title={r.title} aria-label={dateText(r.year)+'年 '+r.title} aria-current={i===step?'step':undefined} onClick={()=>turn(i)}>{dateText(r.year)}</button>)}</div>
 <div aria-live="polite" className="topic-body" data-reading={current.id}><small>第 {step+1} / {rows.length} 章　·　{dateText(current.year)} 年</small>
 <h2>{current.title}</h2><p>{current.description}</p></div>
 <div className="topic-actions">
 <button onClick={()=>read(current)}><BookOpen/>读档案</button>
 <button onClick={()=>jump(current.year!)}>回到长卷</button>
 <button onClick={()=>share(current)}><Share2/>制卡</button>
 <button aria-label="上一章" disabled={!step} onClick={()=>turn(step-1)}><ArrowLeft/></button>
 <button onClick={()=>turn((step+1)%rows.length)}>{step===rows.length-1?'重读':'下一章'}<ArrowRight/></button>
 </div>
 </section>}
 <Challenge {...{day,roster,events,read,jump,pause,invite,biographies}}/>
 </section>
}

export function SharedReading({row}:{row:Entity}){
 const [quote,edit]=useState<string>()
 const archive=new URL(location.href)
 archive.searchParams.delete('card')
 const timeline=new URL(archive)
 timeline.searchParams.delete('record')
 const ruler='biographyIds' in row?row as Emperor:undefined
 const title=ruler?rulerTitle(ruler)+' · '+ruler.name:row.title||String('name' in row?row.name:'长卷摘录')
 const intro=[row.raw.intro,row.description,row.raw.bio,row.raw.summary].find(v=>typeof v==='string'&&v.trim())
 useEffect(()=>{document.title=title+' · 帝王纪'},[title])
 return <div className="shared-reading">
 <a href={import.meta.env.BASE_URL}><img src={import.meta.env.BASE_URL+'seal.svg'} alt=""/>帝王纪</a>
 <article>
 <div className="shared-art" style={{backgroundImage:'url('+import.meta.env.BASE_URL+(row.scope==='ming'||row.scope==='qing'||row.scope==='qin'?'ranges/'+row.scope:'panorama')+'.png)'}}>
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
