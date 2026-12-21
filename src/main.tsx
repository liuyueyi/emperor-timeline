import {Legends} from './Legends.tsx'
import {EarlyPeriods,StatesStrip} from './EarlyPeriods.tsx'
import {earliestYear,earliestTick} from './range.ts'
import {lazy,Suspense} from 'react'
import {saveArtStyle,savedArtStyle,type ArtStyle} from './artwork.ts'
import {Readings,SharedReading} from './Readings.tsx'
import {datedEvents,calendarEvents} from './readings.ts'
import {timelineURL} from './timelineURL.ts'
import {KnowledgeCard} from './KnowledgeCard.tsx'
import {SelectionCard,type Draft} from './SelectionCard.tsx'
import {createPortal} from 'react-dom'
import {Share2,Bookmark} from 'lucide-react'
import {captionLines} from './captions.ts'
const Parallel=lazy(()=>import('./Parallel.tsx').then(m=>({default:m.Parallel})))
import {Discover} from './Discover.tsx'
import {LifePath} from './LifePath.tsx'
import {Shelf,useShelf} from './Shelf.tsx'
import {Connections,World} from './World.tsx'
import {matchPerson} from './world.ts'
import {ArchiveIndex,RecordHeader} from './Archive.tsx'
import {PersonReading} from './PersonReading.tsx'
import type {Person} from './history.ts'
import {PolityIndex} from './PolityIndex.tsx'
import {membersOf} from './politySearch.ts'
import {DynastyRail} from './DynastyRail.tsx'
import {scales} from './rail.ts'
import {calendar,tickOf,dateText,dynastyProgress,allReigns,rulerTitle,choosePolity} from './centuries.ts'
const Explore=lazy(()=>import('./Explore.tsx').then(m=>({default:m.Explore})))
import './explore.css'
import {Eras,type Era} from './Eras.tsx'
import {PixelPortrait} from './PixelPortrait.tsx'
import {films} from './films.ts'
const Cinema=lazy(()=>import('./Cinema.tsx').then(m=>({default:m.Cinema})))
import './cinema.css'
import {memo,useCallback} from 'react'
import {Commentary,useGuide} from './Narrator.tsx'
import {Sound} from './Sound.tsx'
import {landscape,weather} from './Epoch.tsx'
import {ScrollScene} from './ScrollScene.tsx'
import {indexEvents} from './eventIndex.ts'
import {advance,startStride,eventMood,gaitFor} from './motion.ts'
import {Lifespan} from './Lifespan.tsx'
import {tangReigns,onStage} from './tang.ts'
import {ReignBar} from './ReignBar.tsx'
import {useState,useEffect,useRef,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,Pause,SkipBack,SkipForward,Minus,Plus,ChevronRight,Search,X,MapPin,Landmark,Users,ScrollText,Map,BookOpen,ArrowRight,Crown,Star,Zap,CalendarDays} from 'lucide-react'
import {atYear,type Emperor,type Entity,type Biography,type Place} from './history.ts'
import './style.css'
import './archive.css'
import './home.css'
import {Compass,ChevronDown,SlidersHorizontal,Film,Shuffle,Rows3} from 'lucide-react'

const Reigns=memo(ReignBar)
type Data={polities:Entity[],eras:Era[],eraSources:{url:string,title:string}[],dynasties:Entity[],roster:Emperor[],emperors:Emperor[],biographies:Biography[],events:Entity[],markers:Place[],people:Person[],routes:Entity[],cases:Entity[]}
const clamp=(v:number,min=618,max=907)=>Math.min(max,Math.max(min,v))
const label=rulerTitle
const tabs=['时间轴','人物志','历史事件','舆图路线','历史疑案','搜索','朝代谱系','当年纪事','生平纪事','人物关系','帝王对比','此时天下','专题与收藏','上古传说 · 三皇五帝']

