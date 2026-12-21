import {earliestTick} from './range.ts'
import {calendar,dateText} from './centuries.ts'
import {useRef} from 'react'
import type {CSSProperties,PointerEvent} from 'react'

type Props={
 world:boolean
 events:Map<number,string>
 time:number
 position:string
 width:number
 reduced:boolean
 seek:(year:number)=>void
 startDrag:()=>void
 endDrag:()=>void
}

// This is a close-up of the years surrounding the pointer, not a second clock.
export function YearRuler({world,events,time,position,width,reduced,seek,startDrag,endDrag}:Props){
 const {gesture,spacing}=useScrollGesture({time,width,seek,startDrag,endDrag},true)
 const year=Math.floor(time),min=world?earliestTick:618,max=world?1912:907

 const center=reduced?year:time
 const ticks=Array.from({length:65},(_,i)=>year+i-32).filter(y=>y>=min&&y<=max)
 return <div className="year-ruler" role="slider" aria-label="逐年刻度" aria-valuemin={calendar(min)}
  aria-valuemax={max} aria-valuenow={calendar(year)} aria-valuetext={dateText(calendar(year))+' 年'} tabIndex={0}
  onKeyDown={e=>{
   const key:Record<string,number>={Home:min,End:max,ArrowLeft:year-1,ArrowRight:year+1,ArrowDown:year-1,ArrowUp:year+1}
   if(key[e.key]!==undefined){e.preventDefault();e.stopPropagation();seek(key[e.key])}
  }}
  {...gesture}
  style={{'--pointer':position} as CSSProperties}>
  <div className="year-tape" style={{transform:'translateX('+((year-center)*spacing)+'px)'}}>
   {ticks.map(y=>{
    const distance=Math.abs(y-center)
    return <div key={y} className="year-tick" title={events.get(calendar(y))} data-event={events.has(calendar(y))||undefined} data-year={y} style={{
     left:(y-year)*spacing,width:spacing,
     opacity:Math.min(1,Math.max(0,(distance-.79)*5)),
     pointerEvents:distance<.8?'none':'auto'
    }}>{dateText(calendar(y))}</div>
   })}
  </div>
  <strong className="year-focus" title={events.get(calendar(year))} data-event={events.has(calendar(year))||undefined} data-year={year}>{dateText(calendar(year))}<small>年</small></strong>
 </div>
}

// The artwork and year ticks use the same pixels per year. The paper only
// starts a drag after horizontal intent, leaving vertical touch scroll alone.
export function useScrollGesture({time,width,seek,startDrag,endDrag}:Pick<Props,'time'|'width'|'seek'|'startDrag'|'endDrag'>,ticks=false){
 const drag=useRef<{id:number,x:number,y:number,origin:number,target:number,moved:boolean}|null>(null)
 const spacing=64+20*(289-width)/249
 function release(e:PointerEvent<HTMLElement>){
  const d=drag.current
  if(!d||e.pointerId!==d.id)return
  drag.current=null
  if(ticks||d.moved)endDrag()
 }
 return {spacing,gesture:{
  onPointerDown(e:PointerEvent<HTMLElement>){
   if(e.button!==0||!e.isPrimary||drag.current)return
   const tick=(e.target as HTMLElement).closest<HTMLElement>('[data-year]')
   drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,origin:time,target:Number(tick?.dataset.year??Math.floor(time)),moved:false}
   e.currentTarget.setPointerCapture(e.pointerId)
   if(ticks)startDrag()
  },
  onPointerMove(e:PointerEvent<HTMLElement>){
   const d=drag.current
   if(!d||e.pointerId!==d.id)return
   const dx=d.x-e.clientX
   if(!d.moved){
    if(Math.abs(dx)<4||(!ticks&&Math.abs(dx)<Math.abs(e.clientY-d.y)))return
    d.moved=true
    if(!ticks)startDrag()
   }
   seek(d.origin+dx/spacing)
  },
  onPointerUp(e:PointerEvent<HTMLElement>){
   const d=drag.current
   if(ticks&&d&&d.id===e.pointerId&&!d.moved)seek(d.target)
   release(e)
  },
  onPointerCancel:release,onLostPointerCapture:release
 }}
}
