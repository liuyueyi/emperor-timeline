import {useEffect,useState,useId} from 'react'
import {paintings} from './xuanzongFrames.ts'
import {hipRise,foot} from './motion.ts'
import {Walker,Legs} from './Walker.tsx'


function useDecoded(src:string){
 const [ready,setReady]=useState(false)
 useEffect(()=>{
  if(!src)return
  const img=new Image()
  let active=true
  img.src=src
  img.decode().then(()=>{if(active)setReady(true)}).catch(()=>{})
  return ()=>{active=false}
 },[src])
 return ready
}
// Hem contours in the first cel's original sheet coordinates.
// The drawn boots are excluded so each leg can move independently.
const contour={
 李隆基:'M27 16H410V391L357 398Q348 399 310 421Q263 445 222 432L181 425L163 418L130 394L114 403H27Z',
 李世民:'M26 16H404V388L355 392Q331 398 308 418Q264 441 222 432L179 425L159 417L128 393L114 404H26Z',
 武曌:'M2 3H386V394L346 400L294 427Q239 448 191 443L136 425L103 404L88 403H2Z'
}
export function PaintedWalker({person,cycle,weight}:{person:keyof typeof paintings,cycle:number,weight:number}){
 const {src:walk,frames}=paintings[person]

 const striding=useDecoded(walk)
 const clip=useId()
 if(!striding)return <Walker person={person} empress={person==="武曌"} weight={weight} time={cycle}/>
 const [,,,,axis,sole]=frames[0]
 const t=cycle
 const swing=weight*Math.cos(2*Math.PI*t)
 const rise=weight*hipRise(t)*2.576
 const fold=weight*(foot(t-.045).lift+foot(t+.455).lift)
 const lining=person==='武曌'?'#642048':person==='李世民'?'#822619':'#996227'
 return <svg className="painted-emperor" viewBox="-224 0 448 474" aria-hidden="true">
  <ellipse cy="460" rx={65+weight*22} ry="8" fill="#533019" opacity=".25"/>

   <defs><clipPath id={clip}><path d={contour[person]}/></clipPath></defs>
   <g transform="translate(0 458) scale(2.576) translate(0 -176)"><Legs weight={weight} time={t} purple={person==='武曌'}/></g>
   <g transform={`translate(0 ${rise})`}>
    <path fill={lining} stroke="#512918" strokeWidth="1.8" d={`M-78 353L57 358L${74+fold*.5} ${406-fold*.62}Q10 ${437-fold} ${-86+swing*6} ${406+fold*.3}Z`}/>
    <path fill="none" stroke="#deae61" strokeWidth="2" d={`M-80 ${403+fold*.3}Q10 ${433-fold} 70 ${403-fold*.62}`}/>
   </g>
   <g transform={`translate(0 ${458+rise}) rotate(${swing*.68} 0 -190) scale(.95) translate(${-axis} ${-sole})`}>
    <image clipPath={'url(#'+clip+')'} href={walk} width="1536" height="1024"/>
   </g>

 </svg>
}