const groups=['','emperors','events','markers','cases'] as const
export function App({data:d,initialYear=624,wide=true,initialTab=0,initialRecord,autoPlay=true}:{initialTab?:number,initialRecord?:Entity,data:Data,initialYear?:number,wide?:boolean,autoPlay?:boolean}){
 const [mapDate,setMapDate]=useState<number>()
 const [world,expand]=useState(wide)
 useEffect(()=>{document.title=world?'帝王纪 · 历代长卷':'帝王纪 · 大唐长卷'},[world])
 const start=world?earliestTick:618,end=world?1912:907
 const [{time,cycles,weight},setClock]=useState({time:tickOf(initialYear),cycles:0,weight:0})

 const [showEvents,setShowEvents]=useState(true)
 const [reduced,reduce]=useState(()=>typeof matchMedia!=="undefined"&&matchMedia('(prefers-reduced-motion: reduce)').matches)
 const visibleEvents=useMemo(()=>world?d.events:d.events.filter(e=>e.scope==='tang'),[world,d])
 const eventLabels=useMemo(()=>{
  const labels=new globalThis.Map<number,string>()
  for(const e of visibleEvents)if(e.year&&e.title)labels.set(e.year,[labels.get(e.year),e.title].filter(Boolean).join(' · '))
  return labels
 },[visibleEvents])
 const {byYear:allYears,links}=useMemo(()=>indexEvents(d.events,d.biographies),[d])
 const byYear=useMemo(()=>world?allYears:indexEvents(visibleEvents,[]).byYear,[world,allYears,visibleEvents])
 
 const [pathSteps,measure]=useState(0)
 const [expanded,setExpanded]=useState(false)
 const [panel,setPanel]=useState<'explore'|'settings'>()
 useEffect(()=>{
  if(!panel)return
  function outside(e:Event){
   if(e.target instanceof Element&&!e.target.closest('.home-menu'))setPanel(undefined)
  }
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  return ()=>{
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('focusin',outside)
  }
 },[panel])
 const [parallel,compareRuns]=useState(false)
 const [artStyle,setArtStyle]=useState(savedArtStyle)
 function chooseArt(style:ArtStyle){
  setArtStyle(style)
  saveArtStyle(style)
 }
 const [pixelMode,setPixelMode]=useState(true)
 const [film,chooseFilm]=useState(films[0])
 const finish=tickOf(film.chapters.at(-1)![0])
 const [cinema,view]=useState(false),[story,narrate]=useState(false)
 function leave(){
  if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{})
  play(false);view(false);narrate(false)
 }
 const [playing,play]=useState(autoPlay&&!initialTab&&!initialRecord),[rate,speed]=useState(1)
 const [level,zoom]=useState(1),[tab,select]=useState(initialTab),[item,show]=useState<Entity|undefined>(initialRecord),[query,search]=useState('')
 const shelf=useShelf(item)
 const [focus,pick]=useState(''),[jump,edit]=useState(String(initialYear))
 const width=289-level*249/(scales.length-1)
 const dragging=useRef(false)
 const [moving,setMoving]=useState(false)
 function startDrag(){dragging.current=true;setMoving(true);play(false)}
 function endDrag(){dragging.current=false;setMoving(false)}
 const year=calendar(time)

 const all=useMemo(()=>allReigns(d.roster),[d])
 const runs=useMemo(()=>world?all:tangReigns(d.emperors),[d,world,all])
 const [preferred,prefer]=useState(()=>typeof location==='undefined'?'dynasty:tang':new URLSearchParams(location.search).get('polity')??(initialYear===624&&wide?'dynasty:tang':''))
 const concurrent=useMemo(()=>atYear(d.polities,year),[d,year])
 const present=useMemo(()=>atYear(runs,year),[runs,year])
 const activeDyn=useMemo(()=>{
  if(!world)return d.polities.find(p=>p.scope==='tang')
  return choosePolity(concurrent,present,preferred)
 },[world,d,preferred,concurrent,present])
 const barRuns=useMemo(()=>runs.filter(r=>r.polityId===activeDyn?.id),[runs,activeDyn])
 const current=useMemo(()=>atYear(barRuns,year),[barRuns,year])
 const accession=story&&((year===712&&film.title==='大唐盛衰')||(year===626&&film.title==='贞观风云'))
 const ruler=accession?current.at(-1):current.every(r=>r.scope==="tang")?onStage(current,time,focus):current.find(r=>r.id===focus)??current.at(-1)
 const [replay,review]=useState<Emperor>()
 const actor=replay??ruler??(year< -2070?all.find(r=>r.id==='person:xia-emp-yu'):undefined)
 const gait=gaitFor(ruler?.name??'',ruler?.birthYear?tickOf(year)-tickOf(ruler.birthYear):undefined)
 const pace=useRef(1)
 useEffect(()=>{pace.current=gait.pace},[gait.pace])
 const dynName=activeDyn?.title??'缺档'
 const years=useMemo(()=>[...byYear.keys()].filter(y=>tickOf(y)>=start&&y<=end).sort((a,b)=>a-b),[byYear,start,end])
 const now=useMemo(()=>atYear([...d.events,...d.biographies,...d.cases],year).filter(row=>!row.raw.canonical&&!row.raw.register&&(world||row.scope==='tang')&&!links.has(row.id)),[d,year,links,world])
 const chipStrip=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const strip=chipStrip.current
  const active=strip?.querySelector<HTMLElement>('button[aria-pressed=true]')
  if(!strip||!active)return
  const bounds=strip.getBoundingClientRect(),button=active.getBoundingClientRect()
  if(button.left<bounds.left||button.right>bounds.right)strip.scrollLeft+=button.left-bounds.left-(bounds.width-button.width)/2
 },[activeDyn,world,concurrent])
 const [kind,filterKind]=useState('')
 const listScroll=useRef(0)
 const drawer=useRef<HTMLElement>(null)
 const [card,setCard]=useState<Draft>()
 function syncAddress(record?:Entity,landing=false){
  const href=timelineURL(location.href,year,world,activeDyn?.id,record,landing)
  if(href!==location.href)history.replaceState(history.state,'',href)
 }
 useEffect(()=>{
  // Commit the settled year without flooding browser history during fast playback.
  if(!card&&!moving&&!playing)syncAddress(item)
 },[year,world,activeDyn,item,moving,playing,card])
 useEffect(()=>{
  if(!playing)return
  const pauseSelection=()=>{if(window.getSelection()?.toString().trim())play(false)}
  document.addEventListener('selectionchange',pauseSelection)
  return ()=>document.removeEventListener('selectionchange',pauseSelection)
 },[playing])
 function invite(date:string,score:number,legacy=false){
  play(false)
  const back=location.href
  history.replaceState(history.state,'',location.pathname+(legacy?'#quiz-':'#quiz-v2-')+date)
  setCard({challenge:{date,score,back}})
 }
 function closeCard(){
  if(card?.challenge)history.replaceState(history.state,'',card.challenge.back)
  setCard(undefined)
 }
 function makeCard(row?:Entity,quote?:string){
  play(false)
  syncAddress(row??item,!!row)
  setCard({row,quote})
 }
 const modal=!!(tab||item)
 const yearly=useMemo(()=>(byYear.get(year)??[]).filter(e=>year< -221||e.scope===ruler?.scope),[byYear,year,ruler?.scope])
 const guide=useGuide({ruler,events:yearly,year,film:story?film:undefined,playing:playing&&!modal})
 const life=useMemo(()=>d.biographies.filter(b=>b.personId===ruler?.id),[d,ruler])
 const highlights=life.filter(b=>b.year!>=ruler?.year!&&b.year!<=ruler?.endYear!)
 const selected=[...new Set([highlights[0],highlights[1],...highlights.filter(b=>b.year===year),highlights.at(-1),...highlights,...life])].filter(Boolean).slice(0,4).sort((a,b)=>a!.year!-b!.year!)
 const scenes=useMemo(()=>{
  const records=byYear.get(year)??[]
  const personal=life.filter(b=>b.year===year&&!links.has(b.id))
  return [...records,...personal].map(row=>({row,place:row.sourceId?d.markers.find(m=>m.sourceId===row.sourceId):undefined}))
 },[byYear,year,life,links,d])
 const periodEvents=useMemo(()=>{
  if(!ruler||ruler.scope!=='zhou'||life.length)return []
  return d.events.filter(e=>e.scope==='zhou'&&e.year!>=ruler.year&&e.year!<=ruler.endYear).sort((a,b)=>a.year!-b.year!).slice(0,4)
 },[d,ruler,life])
 const slots=!story&&current.every(r=>r.scope==='tang')?Math.max(1,current.length):1
 const {lines:captions,background}=useMemo(()=>{
  if(!cinema||story)return {lines:[],background:true}
  return captionLines(scenes.map(s=>s.row).filter(row=>row.scope===ruler?.scope),actor)
 },[cinema,story,scenes,ruler,actor])
 const fraction=(time-Math.floor(time))*slots
 const caption=story?film.chapters.filter(([y])=>y<=year).at(-1)?.[2]:captions[Math.floor((fraction-Math.floor(fraction))*captions.length)]
 const readingTime=!guide.enabled&&captions.length&&(!background||captions.length>1)
  ? slots*captions.length*Math.max(3,...captions.map(line=>line.length/6)):1
 const seek=useCallback((v:number,id='',wide=world)=>{
  const value=clamp(v,wide?earliestTick:618,wide?1912:907)
  narrate(false);review(undefined);play(false);expand(wide);pick(id)
  const target=all.find(r=>r.id===id)?.polityId??d.polities.find(p=>p.id===id)?.id
  prefer(prev=>!wide?'':target??(atYear(d.polities,calendar(value)).some(p=>p.id===prev)?prev:''))
  setClock({time:value,cycles:(value-755)*.82,weight:dragging.current?1:0})
  edit(String(calendar(value)))
 },[world,all,d])
 const go=useCallback((year:number,id='')=>seek(tickOf(year),id,world||year<618||year>907||d.polities.some(p=>p.id===id&&p.scope!=='tang')||all.some(r=>r.id===id&&r.scope!=='tang')),[seek,world,d,all])
 function switchMode(){compareRuns(false);seek(world&&(time<618||time>907)?755:time,'',!world)}
 function open(i:number,row?:Entity){
  if(i!==tab||!row){filterKind('');listScroll.current=0}
  if(i===tab&&row&&!item)listScroll.current=drawer.current?.scrollTop??0
  if(i!==3)setMapDate(undefined);play(false);select(i);show(row);if(i!==tab||!row)search('')}
 useEffect(()=>edit(String(year)),[year])
 useEffect(()=>{if(drawer.current)drawer.current.scrollTop=item?0:listScroll.current},[tab,item])
 const nearby=useMemo(()=>{
  if(!item?.year||!d.events.includes(item))return
  const ordered=[...allYears.keys()].sort((a,b)=>a-b)
  const prev=ordered.filter(y=>y<item.year!).at(-1)
  const next=ordered.find(y=>y>item.year!)
  return {same:allYears.get(item.year)?.filter(e=>e.id!==item.id)??[],
   prev:prev?allYears.get(prev)?.[0]:undefined,next:next?allYears.get(next)?.[0]:undefined}
 },[item,d,allYears])
 useEffect(()=>{

  if(!playing)return
  let frame=0,prev=performance.now(),cursor=time
  function tick(t:number){
   const keyYear=story&&film.chapters.some(([y])=>y===calendar(cursor))
   const tempo=keyYear ? .25*rate : story&&cursor< -221?rate*75:rate/readingTime
   const limit=story?finish:end
   if(cursor>=limit&&!guide.busy.current){play(false);return}
   const dt=Math.min(guide.enabled||story?150:Infinity,t-prev)
   const boundary=Math.floor(cursor)+(Math.floor((cursor-Math.floor(cursor))*slots)+1)/slots
   const next=guide.busy.current
    ? Math.min(limit,cursor+(boundary-cursor)*(1-Math.exp(-dt/8500)))
    : advance(cursor,dt,tempo,story?(film.chapters.map(([y])=>tickOf(y)).find(t=>t>cursor)??limit):limit)
   prev=t
   const distance=next-cursor
   cursor=next
   const stride=guide.busy.current?dt*.00068:distance/Math.sqrt(rate)
   setClock(c=>({time:next,weight:startStride(c.weight,dt/1000),cycles:c.cycles+stride*.82*pace.current}))
   if(!guide.enabled&&cursor>=limit){play(false);return}
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[playing,rate,end,story,film,finish,guide.enabled,slots,readingTime])
 useEffect(()=>{
  if(playing||moving||!weight)return
  const begin=performance.now()
  let frame=0
  function settle(now:number){
   const amount=Math.min(1,(now-begin)/240)
   setClock(previous=>({...previous,weight:weight*(1-amount)**2}))
   if(amount<1)frame=requestAnimationFrame(settle)
  }
  frame=requestAnimationFrame(settle)
  return ()=>cancelAnimationFrame(frame)
 },[playing,moving,weight>0])
 useEffect(()=>{if(time>=end&&!guide.enabled)play(false)},[time,end,guide.enabled])
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const update=()=>reduce(media.matches)
  media.addEventListener('change',update)
  return ()=>media.removeEventListener('change',update)
 },[])
 useEffect(()=>{
  const hide=()=>{if(document.hidden)play(false)}
  const key=(e:KeyboardEvent)=>{if(e.target instanceof Element&&e.target.closest(".card-maker"))return;
   if(e.key==='Escape'&&panel){setPanel(undefined);return}
   if(e.key==='Escape'&&cinema&&!modal){leave();return}
   if(e.key==='Escape')open(0)
   if(modal||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.defaultPrevented)return
   if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();togglePlay()}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')seek(tickOf(year)+(e.key==='ArrowRight'?1:-1))
  }
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('keydown',key)
  return ()=>{document.removeEventListener('visibilitychange',hide);window.removeEventListener('keydown',key)}
 },[year,modal,world,playing,focus,time>=end,cinema,story,panel])


 function readRecord(row:Entity){
  if(tab===11||tab===12){open(tab,links.get(row.id)??row);return}
  if(!item&&(tab===5||tab===7||tab===6)){open(tab,links.get(row.id)??row);return}
  const event=links.get(row.id)
  if(event)open(2,event)
  else if(d.events.includes(row))open(2,row)
  else if('personId' in row)open(8,row)
  else if(d.cases.includes(row))open(4,row)
  else if('name' in row)open(1,row)
  else if('coordinates' in row||'latitude' in row)open(3,row)
  else show(row)
 }
 const list:Entity[]=tab===8?d.biographies:tab===7?now:tab===5?[...d.roster,...d.people,...d.polities,...d.events,...d.cases,...d.routes]:tab===1?[...d.roster,...d.people]:tab===3?[...d.markers,...d.routes]:tab&&tab<5?d[groups[tab] as "events"|"cases"]:[]
 const spans=item?all.filter(r=>r.id===item.id):[]
 const person=spans[0]
 const linked=person?[...d.events,...d.cases].filter(e=>person.biographyIds.some(id=>links.get(id)===e)||person.eventIds.includes(e.id)||person.caseIds.includes(e.id)):[]
 const contemporary=person?d.events.filter(e=>e.dynastyId===person.dynastyId&&!linked.includes(e)&&spans.some(r=>e.year!>=r.year&&e.year!<=r.endYear)):[]
 const details=item?.raw
 const profilePerson=item&&d.people.includes(item as Person)?item as Person:undefined
 const timeline=item?d.biographies.filter(b=>b.personId===item.id):[]
 const related=item?.sourceId?d.markers.filter(m=>m.sourceId===item.sourceId&&m.id!==item.id):[]
 const stage=world&&ruler?.scope!=='tang'?dynName:year<690?'初唐':year<705?'武周':year<713?'初唐':year<756?'盛唐':year<836?'中唐':'晚唐'

 const preQin=!!ruler&&['xia','shang','zhou'].includes(ruler.scope)
 const rulerName=ruler?label(ruler)+(label(ruler).endsWith(ruler.name)?'':' '+ruler.name):''
 const major=(ruler?.raw.majorEvents??[]) as string[]
 const supplemental=Boolean(ruler?.raw.chronology||ruler?.raw.bio)||Array.isArray(ruler?.raw.references)
 const profile=ruler?.scope==='tang'&&ruler?.name==='李隆基'
 const icons=[Landmark,Users,ScrollText,Map,BookOpen]
 const changeScale=useCallback((dir:number)=>zoom(v=>clamp(v-dir,0,scales.length-1)),[])
 const selectTick=useCallback((t:number,id?:string)=>{
  seek(t,id,world||t<618||t>907||!!id&&id!=="dynasty:tang"&&!all.some(r=>r.id===id&&r.scope==="tang"))
 },[world,seek,all])
 function chapter(y:number,run=false,next=film){
  chooseFilm(next)
  seek(tickOf(y),next.title==='秦朝兴亡'?'dynasty:qin':'',next.wide)
  view(true);narrate(true);play(run&&y<next.chapters.at(-1)![0])
 }
 function togglePlay(){
  if(!playing&&!story)guide.autoStart()
  if(story){if(playing){play(false);return}if(time>=finish&&!guide.line)chapter(film.chapters[0][0],true);else play(!playing);return}
  review(undefined)
  if(!playing){
   if(time>=end&&!guide.line)setClock({time:start,cycles:0,weight:0})
   else if(focus&&ruler&&current.length>1&&current.every(r=>r.scope==="tang"))setClock(c=>({...c,time:year+current.indexOf(ruler)/current.length+.00001}))
   if(!world||current.every(r=>r.scope==="tang"))pick('')
  }
  play(!playing)
 }
 const progress=dynastyProgress(time,activeDyn)
 // Footfalls include both the motion of the road and travel across it.
 const walkCycle=cycles+progress*pathSteps
 const highlight=yearly[0]??scenes.find(s=>s.row.scope===ruler?.scope)?.row??scenes[0]?.row
 const nextYear=years.find(y=>y>year)
 const nextEvent=nextYear?byYear.get(nextYear)?.[0]:undefined
 const fullRail=expanded||(world&&parallel)
 function surprise(){
  const choices=years.filter(y=>y!==year)
  if(choices.length)go(choices[Math.floor(Math.random()*choices.length)])
 }
 const atmosphere=eventMood(yearly.map(e=>e.title??''))
 return <main className={cinema?'cinema':''}>
 {cinema&&<Suspense fallback={<p role="status">正在展开…</p>}><Cinema atlas={()=>open(3)} {...{film,story,playing,rate,speed,chapter,leave,togglePlay,year}} date={dateText(year)} name={actor?label(actor)+' '+actor.name:dynName}/></Suspense>}
 {card?createPortal(<KnowledgeCard {...card} close={closeCard}/>,document.body):
  <SelectionCard open={(text,element)=>{
   const id=element.closest<HTMLElement>('[data-reading]')?.dataset.reading
   const source=id?d.events.find(e=>e.id===id)??d.roster.find(r=>r.id===id)??d.biographies.find(b=>b.id===id):
    element.closest('article')?item:element.closest('.profile')?ruler:element.closest('.year-story')?highlight:undefined
   makeCard(source,text)
  }}/>}
 <header><button className="logo" onClick={()=>{seek(755,'',false);zoom(1)}}><img src={import.meta.env.BASE_URL+"seal.svg"} alt=""/>帝王纪</button>
 <div className="subtitle"><b>中国历代帝王时间轴</b><small>{world?'夏至清 · 历代长卷':'唐朝 · 人物长卷'}</small></div>
 <nav aria-label="主导航">{tabs.slice(0,4).map((t,i)=>{const Icon=icons[i];return <button key={t} aria-current={tab===i?"page":undefined} className={tab===i?'on':''} onClick={()=>{open(i);if(i===0)window.scrollTo({top:0,behavior:'smooth'})}}><Icon/>{t}</button>})}</nav>
 <form className="search" onSubmit={e=>{e.preventDefault();open(5);search(String(new FormData(e.currentTarget).get('q')??''))}}><input name="q" placeholder="搜索帝王、朝代或事件…" aria-label="搜索"/><button aria-label="搜索档案"><Search/></button></form>
 <div className="home-menu explore-menu">
 <button aria-expanded={panel==='explore'} onClick={()=>{play(false);setPanel(panel==='explore'?undefined:'explore')}}><Compass/>探索<ChevronDown/></button>
 {panel==='explore'&&<div className="home-panel" onClick={e=>{if((e.target as Element).closest('button,a'))setPanel(undefined)}}>
 <strong>探索历史</strong>
 <button onClick={()=>open(13)}>上古传说 · 三皇五帝</button>
 <button onClick={()=>{go(-2070,"dynasty:xia");setExpanded(true)}}>夏商周 · 从大禹开始</button>
 {import.meta.env.PROD&&<a href={import.meta.env.BASE_URL+'emperors.html'}>历代帝王名录</a>}
 <button onClick={()=>document.getElementById("readings")?.scrollIntoView()}>每日选读</button>
 <button onClick={()=>document.querySelector('.topic-reader')?.scrollIntoView({block:'center'})}>历史专题</button>
 <button onClick={()=>document.getElementById("lab")?.scrollIntoView()}>帝王数据实验室</button>
 <button onClick={()=>document.getElementById('challenge')?.scrollIntoView({block:'center'})}>历史挑战</button>
 <button onClick={surprise}><Shuffle/>随机穿越</button>
 <button onClick={()=>open(6)}>朝代谱系</button>
 <button onClick={()=>open(9)}>人物关系</button>
 <button onClick={()=>open(10)}>帝王对比</button>
 <button onClick={()=>open(4)}>历史疑案</button>
 <button onClick={()=>open(12)}>专题与收藏</button>
 <strong>长卷模式</strong>
 <button aria-pressed={world&&parallel} onClick={()=>{if(!world)seek(time,'',true);compareRuns(!(world&&parallel))}}>{world&&parallel?'收起并览':'政权并览'}</button>
 <button onClick={()=>{view(true);if(time<end)play(true)}}>纯享画卷</button>
 <button onClick={()=>chapter(712,true,films[0])}>历史剧场</button>
 <div className="site-links"><a href={import.meta.env.BASE_URL+"about.html"}>关于帝王纪</a><a className="project-link" href="https://github.com/liuyueyi/emperor-timeline" target="_blank" rel="noreferrer">项目地址</a></div>
 </div>}
 </div></header>
 <div className="chapter">
 <button className="mode" aria-pressed={world} onClick={switchMode}>{world?'返回唐朝专卷':'历代长卷 · 夏至清'}</button>
 <button className="world-trigger" onClick={()=>open(11)}>此时天下 · {dateText(year)}年</button>
 <button className="theatre" onClick={()=>chapter(712,true,films[0])}><Film/>历史剧场</button>
 <Sound guide={guide} startGuide={()=>{if(!playing){review(undefined);play(true)}}} kind={landscape(ruler?.scope??'')} mood={weather(ruler?.scope??'',year)||atmosphere} person={actor?.id}
  step={Math.floor(walkCycle*2)} walking={!reduced&&!!actor&&weight>.25&&(playing||moving)} playing={playing} cinema={cinema} modal={modal}/>
 </div>

 {replay&&<div className="replay-note">生平回看 · {replay.name}　{dateText(year)} 年
 <button onClick={()=>review(undefined)}>返回当年在位者 ›</button></div>}
 <ScrollScene artStyle={artStyle} subtitles={<>
   <Commentary guide={guide} playing={playing}/>
   {cinema&&caption&&<div className="film-caption" key={caption}>{caption}</div>}
  </>} allEvents={()=>open(7)} polity={activeDyn?.id??'gap'} progress={progress} measure={measure} walkCycle={walkCycle} dragging={moving} atmosphere={atmosphere} portrait={pixelMode||replay?actor:undefined} scope={ruler?.scope??activeDyn?.scope} world={world} dynasty={dynName} events={eventLabels} weight={weight} width={width} seek={seek} startDrag={startDrag} endDrag={endDrag} time={time} cycles={cycles} stage={stage} person={actor?.name}
  caption={replay?'生平 · '+replay.name:ruler?rulerName:year< -2070?'大禹治水 · 传说':year>=-841&&year< -827?'共和行政':year< -841?'在位者纪年待考':'暂无在位档案'} interval={replay?dateText(year)+' 年':ruler?ruler.rawDate+' 年':(year< -841?'约':'')+dateText(year)+' 年'}
  inspect={()=>cinema?play(false):actor?open(1,actor):open(7)} reduced={reduced} scenes={!cinema&&showEvents?scenes:[]} read={readRecord}/>
 {world&&year< -221&&!cinema&&<EarlyPeriods year={year} go={go}
  lineage={()=>open(6,year< -2070?d.polities.find(p=>p.id==='dynasty:xia'):activeDyn)}
  atlas={()=>open(3)}/>}
 {world&&year>=-812&&year< -221&&!cinema&&<StatesStrip rows={concurrent} year={year} active={activeDyn?.id} go={go} open={()=>ruler?open(9):open(6,activeDyn)}/>}
 <div className="tools" role="region" aria-label="时间轴播放控制">
 <button className="play" onClick={togglePlay}>{playing?<Pause/>:<Play/>}{playing?'暂停':'播放'}</button>
 <button title="切换播放速度" onClick={()=>speed(rate===4?.5:rate*2)}>{rate}×</button>
 <div className="year"><button title="上一事件" onClick={()=>go(years.filter(v=>v<year).at(-1)??calendar(start))}><SkipBack/></button><button onClick={()=>open(7)}>{year< -841?"约":""}{dateText(year)} 年<span> · 当年纪事</span></button><button title="下一事件" onClick={()=>go(years.find(v=>v>year)??end)}><SkipForward/></button></div>
 <button className="rail-toggle" aria-expanded={fullRail} onClick={()=>{if(fullRail)compareRuns(false);setExpanded(!fullRail)}}><Rows3/>{fullRail?'收起':'年表'}</button>
 <div className="home-menu">
 <button aria-label="播放设置" aria-expanded={panel==='settings'} onClick={()=>setPanel(panel==='settings'?undefined:'settings')}><SlidersHorizontal/><span>设置</span></button>
 {panel==='settings'&&<div className="home-panel">
 <strong>画卷设置</strong>
 <div className="art-choice" role="group" aria-label="背景画风">
 <span>背景画风</span>
 <button aria-pressed={artStyle==="painted"} onClick={()=>chooseArt("painted")}>精绘</button>
 <button aria-pressed={artStyle==="pixel"} onClick={()=>chooseArt("pixel")}>像素</button>
 </div>
 {artStyle==="pixel"&&activeDyn?.scope==="tang"&&<small className="art-note">唐朝沿用三幅分期原画</small>}
 <button aria-pressed={pixelMode} onClick={()=>setPixelMode(v=>!v)}>像素人物</button>
 <button aria-pressed={showEvents} onClick={()=>setShowEvents(v=>!v)}>事件提示</button>
 <button onClick={()=>{setExpanded(true);changeScale(-1)}} disabled={level>=scales.length-1}><Plus/>放大年表</button>
 <button onClick={()=>{setExpanded(true);changeScale(1)}} disabled={level===0}><Minus/>缩小年表</button>
 <form onSubmit={e=>{e.preventDefault();if(+jump){go(+jump);setPanel(undefined)}}}><CalendarDays/>跳转<input aria-label="跳转年份" type="number" min={earliestYear} max={1912} required title="公元前年份输入负数，无公元零年" value={jump} onChange={e=>{e.target.setCustomValidity(e.target.value==="0"?"无公元零年":"");edit(e.target.value)}}/><button aria-label="跳转"><ArrowRight/></button></form>
 </div>}
 </div>
 </div>
 {fullRail&&<>
 <DynastyRail time={time} scale={scales[level]} active={activeDyn?.id} rows={d.polities} runs={all} events={d.events}
  select={selectTick} pause={()=>play(false)} zoom={changeScale}/>
 {world&&parallel&&<Suspense fallback={<p role="status">正在展开…</p>}><Parallel year={year} rows={concurrent} runs={all} current={ruler} active={activeDyn?.id} go={(y,id)=>seek(tickOf(y),id,true)}/></Suspense>}
 {world&&!parallel&&concurrent.length>0&&<section className="concurrent" aria-label="同年政权">
 <button className="lookup" onClick={()=>open(6)}>按朝代查帝王 ›</button>
 <span>{year>=-207&&year<=-202?'楚汉争霸':year>=420&&year<589?'南北朝':concurrent.length>1?'同年政权':'当前朝代'}</span>
 <div ref={chipStrip}>{concurrent.filter(p=>p.scope!=="chuhan").map(p=>{
  const names=present.filter(r=>r.polityId===p.id).map(r=>r.name)
  return <button key={p.id} aria-pressed={p===activeDyn} onClick={()=>seek(time,p.id,true)}>{p.title} <small>{names.join(' / ')||'暂无年表'}</small></button>
 })}</div>
 <button className="lookup" onClick={()=>open(6,activeDyn)}>{dynName}谱系 ›</button>
 </section>}
 {!(world&&parallel)&&barRuns.length>0&&<Reigns runs={barRuns} current={ruler} go={go}/>}
 {(!world||ruler?.scope==="tang")&&<Eras eras={d.eras} year={year} runs={runs} go={go}/>}
 </>}
 {showEvents&&highlight&&<section className="year-story">
 <button className="story-text" onClick={()=>readRecord(highlight)}>
 <span>{dateText(year)} 年 · {'personId' in highlight?'生平纪事':'历史事件'}</span>
 <strong>{highlight.title}</strong>
 <small>{highlight.description}</small>
 <ChevronRight/>
 </button>
 <button className="story-share" onClick={()=>makeCard(highlight)}><Share2/>制作知识卡</button>
 </section>}
 {showEvents&&!highlight&&nextEvent&&nextYear&&<section className="year-story upcoming">
 <button className="story-text" onClick={()=>go(nextYear)}>
 <span>下一场历史事件 · {dateText(nextYear)} 年</span>
 <strong>{nextEvent.title}</strong>
 <small>沿时间轴前往这一年</small><ChevronRight/>
 </button>
 </section>}
 <section className="profile" onPointerDown={()=>play(false)}>
  {ruler?<><button className="portrait" title="查看人物档案" onClick={()=>open(1,ruler)}><PixelPortrait row={ruler}/></button>
 <div className="identity"><div className="badges"><button className="profile-share" aria-label="制作人物知识卡" onClick={()=>makeCard(ruler)}><Share2/>人物卡</button><span>{Boolean(ruler.raw.chronology)?dynName+' · 年表':supplemental?dynName+' · 补录':stage==='武周'&&ruler.name==='武曌'?'武周':dynName}</span>{current.length>1&&current.map(r=><button key={r.id} onClick={()=>go(year,r.id)}>{r.name}</button>)}</div>
 <h1><button onClick={()=>open(1,ruler)}>{rulerName}</button><small>{ruler.raw.attested?'在位起讫待考':ruler.approx?'推定纪年':ruler.raw.state?'诸侯年表':ruler.year===ruler.endYear?'年内交替':'在位 '+(tickOf(ruler.endYear)-tickOf(ruler.year))+' 年'}</small></h1>
 <p>{ruler.raw.attested?"见载":ruler.approx||ruler.raw.state?"年表":"在位"} {ruler.rawDate} 年　{stage}</p><Lifespan person={ruler}/>
 <p className="summary">{profile?'开元盛世的缔造者，晚年经历安史之乱。':String(ruler.raw.intro??ruler.description??'')}</p>
 <div className="facts">
 {preQin?<button onClick={()=>open(9)}><Crown/>人物关系<small>{dynName}世系</small></button>:<button onClick={()=>open(1,ruler)}><Crown/>年号<small>{(ruler.raw.eraName as string[]).join('·')}</small></button>}
 <button onClick={()=>{const event=d.events.find(a=>a.scope===ruler.scope&&a.title===major[0]||major[0]==='建周称帝'&&a.sourceId==='tang-event-wuwei')??life.find(a=>a.title===major[0]);if(event)readRecord(event);else open(1,ruler)}}><Star/>重大事件<small>{typeof major[0]==='string'?major[0]:'查看档案'}</small></button>
 <button onClick={()=>open(1,ruler)}><Zap/>{supplemental?'资料来源':'历史争议'}<small>{String((ruler.raw.controversies as any[])?.[0]?.question??'查看档案')}</small></button>
 </div></div>
 <div className="life"><h2>{periodEvents.length?'同期纪事':preQin&&!life.length?'在位年表':'生平大事'}</h2>
 {periodEvents.map(e=><button key={e.id} onClick={()=>readRecord(e)}><span>{dateText(e.year)}</span><strong>{e.title}</strong></button>)}
 {preQin&&!periodEvents.length&&!life.length&&barRuns.slice(Math.max(0,barRuns.indexOf(ruler)-1),barRuns.indexOf(ruler)+2).map(r=><button key={r.id} onClick={()=>go(r.year,r.id)}><span>{dateText(r.year)}</span><strong>{label(r)}</strong></button>)}
 {selected.map(b=>b&&<button key={b.id} className={year===b.year?'chosen':''} onClick={()=>{if(b.year!=null&&b.year>=earliestYear&&b.year<=1912)go(b.year!,ruler.id);readRecord(b)}}><span>{dateText(b.year)}</span><strong>{b.title}</strong></button>)}
 <button className="more" onClick={()=>open(1,ruler)}>{ruler.raw.chronology||ruler.raw.register&&!ruler.raw.life?'查看年表与出处':'查看更多生平'} <ArrowRight/></button></div>
 {preQin&&!ruler.description?<button className="evaluation" onClick={()=>open(6,activeDyn)}><h2>王位传承</h2><p>{barRuns.slice(Math.max(0,barRuns.indexOf(ruler)-1),barRuns.indexOf(ruler)+2).map(label).join(' → ')}</p><small>查看{dynName}年表 ›</small></button>:<button className="evaluation" onClick={()=>open(1,ruler)}><h2>{ruler.raw.chronology?"年表说明":ruler.description?"历史评价":"人物简传"}</h2><i>“</i><p>{profile?'开元年间国势强盛，晚年由盛转衰。':ruler.description??String(ruler.raw.intro)}</p><small>—— 人物档案概述</small></button>}
 </>:year< -221&&activeDyn?.raw.state?<div className="empty early-gap"><h2>{dynName} · 纪年空缺</h2><p>{dynName==='中山'?'中山曾为魏国占领，复国年代有异说。':'燕国在子之之乱和齐军入燕之后，王位恢复的确切时间有异说。'}</p><button onClick={()=>open(6,activeDyn)}>查阅年表 →</button></div>:year< -221?<div className="empty early-gap"><h2>{year< -2070?'大禹治水':year>=-840&&year<=-828?'共和行政':'王位纪年待考'}</h2>
 <p>{year< -2070?'传说禹疏导河川、治理洪水。':year>=-840&&year<=-828?'周厉王出奔后，周朝进入共和行政时期，至前828年结束。':'这一年的在位者难以确定。可按传世王表查阅以下君主，次序不代表确切年代。'}</p>
 <div className="lineage-list">{Array.isArray(activeDyn?.raw.lineage)?activeDyn.raw.lineage.map(id=>{
  const p=d.people.find(p=>p.id===id)
  return p&&<button key={id} onClick={()=>open(1,p)}><PixelPortrait row={p}/>{p.name}</button>
 }):null}
 <button onClick={()=>open(6,year< -2070?d.polities.find(p=>p.id==='dynasty:xia'):activeDyn)}>查阅世系 →</button></div></div>:<div className="empty"><h2>公元{dateText(year)}年</h2>{dynName} · 本年暂无在位记录。<button onClick={()=>open(6,activeDyn)}>查看年表 →</button></div>}
 </section>
 <Readings pause={()=>play(false)} invite={invite} biographies={d.biographies} roster={d.roster} events={d.events} read={row=>open("personId" in row?8:"name" in row?1:2,row)} share={makeCard} jump={(y,id)=>{go(y,id);window.scrollTo(0,0)}}/>
 <section className="next-reads" aria-label="继续探索">
 <h2>继续探索</h2>
 <button onClick={()=>open(11)}>此时天下<small>{dateText(year)} 年的人物与政权</small></button>
 <button onClick={()=>open(12)}>专题与收藏<small>回顾收藏与帝王之最</small></button>
 <button onClick={surprise}>随机穿越<small>前往另一个有纪事的年份</small></button>
 </section>
 {modal&&<div className="shade" onClick={()=>open(0)}><aside className="archive" ref={drawer} aria-label={tabs[tab]} role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
 <div className="heading">{item?<button onClick={()=>show(tab===6&&person?d.polities.find(p=>p.id===person.polityId):undefined)}>‹　{tabs[tab]}</button>:<strong>{tabs[tab]}</strong>}<button aria-label="关闭" onClick={()=>open(0)}><X/></button></div>
 {!item&&[3,9,10].includes(tab)?<Suspense fallback={<p role="status">正在展开…</p>}><Explore tab={tab} year={mapDate??year} current={ruler} data={d} read={readRecord} go={(y,id)=>{
  if(cinema&&story&&!id&&y>=film.chapters[0][0]&&tickOf(y)<=finish)chapter(y)
  else go(y,id)
  open(0)
 }}/></Suspense> :item?<article key={item.id}><RecordHeader row={item}/>
 <div className="record-actions">
 <button onClick={()=>makeCard(item)}><Share2/>制作知识卡</button>
 <button className="save-record" aria-pressed={shelf.saved.includes(item.id)} onClick={()=>shelf.toggle(item.id)}><Bookmark/>{shelf.saved.includes(item.id)?'已收藏':'收藏'}</button>
 {item.year&&item.year>=earliestYear&&item.year<=1912&&<button title="定位到该年份" onClick={()=>{go(item.year!,"personId" in item?String(item.personId):item.id);open(0)}}><MapPin/>{dateText(item.year)} 年</button>}
 </div>

 {person&&typeof person.raw.samePerson==='string'&&<button className="entry" onClick={()=>open(1,d.roster.find(r=>r.id===person.raw.samePerson))}>{person.scope==='zhou'?'秦始皇 · 统一后':'秦王政 · 统一前'} ↗</button>}
 {person&&<div className="chapter-links">{[['生平纪事',timeline.length],['相关人物',Array.isArray(details?.people)&&details.people.length],['关联事件与疑案',linked.length],['史料出处',1]].map(([t,n])=>n?<button key={String(t)} onClick={()=>Array.from(drawer.current?.querySelectorAll('h3')??[]).find(h=>h.textContent===t)?.scrollIntoView({block:'start'})}>{t}</button>:null)}</div>}
 {d.polities.includes(item)&&<>{Array.isArray(item.raw.lineage)&&<>
 <h3>传世王表</h3><p>据《史记》本纪次序，王名采用常见写法。部分记载有异说，年代待考者只列世系。</p>
 <div className="lineage-list">{item.raw.lineage.map(id=>{
  const member=[...d.roster,...d.people].find(p=>p.id===id)
  return member&&<button key={id} onClick={()=>show(member)}>{member.name}{!member.year&&<small> 待考</small>}</button>
 })}</div></>}
 <h3>在位人物</h3>{membersOf(item,all).map(r=><button className="entry" key={r.id+r.year} onClick={()=>show(d.roster.find(e=>e.id===r.id)??r)}>{r.rawDate}　{r.restored?'复位 · ':''}{r.title} {r.name}</button>)}</>}
 {'personId' in item&&d.roster.filter(e=>e.id===item.personId).map(e=><button className="entry" key={e.id} onClick={()=>open(1,e)}>{label(e)} · {e.name} <ChevronRight/></button>)}
 {"biographyIds" in item&&<Lifespan person={item as Emperor} details/>}

 {person&&!person.raw.attested&&<LifePath spans={spans} records={timeline} year={year} jump={y=>{
  const onThrone=spans.some(r=>r.year<=y&&y<=r.endYear)
  go(y,onThrone?person.id:'')
  if(!onThrone)review(person)
  open(0)
 }}/>}
 {details?.readingId!=null&&<button className="entry" onClick={()=>open(1,d.people.find(p=>p.id===details.readingId))}>阅读关联人物志 ›</button>}
 {person&&!details?.chronology&&<h3>人物小传</h3>}
 {profilePerson?<PersonReading item={profilePerson} data={d} read={readRecord}/>:<>
 {(details?.intro||item.description)?<p className="lead">{String(details?.intro??item.description)}</p>:null}
 {item.description&&details?.intro!=null&&!person&&<p>{item.description}</p>}</>}
 {details?.originalProfile!=null&&<details><summary>政权年表原载小传</summary>{String(details.originalProfile)}</details>}
 {person&&<>
 {Array.isArray(details?.majorEvents)&&details.majorEvents.length>0&&<><h3>主要事迹</h3><p>{details.majorEvents.join(' · ')}</p></>}
 {person.raw.life!=null&&person.raw.life!==person.raw.intro&&person.name!=='嬴政'&&<p>{String(person.raw.life)}</p>}
 {person.raw.lineageContext!=null&&Boolean(person.raw.lineageContext)&&<section><h3>宗亲与年表</h3><p>{String(person.raw.lineageContext)}</p></section>}
 {person.raw.kinNote!=null&&<p className="kin-note">{String(person.raw.kinNote)}</p>}
 {person.raw.state!=null&&<small>工笔风格想象像 · AI 绘制，非传世真容</small>}
 {person.raw.attested!=null&&<p>据《左传》{String(person.raw.attested)}。本条仅标出史料见载年，在位起讫待考。</p>}
 <h3>{person.raw.attested?'史料纪年':'在位与纪年'}</h3>
 {spans.map(r=><button key={r.year} className="entry" onClick={()=>{go(r.year,r.id);open(0)}}>{r.raw.attested?'见载':r.restored?'复位':'在位'}　{r.rawDate} 年 →</button>)}
 {person.scope==="tang"?<><p>同期年号　{d.eras.filter(e=>spans.some(r=>r.year<=e.endYear&&r.endYear>=e.year)).map(e=>e.name).join('、')}（含交替年）</p>
 <a target="_blank" rel="noreferrer" href={d.eraSources[0].url}>{d.eraSources[0].title}</a></>:["xia","shang","zhou"].includes(person.scope)?<p>先秦以君主在位次序纪年。</p>:<p>年号　{(person.raw.eraName as string[]).join("、")||"未列"}</p>}
 {timeline.length>0&&<h3>生平纪事</h3>}
 {timeline.map(b=><details key={b.id}><summary><time>{b.rawDate}</time> {b.title}</summary><p>{b.description}</p>{links.has(b.id)&&<button className="entry" onClick={()=>readRecord(b)}>查看历史事件 · {links.get(b.id)?.title} →</button>}{b.year!>=earliestYear&&b.year!<=1912&&<button onClick={()=>{go(b.year!,b.personId);open(0)}}>前往该年 →</button>}</details>)}
 {Array.isArray(details?.eventDetails)&&details.eventDetails.length>0&&<><h3>重大事件</h3>{details.eventDetails.map((event,i)=><details key={i}><summary>{event.name}</summary><p>{String(event.summary??'')}</p><p>{String(event.impact??'')}</p><small>{event.sources?.join('、')}</small></details>)}</>}
 {linked.length>0&&<h3>关联事件与疑案</h3>}
 {linked.map(e=><button key={e.id} className="entry" onClick={()=>open(d.cases.includes(e)?4:2,e)}>{dateText(e.year)}　{e.title}</button>)}
 {contemporary.length>0&&<h3>同期发生（按年份）</h3>}
 {contemporary.map(e=><button key={e.id} className="entry" onClick={()=>open(2,e)}>{dateText(e.year)}　{e.title}</button>)}
 </>}
 {(person||profilePerson)&&<Connections p={(person??profilePerson)!} data={d} read={readRecord}/>}
 {person&&item.description&&!details?.chronology&&<><h3>历史评价</h3><p>{item.description}</p></>}
 {details?.reading!=null&&<section><h3>史事导读</h3><p>{String(details.reading)}</p></section>}
 {details?.impact!=null&&<section><h3>历史影响</h3><p>{String(details.impact)}</p></section>}
 {Array.isArray(details?.funFacts)&&details.funFacts.some(f=>f.fact)&&<h3>史事拾遗</h3>}
 {Array.isArray(details?.funFacts)&&details.funFacts.map((f,i)=>f.fact&&<details key={i}><summary>史事拾遗 · {i+1}</summary>{f.fact}</details>)}
 {Array.isArray(details?.controversies)&&details.controversies.length>0&&<h3>历史争议</h3>}
 {Array.isArray(details?.controversies)&&details.controversies.map(c=><section className="debate" key={c.question}><strong>{c.question}</strong><p>{c.context}</p>{c.viewpoints?.map((v:string)=><p className="viewpoint" key={v}>{v}</p>)}</section>)}
 {details?.narrative!=null&&<><h3>事件始末</h3><p>{String(details.narrative)}</p></>}
 {Array.isArray(details?.participants)&&details.participants.length>0&&<><h3>相关人物</h3><div className="participants">{details.participants.map((n,i)=>{
 const target=matchPerson([...d.roster,...d.people],item.scope,String(n))
 return target?<button className="read" key={i} onClick={()=>readRecord(target)}>{n} ›</button>:<span key={i}>{String(n)}</span>})}</div></>}
 {Array.isArray(details?.people)&&details.people.length>0&&<><h3>相关人物</h3>{details.people.map((p,i)=>{
 const match=matchPerson([...d.roster,...d.people],item.scope,p.name)
 return <details key={i}><summary><b>{p.name}</b>　<small>{p.role??p.relation}</small></summary>{p.note&&<p>{p.note}</p>}{match&&<button onClick={()=>readRecord(match)}>查看人物 →</button>}</details>})}</>}
 {Array.isArray(details?.openQuestions)&&details.openQuestions.length>0&&<><h3>待考问题</h3>{details.openQuestions.map((q,i)=><details key={i} open={i===0}><summary>{q.question??String(q)}</summary><p>{q.context}</p>{q.viewpoints?.map((v:string,k:number)=><p className="viewpoint" key={k}>{v}</p>)}</details>)}</>}
 {Array.isArray(details?.points)&&details.points.length>0&&<><h3>路线示意</h3><ol>{details.points.map((p,i)=><li key={i}>{p.name}</li>)}</ol></>}
 {'latitude' in item&&<p><MapPin size={15}/> {(item as Place).historicalName} · {(item as Place).modernName}　{(item as Place).latitude}°, {(item as Place).longitude}°</p>}
 {item.year!=null&&(related.length>0||'coordinates' in item||'latitude' in item||('routeIds' in item&&Array.isArray(item.routeIds)&&item.routeIds.length>0))&&<button className="entry" onClick={()=>{setMapDate(item.year);open(3)}}><Map/>查看 {dateText(item.year)} 年舆图与路线 →</button>}
 {related.map(m=><button className="entry" key={m.id} onClick={()=>open(3,m)}>舆图 · {m.historicalName}　{String(m.raw.source??'')}</button>)}
 {d.biographies.filter(b=>links.get(b.id)===item).map(b=><details key={b.id}><summary>{d.roster.find(e=>e.id===b.personId)?.name} · {b.title}</summary><p>{b.description}</p><small>{b.origin}</small><button className="entry" onClick={()=>open(1,d.roster.find(e=>e.id===b.personId))}>查看人物档案 <ChevronRight/></button></details>)}
 {nearby&&<div className="event-reading"><h3>前后纪事</h3>
 {nearby.same.map(e=><button key={e.id} onClick={()=>readRecord(e)}>同年 · {e.title} <ChevronRight size={14}/></button>)}
 <div>{([nearby.prev,nearby.next] as const).map((e,i)=>e?<button key={e.id} onClick={()=>readRecord(e)}><small>{i?'后续事件 →':'← 此前事件'}</small>{dateText(e.year)} · {e.title}</button>:<span key={i}/>)}</div>
 </div>}
 <h3>史料出处</h3>
 {details?.introNote!=null&&<p>{String(details.introNote)}</p>}
 {Array.isArray(details?.references)?<footer>本地补录来源{details.references.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></p>)}{item.origin}<br/>{String(details.profileOrigin??"")}</footer>:<footer>出处　{String(details?.source??details?.sources??(item.sourceIds.join('、')||'未列独立引文'))}<br/>上游记录　{item.origin}<br/>{String(details?.profileOrigin??'')}</footer>}</article>:<>
 {tab===6&&<input className="filter" placeholder="搜索朝代、人物或年份，如前205年" value={query} onChange={e=>search(e.target.value)}/>}
 {tab===6&&<PolityIndex rows={d.polities} runs={all} year={year} query={query} search={search} show={show} jump={(y,id)=>{go(y,id);open(0)}}/>}
 {tab===11&&<World data={d} year={year} query={query} search={search} read={readRecord}/>}
 {tab===12&&<Discover roster={d.roster} events={d.events} cases={d.cases} year={year} read={readRecord} jump={(y,id)=>{go(y,id);open(0)}}/>}
 {tab===12&&<Shelf shelf={shelf} rows={[...d.events,...d.roster,...d.people,...d.biographies,...d.cases,...d.routes,...d.markers,...d.polities]} read={readRecord}/>}
 {tab===13&&<Legends start={()=>{go(-2080);open(0)}}/>}
 {tab!==13&&tab!==12&&tab!==11&&tab!==6&&<ArchiveIndex rows={list} dynasties={d.dynasties} query={query} search={search} kind={kind} filter={filterKind} read={readRecord}/>}</>}
 </aside></div>}
 </main>
}
declare global {
 interface Window {timelineData?:Promise<Data>;showBootError?:()=>void}
}
if(typeof document!=='undefined'){
 const timeline=window.timelineData??fetch(import.meta.env.BASE_URL+'scroll.json').then(r=>r.json())
 delete window.timelineData
 timeline.then((data:Data)=>{
 data.events=[...data.events,...datedEvents]
 const id=new URLSearchParams(location.search).get('record')
 const collections:[number,Entity[]][]=[[1,data.roster],[1,data.people],[2,data.events],[4,data.cases],[8,data.biographies],[6,data.polities],[3,data.routes],[3,data.markers],[6,data.dynasties]]
 if(id?.startsWith('event:reign-')||id?.startsWith('event:day-'))collections.push([2,calendarEvents(data.roster)])
 const match=id?collections.find(([,rows])=>rows.some(row=>row.id===id)):undefined
 const year=Number(new URLSearchParams(location.search).get('year'))
 const linked=Number.isInteger(year)&&year!==0&&year>=earliestYear&&year<=1912
 const record=match?.[1].find(row=>row.id===id)
 const shared=record&&new URLSearchParams(location.search).get('card')==='1'
 createRoot(document.getElementById('root')!).render(
  shared?<SharedReading row={record}/>:<App data={data} initialTab={match?.[0]} initialRecord={record} wide={!linked||year<618||year>907||new URLSearchParams(location.search).get('view')!=='tang'} initialYear={linked?year:undefined} autoPlay={false}/>
 )
})

.catch(error=>{
 console.error(error)
 window.showBootError?.()
})
}
if(import.meta.env?.PROD && 'serviceWorker' in navigator)
 window.addEventListener('load',()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(console.warn))
