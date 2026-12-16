import {Epoch,Travelers,landscape,weather} from './Epoch.tsx'
import {Procession} from './PixelWalker.tsx'
import type {ReactNode} from 'react'
import {calendar} from './centuries.ts'
import {dateText} from './centuries.ts'
import {YearRuler,useScrollGesture} from './YearRuler.tsx'
import {memo,useId,useState} from 'react'
import {painted} from './xuanzongFrames.ts'
import {PaintedWalker} from './Xuanzong.tsx'
import type {Entity,Place} from './history.ts'
import {moments} from './motion.ts'
import {Walker} from './Walker.tsx'
import {ArrowRight,MapPin} from 'lucide-react'
import './scene.css'

type Props={atmosphere:string,portrait?:import('./history.ts').Emperor,scope?:string,world:boolean,dynasty:string,events:Map<number,string>,width:number,seek:(year:number)=>void,startDrag:()=>void,endDrag:()=>void,time:number,cycles:number,stage:string,person?:string,caption:string,interval:string,
  scenes:{row:Entity,place?:Place}[],inspect:()=>void,read:(row:Entity)=>void,reduced:boolean,weight:number}

export function ScrollScene({atmosphere,portrait,scope,world,dynasty,events,width,seek,startDrag,endDrag,time,cycles,stage,person,caption,interval,scenes,inspect,read,reduced,weight}:Props){
 const paperId=useId()
 const {gesture}=useScrollGesture({time,width,seek,startDrag,endDrag})
 const kind=landscape(scope??''),mood=weather(scope??'',calendar(time))||atmosphere
 const backdrop=time<713?'early':time<836?'panorama':'late'
 const [visible,reveal]=useState(backdrop)
 const [loaded,keep]=useState([backdrop])
 const travel=reduced?0:(time-755)*.82*23.652174
 const moment=scenes[0]?.row
 const tone=moment&&(moments[moment.sourceId!]??"gold")
 const position='36%'
 const stride=reduced?0:cycles
 const air=reduced?0:(time-618)
 return <section className="scene" data-kind={kind} data-mood={mood} data-stage={stage} data-tone={tone} data-world={world}>
 <svg className="paper-shadow" aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none"><path d="M0 1 C.16 .922 .33 .922 .5 .922 S.84 .922 1 1" fill="none" stroke="#53240f" strokeWidth="9" vectorEffect="non-scaling-stroke"/></svg>
 <div className="scroll-paper" {...gesture} style={{clipPath:'url(#'+paperId+')'}}>
 <div className="art">
 <Ribbon layer="mountain" distance={travel*.15}>
 {['early','panorama','late'].map(bg=>(loaded.includes(bg)||bg===backdrop)&&
 <img key={bg} className="mountains" src={import.meta.env.BASE_URL+bg+'.png'} alt="" draggable={false} decoding="async"
 onLoad={()=>{if(bg===backdrop){keep(list=>list.includes(bg)?list:[...list,bg]);reveal(bg)}}} style={{opacity:bg===visible?1:0}}/> )}
 </Ribbon>
 <Ribbon layer="sky" distance={travel*.05}><div className="high-cloud"/></Ribbon>
 <Ribbon layer="architecture" distance={travel*.35}><Epoch key={kind} kind={kind} mood={mood}/></Ribbon>
 <Ribbon layer="travelers" distance={travel*.6}><Travelers kind={kind} mood={mood}/></Ribbon>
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
 <div className="promenade" style={{backgroundPositionX:`${-stride*23.652174}cqh`}}/>
 <Ribbon layer="close" distance={travel*1.3}><img className="pine" src={import.meta.env.BASE_URL+"foreground.png"} alt="" draggable={false}/></Ribbon>
 </div>

 <div className="plaque"><b>{world?dynasty:"唐朝"}</b>{world?"历代":<>618<br/>907</>}<i>{world?"纪":"唐"}</i></div>
 <PaperEdges id={paperId}/>
 </div>
 <Spindle phase={reduced?0:time}/><Spindle phase={reduced?0:time} right/>
 <button className="walker" data-person={person} style={{left:position}} onClick={inspect}>
 <span key={'caption-'+person}>{caption}<small>{interval}</small></span>
 {portrait?<Procession reduced={reduced} row={portrait} year={calendar(time)} cycle={stride} weight={reduced?0:weight}/>:painted(person)?<PaintedWalker key={person} person={person} cycle={stride} weight={reduced?0:weight}/>:person&&<Walker key={person} scope={scope} time={stride} weight={reduced?0:weight} empress={person==='武曌'} person={person}/>}</button>
 <YearRuler world={world} events={events} time={time} position={position} width={width} reduced={reduced} seek={seek} startDrag={startDrag} endDrag={endDrag}/>
 {moment&&<div key={moment.id} className="moment" data-side="right">
 <span>{dateText(moment.year)} 年 · {scenes.length>1?scenes.length+' 条纪事':'personId' in moment?'生平纪事':'历史事件'}</span>
 {scenes.map(({row,place},i)=><button key={row.id} onClick={()=>read(row)}>
 {i>0&&'personId' in row&&<small>生平</small>}
 <strong>{row.title}</strong>
 <small className="location">{place?.historicalName&&<><MapPin/>{place.historicalName}</>} <ArrowRight/></small>
 </button>)}
 </div>}
 </section>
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
const outline='M0 0 C.16 .078 .33 .078 .5 .078 S.84 .078 1 0 V1 C.84 .922 .67 .922 .5 .922 S.16 .922 0 1 Z'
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
  <div className="roll-surface">{[0,2.25,4.1].map((offset,i)=>{
   const a=angle+offset,depth=Math.max(0,Math.cos(a))
   return <i key={i} style={{left:50-50*Math.sin(a)+'%',opacity:depth*(i===0?.58:.23),transform:'scaleX('+depth+')'}}/>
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
