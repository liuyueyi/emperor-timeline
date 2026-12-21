import {artPosition,artworkPath,type ArtStyle} from './artwork.ts'
import {Epoch,Fleet,Travelers,landscape,weather,backdropFor} from './Epoch.tsx'
import {Procession} from './PixelWalker.tsx'
import type {ReactNode} from 'react'
import {calendar} from './centuries.ts'
import {dateText} from './centuries.ts'
import {YearRuler,useScrollGesture} from './YearRuler.tsx'
import {memo,useId,useState,useRef,useLayoutEffect} from 'react'
import {painted} from './xuanzongFrames.ts'
import {PaintedWalker} from './Xuanzong.tsx'
import type {Entity,Place} from './history.ts'
import {moments} from './motion.ts'
import {Walker} from './Walker.tsx'
import {ArrowRight,MapPin} from 'lucide-react'
import './scene.css'

type Props={artStyle:ArtStyle,subtitles:ReactNode,measure:(steps:number)=>void,walkCycle:number,polity:string,progress:number,dragging:boolean,atmosphere:string,portrait?:import('./history.ts').Emperor,scope?:string,world:boolean,dynasty:string,events:Map<number,string>,width:number,seek:(year:number)=>void,startDrag:()=>void,endDrag:()=>void,time:number,cycles:number,stage:string,person?:string,caption:string,interval:string,
  scenes:{row:Entity,place?:Place}[],allEvents:()=>void,inspect:()=>void,read:(row:Entity)=>void,reduced:boolean,weight:number}

// The nameplate and feet share the year pointer, including narrow screens.
const anchor=(p:number)=>'calc(var(--first-step) + (100% - var(--first-step) - var(--last-step)) * '+p+')'

export function ScrollScene(props:Props){
 const {time,world,events,width,reduced,seek,startDrag,endDrag,stage,scope,progress,polity}=props
 const position=anchor(progress)
 // Capture on the persistent section so changing the keyed artwork never
 // interrupts a pointer drag across the end of a dynasty.
 const {gesture}=useScrollGesture({time,width,seek,startDrag,endDrag})
 const runway=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const observer=new ResizeObserver(([{contentRect:r}])=>{
   if(r.height)props.measure(r.width/(r.height*.23652174))
  })
  observer.observe(runway.current!)
  return ()=>observer.disconnect()
 },[props.measure])
 const last=useRef(props)
 const [transition,keep]=useState<{previous:Props,kind:'pass'|'jump'|'drag',reverse:boolean}>()
 const previous=transition?.previous
 useLayoutEffect(()=>{
  const before=last.current
  last.current=props
  if(reduced){if(previous)keep(undefined);return}
  if(before.polity!==polity){
   const kind=props.dragging?'drag':Math.abs(before.time-time)<6&&Math.abs(before.progress-progress)>.55?'pass':'jump'
   keep({previous:before,kind,reverse:before.time>time})
  }
 })
 useLayoutEffect(()=>{
  if(!transition)return
  const timer=setTimeout(()=>keep(undefined),{pass:1250,drag:320,jump:550}[transition.kind])
  return ()=>clearTimeout(timer)
 },[transition])
 const kind=landscape(scope??''),mood=weather(scope??'',calendar(time))||props.atmosphere
 const first=props.scenes[0]?.row
 const tone=first&&(moments[first.sourceId!]??'gold')
 return <section className="scene" data-kind={kind} data-stage={stage} data-world={world} data-mood={mood} data-tone={tone}
  data-progress={progress.toFixed(4)} data-turn={transition?.kind} data-reverse={transition?.reverse||undefined}
  {...gesture} onPointerDown={e=>{if((e.target as Element).closest('.scroll-paper'))gesture.onPointerDown(e)}}>
  <div className="runway" ref={runway} aria-hidden="true"/>
 <div className="paper-window">
 <svg className="paper-shadow" aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none"><path d="M0 1 C.16 .922 .33 .922 .5 .922 S.84 .922 1 1" fill="none" stroke="#53240f" strokeWidth="9" vectorEffect="non-scaling-stroke"/></svg>
  <Plate key={polity} {...props}/>
  {previous&&<Farewell key={'old-'+previous.polity} old={previous}/>}
 </div>
 <Spindle phase={reduced?0:time}/><Spindle phase={reduced?0:time} right/>
 <div className="subtitle-track">{props.subtitles}</div>
 <YearRuler world={world} events={events} time={time} position={position} width={width} reduced={reduced} seek={seek} startDrag={startDrag} endDrag={endDrag}/>
 </section>
}

function Farewell({old}:{old:Props}){
 const [elapsed,advance]=useState(0)
 useLayoutEffect(()=>{
  const start=performance.now()
  let id=0
  function animate(now:number){
   advance(Math.max(0,(now-start)/1000))
   if(now-start<1100)id=requestAnimationFrame(animate)
  }
  id=requestAnimationFrame(animate)
  return ()=>cancelAnimationFrame(id)
 },[])
 return <Plate {...old} retired walkCycle={old.walkCycle+elapsed*.83} cycles={old.cycles+elapsed*.83} weight={Math.min(1,old.weight+elapsed*5)}/>
}

