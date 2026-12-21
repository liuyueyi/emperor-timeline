import {useLayoutEffect,useRef,useState} from 'react'
import {AudioLines,SkipForward} from 'lucide-react'
import type {Entity,Emperor} from './history.ts'
import type {Film} from './films.ts'
import {VoiceSource} from './VoiceSource.tsx'
import {personalAudio,type Profile} from './customSpeech.ts'
import {validVoice,track,type Voice} from './voices.ts'
import catalog from './voiceLines.json' with {type:'json'}

const lines:Record<string,{text:string,file:string,speaker?:string}>=catalog
type Cue={id:string,heading:string}
type Session={key:string,queue:Cue[],index:number,ruler?:string,year:number,loaded:boolean}
type Props={ruler?:Emperor,events:Entity[],year:number,film?:Film,playing:boolean}
export function useGuide({ruler,events,year,film,playing}:Props){
 const [voice,choose]=useState<Voice>(()=>{
  try{const value=localStorage.getItem('mimo-voice')??'';if(validVoice(value))return value}catch{}
  return 'soda'
 })
 const [profile,setProfile]=useState<Profile|null>(null)
 const blob=useRef('')
 function release(){
  if(blob.current)URL.revokeObjectURL(blob.current)
  blob.current=''
 }
 function configure(p:Profile|null){
  if(p===profile)return
  report('')
  setProfile(p)
  if(session.current)session.current.loaded=false
 }
 useLayoutEffect(()=>release,[])
 const [loading,wait]=useState(false)
 function changeVoice(value:string){
  if(!validVoice(value))return
  choose(value)
  if(session.current)session.current.loaded=false
  try{localStorage.setItem('mimo-voice',value)}catch{}
 }
 const [enabled,setEnabled]=useState(false)
 const optedOut=useRef(false)
 function manual(value:boolean){optedOut.current=!value;setEnabled(value)}
 function autoStart(){if(!optedOut.current)setEnabled(true)}
 const [rate,speed]=useState(1)
 const [volume,level]=useState(85)
 const [line,display]=useState<Cue>()
 const [error,report]=useState('')
 const settings=useRef({rate,volume})
 const audio=useRef<HTMLAudioElement|null>(null)
 const session=useRef<Session|null>(null)
 const busy=useRef(false)
 const advance=useRef(()=>{})
 const id=ruler?.id
 const key=film?film.title+year:year+'|'+id
 useLayoutEffect(()=>{
  settings.current={rate,volume}
  if(audio.current){audio.current.playbackRate=rate;audio.current.volume=volume/100}
 },[rate,volume])
 useLayoutEffect(()=>{
  if(enabled)report('')
  if(!enabled||!playing){
   busy.current=false
   wait(false)
   if(!enabled||session.current?.key!==key){
    display(undefined);session.current=null
   }
   return
  }
  const player=audio.current??=new Audio()
  if(session.current?.key!==key){
   const last=session.current
   const queue:Cue[]=[]
   if(film){
    const scene=film.chapters.find(c=>c[0]===year)
    if(scene)queue.push({id:film.title+year,heading:scene[1]})
   }else{
    if(ruler&&last?.ruler!==id)queue.push({id:ruler.id,heading:'帝王生平'})
    if(last?.year!==year){
     const seen:string[]=[]
     for(const event of events){
      const title=event.title??''
      if(!title||seen.some(s=>s.includes(title)||title.includes(s)))continue
      seen.push(title)
      queue.push({id:event.id,heading:'历史事件'})
     }
    }
   }
   session.current={key,queue:queue.filter(q=>lines[q.id]),index:0,ruler:id,year,loaded:false}
  }
  const current=session.current
  let request:AbortController|undefined
  let disposed=false,attempt=0,timer=0
  function next(){
   if(disposed)return
   request?.abort()
   player.pause()
   current.index++
   current.loaded=false
   speak()
  }
  function speak(){
   clearTimeout(timer)
   const n=++attempt
   const cue=current.queue[current.index]
   busy.current=!!cue
   display(cue)
   wait(!!cue)
   if(!cue){player.onerror=null;player.onended=null;return}
   const failed=()=>{
    if(disposed||attempt!==n)return
    if(profile){
     report('个人讲解已停止，请检查地址、密钥和跨域设置后重新开启。')
     setEnabled(false)
     return
    }
    report('该音色暂不可用，请切换至苏打或检查本地服务。')
    next()
   }
   player.onended=next
   player.onerror=failed
   timer=window.setTimeout(failed,65000)
   async function play(){
    if(!current.loaded){
     release()
     const line=lines[cue.id]
     if(profile){
      request=new AbortController()
      const data=await personalAudio(profile,line,request.signal)
      if(disposed||attempt!==n)return
      blob.current=URL.createObjectURL(data)
      player.src=blob.current
     }else player.src=import.meta.env.BASE_URL+(line.speaker==='huihui'?'huihui/'+line.file+'.mp3':track(voice,line.file))
     current.loaded=true
    }
    player.volume=settings.current.volume/100
    player.playbackRate=settings.current.rate
    await player.play()
   }
   play().then(()=>{
    if(disposed||attempt!==n)return
    wait(false)
    report('')
    clearTimeout(timer)
    timer=window.setTimeout(failed,90000)
   },failed)
  }
  advance.current=next
  speak()
  return ()=>{
   disposed=true
   request?.abort()
   busy.current=false
   clearTimeout(timer)
   player.onended=null;player.onerror=null
   player.pause()
  }
 },[enabled,playing,key,voice,profile])
 return {audio,profile,configure,voice,changeVoice,loading,enabled,setEnabled:manual,autoStart,clearError:()=>report(''),rate,speed,volume,level,busy,line,error,
  text:line?lines[line.id].text:'',skip:()=>advance.current()}
}
export type Guide=ReturnType<typeof useGuide>
export function GuideButton({guide:g,start}:{guide:Guide,start:()=>void}){
 return <button className="guide-toggle" aria-label={g.enabled?'关闭讲解':'开启讲解'} aria-pressed={g.enabled}
  title={g.enabled?'关闭讲解':'开启讲解并播放'} onClick={()=>{
   g.setEnabled(!g.enabled)
   if(!g.enabled)start()
  }}><AudioLines/>讲解</button>
}
export function GuideSettings({guide:g}:{guide:Guide}){
 return <div className="guide-settings">
  <strong>中文讲解</strong>
  <select aria-label="讲解语速" value={g.rate} onChange={e=>g.speed(Number(e.target.value))}>
   {[.8,1,1.2,1.5,1.8].map(v=><option key={v} value={v}>语速 {v}×</option>)}
  </select>
  <VoiceSource guide={g}/>
  <label>讲解音量<input type="range" min="0" max="100" aria-label="讲解音量" value={g.volume} onChange={e=>g.level(Number(e.target.value))}/><output>{g.volume}%</output></label>

 </div>
}

