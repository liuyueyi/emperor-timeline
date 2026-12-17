import {useEffect,useRef,useState} from 'react'
import {GuideButton,GuideSettings,type Guide} from './Narrator.tsx'
import {Volume2,VolumeX,SlidersHorizontal} from 'lucide-react'
import {defaults,colors,soundscape,type Levels} from './score.ts'
import {soundtrack} from './soundtrack.ts'
import './sound.css'

const key='emperor-sound-v1'
const labels={music:'背景音乐',nature:'环境声',action:'脚步与交接'}
const channels=Object.keys(labels) as (keyof Levels)[]
function saved(){
 const levels={...defaults}
 try{
  const record=JSON.parse(localStorage.getItem(key)??'null')
  for(const c of channels)if(Number.isFinite(record?.[c]))levels[c]=Math.max(0,Math.min(100,record[c]))
  return {levels,enabled:record?.enabled===true}
 }catch{return {levels,enabled:false}}
}
type Props={guide:Guide,startGuide:()=>void,kind:string,mood:string,person?:string,step:number,walking:boolean,playing:boolean,cinema:boolean,modal:boolean}
export function Sound({guide,startGuide,kind,mood,person,step,walking,playing,cinema,modal}:Props){
 const [preferences]=useState(saved)
 const [levels,setLevels]=useState(preferences.levels)
 const [on,enable]=useState(false),[pending,setPending]=useState(preferences.enabled)
 const [opened,open]=useState(false),[failed,fail]=useState(false)
 const engine=useRef<ReturnType<typeof soundtrack>|null>(null)
 const root=useRef<HTMLDivElement>(null)
 const color=soundscape(kind,mood)
 const [hidden,hide]=useState(document.hidden)
 const audible=on&&!modal&&!hidden&&(!cinema||playing)
 const context=useRef<AudioContext|null>(null)
 async function start(){
  setPending(false)
  try{
   const ctx=context.current??=new AudioContext()
   engine.current??=soundtrack(ctx)
   await ctx.resume()
   if(context.current===ctx){enable(true);fail(false)}
  }catch{fail(true);open(true)}
 }
 useEffect(()=>{
  if(!pending)return
  const unlock=(event:Event)=>{
   if(root.current?.contains(event.target as Node))return
   void start()
  }
  window.addEventListener('click',unlock)
  window.addEventListener('keydown',unlock)
  return ()=>{window.removeEventListener('click',unlock);window.removeEventListener('keydown',unlock)}
 },[pending])
 useEffect(()=>{
  function visibility(){hide(document.hidden)}
  function outside(e:PointerEvent){if(!root.current?.contains(e.target as Node))open(false)}
  document.addEventListener('visibilitychange',visibility)
  document.addEventListener('pointerdown',outside)
  return ()=>{
   document.removeEventListener('visibilitychange',visibility)
   document.removeEventListener('pointerdown',outside)
   engine.current?.dispose()
   engine.current=null;context.current=null
  }
 },[])
 useEffect(()=>{
  if(!pending)try{localStorage.setItem(key,JSON.stringify({...levels,enabled:on}))}catch{}
  engine.current?.levels(guide.line&&playing&&guide.volume>0?
   {music:levels.music*.23,nature:levels.nature*.25,action:levels.action*.36}:levels)
 },[levels,on,pending,guide.line,playing,guide.volume>0])
 useEffect(()=>engine.current?.scene(kind,color),[kind,color,on])
 useEffect(()=>{
  engine.current?.listen(audible)
  if(on||!engine.current)return
  const timeout=setTimeout(()=>{
   engine.current?.dispose()
   engine.current=null
   context.current=null
  },220)
  return ()=>clearTimeout(timeout)
 },[audible,on])
 useEffect(()=>{if(walking)engine.current?.foot()},[step,walking])
 const previous=useRef(person)
 useEffect(()=>{
  if(previous.current&&person&&person!==previous.current&&playing)engine.current?.change()
  previous.current=person
 },[person,playing])
 return <div className="sound" ref={root} data-scene={color} onKeyDown={e=>{
  if(e.key==='Escape'&&opened){open(false);e.stopPropagation()}
 }}>
  <GuideButton guide={guide} start={startGuide}/>
  <button aria-pressed={on} aria-label={on?'静音':'开启声音'} title={on?'静音':'开启声音'}
   onClick={()=>on?enable(false):void start()}>{on?<Volume2/>:<VolumeX/>}</button>
  <button aria-label="声音设置" aria-expanded={opened} onClick={()=>open(!opened)}><SlidersHorizontal/></button>
  {opened&&<div className="mixer">
   <strong>{colors[color]}</strong>
   <small>{failed?'声音启动失败，请重试':!on?'背景声已关':cinema&&!playing?'剧场已暂停':'正在聆听'}</small>
   {channels.map(c=><label key={c}>{labels[c]}
    <input type="range" aria-label={labels[c]} min={0} max={100} value={levels[c]} onChange={e=>setLevels({...levels,[c]:Number(e.target.value)})}/>
    <output>{levels[c]}%</output>
   </label>)}
   <GuideSettings guide={guide}/>
   <button onClick={()=>{setLevels(defaults);guide.speed(1);guide.level(85)}}>恢复默认音量</button>
   <button onClick={()=>open(false)}>完成</button>
  </div>}
 </div>
}