function Plate({artStyle,polity,progress,walkCycle,retired=false,atmosphere,portrait,scope,world,dynasty,time,cycles,stage,person,caption,interval,scenes,allEvents,inspect,read,reduced,weight}:Props&{retired?:boolean}){
 const paperId=useId()
 const kind=landscape(scope??''),mood=weather(scope??'',calendar(time))||atmosphere
 const backdrop=backdropFor(scope,calendar(time),polity)
 const desired=artworkPath(backdrop,artStyle)
 const pixel=artworkPath(backdrop,'pixel')
 const family=artworkPath(backdropFor(kind,calendar(time)),'pixel')
 const [visible,reveal]=useState(desired)
 const [failed,fail]=useState<string>()
 const target=failed===desired?pixel:desired
 useLayoutEffect(()=>{fail(undefined)},[desired])
 const layers=visible===target?[visible]:[visible,target]
 const illustrated=visible.startsWith('painted/')
 const travel=reduced?0:(time-755)*.82*23.652174
 const moment=scenes[0]?.row
 const tone=moment&&(moments[moment.sourceId!]??"gold")
 const position=anchor(progress)
 const stride=reduced?0:walkCycle
 const air=reduced?0:(time-618)
 return <div className={retired?'scene-layer outgoing':'scene-layer incoming'} inert={retired} aria-hidden={retired||undefined} data-kind={kind} data-mood={mood} data-tone={tone} data-illustrated={illustrated}>

 <div className="scroll-paper" style={{clipPath:'url(#'+paperId+')'}}>
 <div className="art">
 <Ribbon layer="mountain" distance={travel*.15}>
 {layers.map(bg=>
 <img key={bg} className="mountains" src={import.meta.env.BASE_URL+bg} alt="" draggable={false} decoding="async"
 onError={e=>{
  if(bg!==target)return
  if(bg!==pixel){
   fail(bg)
   if(bg===visible)reveal(pixel)
  }else if(pixel!==family&&!e.currentTarget.src.endsWith('/'+family)){
   e.currentTarget.src=import.meta.env.BASE_URL+family
  }
 }}
 onLoad={e=>{
  if(bg===visible)return
  const image=e.currentTarget
  if(reduced){reveal(bg);return}
  image.decode().then(()=>{
   if(!image.isConnected||image.style.opacity!=='0')return
   const fade=image.animate([{opacity:0},{opacity:1}],{duration:400,easing:'ease-out',fill:'forwards'})
   fade.onfinish=()=>{if(image.isConnected&&image.style.opacity==='0')reveal(bg)}
  }).catch(()=>{if(image.isConnected)reveal(bg)})
 }} style={{opacity:bg===visible?1:0,objectPosition:artPosition(bg)}}/> )}
 </Ribbon>
 <Ribbon layer="sky" distance={travel*.05}><div className="high-cloud"/></Ribbon>
 {!illustrated&&<>
 <Ribbon layer="architecture" distance={travel*.35}><Epoch key={backdrop} kind={scope==='zhou'?backdrop.slice(7):kind} mood={mood}/></Ribbon>
 <Ribbon layer="travelers" distance={travel*.6}><Travelers kind={kind} mood={mood}/></Ribbon>
 </>}
 {kind==='ming'&&calendar(time)===1405&&<Fleet/>}
 <div className="wash"/>
 {mood==='dusk'&&<div className="memorial" aria-hidden="true">玄宗辞世</div>}
 {(mood==='rain'||kind==='qing')&&<Weather mood={mood} reduced={reduced}/>}
 {tone&&<div className="aura" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} style={{left:(i*37%96)+'%',animationDelay:-i*.63+'s'}}/>)}</div>}
 <div className="mist" style={{transform:'translateX('+(-24+12*Math.cos(air*.06))+'%)'}}/>
 <svg className="flight" viewBox={mood==='light'?'0 0 200 50':'0 0 110 35'} aria-hidden="true" style={{left:46+Math.sin(air*.08)*26+'%',top:11+5*Math.cos(.23*air)+'%'}}>
 {(mood==='light'?[0,1,2,3,4,5,6,7,8]:[0,1,2,3,4]).map((i)=>{
 const y=3.8*Math.cos(air*6+i)
 return <path key={i} transform={`translate(${10+i*22},${9+Math.abs((mood==='light'?4:2)-i)*8}) scale(${1-i*.1})`} d={`M-10 ${y} Q-3 ${y-2} 0 1Q3 ${y-2} 10 ${y}`} stroke="#61381f" fill="none" strokeWidth="1.6"/>
 })}
 </svg>
 <div className="leaves" aria-hidden="true">
 {Array.from({length:9},(_,i)=>{
  const t=air*(.105+.012*(i%4))+i*.381
  const f=t-Math.floor(t)
  const angle=f*2*Math.PI
  const x=11+((i*41)%90)-f*11+3*Math.sin(angle+i)
  return <i key={i} style={{left:x+'%',top:(f*78+11)+'%',opacity:Math.sin(Math.PI*f)*.78,
   transform:'rotate('+(angle*1.2+i)+'rad) scaleY('+Math.cos(angle*2+i)+')'}}/>
 })}
 </div>
 <div className="promenade" style={{backgroundPositionX:`${reduced?0:-cycles*23.652174}cqh`}}/>
 {!illustrated&&<Ribbon layer="close" distance={travel*1.3}><img className="pine" src={import.meta.env.BASE_URL+"foreground.png"} alt="" draggable={false}/></Ribbon>}
 </div>

 <div className="plaque"><b>{world?dynasty:"唐朝"}</b>{world?"历代":<>618<br/>907</>}<i>{world?"纪":"唐"}</i></div>
 <PaperEdges id={paperId}/>
 </div>

 <button className={retired?"old-walker":"walker"} data-person={person} style={{left:position}} onClick={inspect}>
 {!retired&&<span key={'caption-'+person}>{caption}<small>{interval}</small></span>}
 {portrait?<Procession reduced={reduced} row={portrait} year={calendar(time)} cycle={stride} weight={reduced?0:weight}/>:painted(person)?<PaintedWalker key={person} person={person} cycle={stride} weight={reduced?0:weight}/>:person&&<Walker polity={polity} key={person} scope={scope} time={stride} weight={reduced?0:weight} empress={person==='武曌'} person={person}/>}</button>

 {!retired&&moment&&<div key={moment.id} className="moment" data-side={progress>.54?"left":"right"}>
 <span>{moment.year!< -841?"约":""}{dateText(moment.year)} 年 · {scenes.length>1?scenes.length+' 条纪事':'personId' in moment?'生平纪事':'历史事件'}</span>
 <button onClick={()=>read(moment)}>

 <strong>{moment.title}</strong>
 <small className="location">{scenes[0].place?.historicalName&&<><MapPin/>{scenes[0].place.historicalName}</>} <ArrowRight/></small>
 </button>
 {scenes.length>1&&<button onClick={allEvents}>查看同年纪事 ›</button>}
 </div>}
 </div>
}