function Subtitles({guide:g}:{guide:Guide}){
 const [index,setIndex]=useState(0)
 const chunks:string[]=[]
 for(const part of g.text.match(/[^，。！？；、：]{1,16}[，。！？；、：]*/gu)??[]){
  if(chunks.length&&chunks.at(-1)!.length+part.length<=20)chunks[chunks.length-1]+=part
  else chunks.push(part)
 }
 useLayoutEffect(()=>{
  const player=g.audio.current
  if(!player)return
  function update(){
   if(!player||!Number.isFinite(player.duration)||!player.duration)return
   let offset=player.currentTime/player.duration*g.text.length
   const i=chunks.findIndex(chunk=>(offset-=chunk.length)<0)
   setIndex(i<0?chunks.length-1:i)
  }
  update()
  player.addEventListener('timeupdate',update)
  return ()=>player.removeEventListener('timeupdate',update)
 },[g.text,g.audio])
 return <span key={index}>{chunks[index]??g.text}</span>
}
export function Commentary({guide:g,playing}:{guide:Guide,playing:boolean}){
 if(!g.enabled&&g.error)return <div className="spoken" role="alert">{g.error}<button onClick={g.clearError}>知道了</button></div>
 if(!g.enabled||(!g.line&&!g.error))return null
 return <div className="spoken" aria-live="polite">
  <b>{g.loading?'正在准备旁白…':g.line?.heading??'讲解'}{!g.profile&&g.line&&lines[g.line.id].speaker==='huihui'?' · 慧慧':''}</b>{g.text?<Subtitles key={g.line?.id} guide={g}/>:<span>{g.error||g.text}</span>}
  {playing&&g.line&&<button aria-label="跳过本段讲解" title="跳过本段讲解" onClick={g.skip}><SkipForward/></button>}
 </div>
}