const Weather=memo(function Weather({mood,reduced}:{mood:string,reduced:boolean}){
 return <div className="weather" aria-hidden="true">
 {mood==='rain'&&Array.from({length:210},(_,i)=><i key={i} style={{
  left:(i*43.63%120)+'%',top:reduced?(i*17.9%100)+'%':'0%',
  '--length':(4+i*3.7%11)+'cqh','--duration':(.44+i*1.17%.41)+'s',
  animationDelay:-(i*.137)+'s',opacity:.23+i*.61%.48
 } as import('react').CSSProperties}/>)}
 </div>
})

// Both the clip and trim follow the same curve so the gold lines meet
// the wooden spindles at any aspect ratio.
const outline='M0 0 C.12 .032 .33 .032 .5 .032 S.88 .032 1 0 V1 C.88 .968 .67 .968 .5 .968 S.12 .968 0 1 Z'
const PaperEdges=memo(function PaperEdges({id}:{id:string}){
 return <svg aria-hidden="true" className="paper-trim" viewBox="0 0 1 1" preserveAspectRatio="none">
  <defs><clipPath id={id} clipPathUnits="objectBoundingBox"><path d={outline}/></clipPath></defs>
  {['#79411c','#efcf91','#995e28','#ffe3ac','#b77a39'].map((stroke,i)=>
   <path key={stroke} d={outline} fill="none" stroke={stroke} strokeWidth={[17,15,11,9,3][i]} vectorEffect="non-scaling-stroke"/>)}
 </svg>
})
// Project the moving ridges onto a cylinder. The specular highlight stays
// fixed in world space while the seams narrow as they turn out of sight.
function Spindle({phase,right=false}:{phase:number,right?:boolean}){
 const angle=(phase%6)*Math.PI/3+(right?.82:0)
 return <div className={right?'roller right':'roller'} aria-hidden="true">
  <div className="roll-surface">{[0,.14,1.5,2.9,3.04,4.6].map((offset,i)=>{
   const a=angle+offset,depth=Math.max(0,Math.cos(a))
   return <i key={i} style={{left:50-50*Math.sin(a)+'%',opacity:depth*(i%3===0?.52:.22),transform:'scaleX('+depth+')'}}/>
  })}</div>
  <div className="roll-band"/><div className="roll-band lower"/>
 </div>
}
// Two panel widths form a loop. Modulo also handles reverse drags.
function Ribbon({layer,distance,children}:{layer:string,distance:number,children:ReactNode}){
 // Keep the preceding tile under the mountain's feathered leading edge.
 const shift=layer==='mountain'?'-100% - mod('+distance+'cqh, 100%)':'0px - mod('+distance+'cqh, 200%)'
 return <div className={'ribbon '+layer} data-plane={layer} aria-hidden="true"
  style={{transform:'translate3d(calc('+shift+'),0,0)'}}>
  {[0,1,2].map(i=><div className="panel" key={i}>{children}</div>)}
 </div>
}
