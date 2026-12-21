import {costume} from './stateDesign.ts'
import {useLayoutEffect,useRef,useMemo,useState} from 'react'
import {pixels} from './pixels.ts'
import {cutFor} from './tangDesign.ts'
import {leg,hipRise,gaitFor} from './motion.ts'
import type {Emperor} from './history.ts'
import {tickOf} from './centuries.ts'

export function PixelWalker({row,year,cycle,weight,reduced,bow=0,entered=false}:{entered?:boolean,bow?:number,reduced:boolean,row:Emperor,year:number,cycle:number,weight:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 const age=row.birthYear?tickOf(year)-tickOf(row.birthYear):undefined
 const child=age!==undefined&&age<18
 const head=useMemo(()=>pixels(row,age),[row,age])
 const [adjust,lift]=useState(0)
 useLayoutEffect(()=>{
  if(reduced||weight>0)return
  // Bring the near cuff to the sash, pause, then let the sleeve settle.
  let frame=0
  const timer=setTimeout(()=>{
   const start=performance.now()
   function gesture(now:number){
    const t=Math.max(0,(now-start)/1400)
    const amount=Math.min(1,t*2.7,(1-t)*2.7)
    lift(Math.round(12*Math.max(0,amount)**2*(3-2*Math.max(0,amount)))/12)
    if(t<1)frame=requestAnimationFrame(gesture)
   }
   frame=requestAnimationFrame(gesture)
  },900)
  return ()=>{clearTimeout(timer);cancelAnimationFrame(frame);lift(0)}
 },[reduced,weight>0])
 const [blink,setBlink]=useState(false)
 useLayoutEffect(()=>{
  if(reduced||weight)return
  let reopen=0
  const timer=setInterval(()=>{
   setBlink(true)
   reopen=window.setTimeout(()=>setBlink(false),110)
  },3700)
  return ()=>{clearInterval(timer);clearTimeout(reopen);setBlink(false)}
 },[reduced,weight===0])
 const step=Math.floor(cycle*24)/24
 useLayoutEffect(()=>{
  const ctx=ref.current?.getContext('2d')
  if(!ctx)return
  ctx.clearRect(0,0,72,88)
  function block(x:number,y:number,w:number,h:number,c:string){
   ctx!.fillStyle='#'+c
   ctx!.fillRect(Math.round(x),Math.round(y),w,h)
  }
  const gait=gaitFor(row.name,age)
  const phase=step*Math.PI*2
  const sway=(lag:number)=>weight*Math.sin(phase-lag)
  const x=36+Math.round(1.6*sway(.1)), y=2+Math.round(hipRise(step)*weight*.65*gait.rise)
  const ink='211820',gold='efb552',dark=head[43*40+30],silk=head[43*40+12],light=head[43*40+2]
  const court=costume(String(row.raw.state),row.name)
  const {width,cuff,swing,ribbon,motif}=court?{width:11+Math.floor(court.cuff/2)+court.trim,cuff:court.cuff,swing:8-court.cuff/2,ribbon:(court.hat===4?5:9)+court.tail,motif:['diamond','bars','pearl'][court.trim]}:cutFor(row.name,row.scope)
  const jewel=head[11*40+19]
  const reach=(6+swing)*gait.arms
  for(const side of [-1,1]){
   const pose=leg(step+(side===1?0:.5),weight,side*9)
   const ankle=36+pose.x*.48*gait.stride,ground=84-pose.lift*.5*gait.rise
   for(let i=0;i<14;i++)block(ankle-3+(pose.kneeX-pose.x)*.48*i/14,ground-i-4,7,2,ink)
   block(ankle-3,ground-4,11,5,ink);block(ankle+6,ground-5+pose.tilt*.15,3,4,ink)
   block(ankle-2,ground-1,10,1,side===1?'c9905a':'725048')
  }
  // Right profile. The near arm travels opposite the near foot.
  const child=age!==undefined&&age<18
  const queen=row.name==='武曌'
  const skin=head[16*40+20],shade='cc774c',hair='37262a'
  const chest=Math.round(width*.67)
  const turn=weight*Math.cos(phase-.14)
  function sleeve(near:boolean){
   const side=near?-1:1
   const shoulder=x+(near?-3:5)
   const fold=near?adjust:0
   const arc=side*reach*turn+fold*8
   const hand=shoulder+6+arc
   const rise=Math.round(arc*arc/34+fold*8)
   const handY=y+55-rise
   block(hand-2,handY,7,6,ink)
   block(hand-1,handY+1,5,4,near?skin:shade)
   for(let i=0;i<=22;i++){
    const t=i/22
    const bend=(6+8*fold)*t*t+side*reach*t*weight*Math.cos(phase-.14*t)
    const cx=shoulder+bend
    const top=y+35+i-Math.round(rise*t)
    const radius=5+Math.round((cuff-4)*t+2*Math.sin(t*Math.PI))
    block(cx-radius-1,top,2*radius+2,1,ink)
    if(i===22)continue
    block(cx-radius,top,2*radius,1,i===19?gold:dark)
    if(!near||i===19)continue
    block(cx-radius+3,top,2*radius-4,1,silk)
    block(cx+radius-3,top,2,1,light)
    if(i>10&&i<18)block(cx-radius+4,top,2,1,dark)
   }
   if(near){
    const center=shoulder+Math.round(arc*.25)
    for(let k=-3;k<=3;k++){
     const r=motif==='diamond'?3-Math.abs(k):Math.abs(k)===3?1:3
     block(center-r,y+41+k,2*r+1,1,gold)
     if(r>1)block(center-r+1,y+41+k,2*r-1,1,dark)
    }
    block(center-1,y+40,3,3,jewel)
   }
  }
  sleeve(false)
  // The front drapes over the advancing knee, the train follows the pelvis.
  for(let i=0;i<41;i++){
   const t=Math.max(0,(i-15)/25)
   const back=x-chest-Math.round(t*(10+3*sway(t*1.4)))+Math.max(0,5-i)
   const front=x+chest+Math.round(t*(3+4*Math.abs(turn)))+2
   const top=y+32+i
   block(back,top,front-back,1,ink)
   if(i===40)continue
   block(back+1,top,front-back-2,1,i===37?gold:dark)
   if(i>=37)continue
   block(back+5,top,front-back-6,1,silk)
   block(front-4,top,3,1,light)
   if(i>17){
    block(back+8,top,2,1,dark)
    block(front-9,top,2,1,dark)
    block(front-7,top,1,1,gold)
   }
  }
  block(x-chest,y+47,chest*2+2,5,ink)
  for(let i=1;i<chest*2;i+=5)block(x-chest+i,y+48,3,3,gold)
  block(x+chest-2,y+47,5,5,gold);block(x+chest-1,y+48,3,3,jewel)
  for(let i=0;i<10;i++){
   block(x+i,y+32+i,4,1,ink);block(x+i,y+32+i,2,1,'ffedbf')
  }
  sleeve(true)
  // Props follow the wrist during the idle salute and stride.
  const tilt=adjust*6+turn*3
  if(row.name==='禹'){
   for(let j=0;j<35;j++)block(x+12+(j-18)*(.15+tilt*.02),y+36+j,2,1,'6a4327')
   block(x+11+tilt*.32,y+69,9,5,'547064')
  }else if(row.scope==='zhou'&&[-1046,-632,-260].includes(year)){
   for(let i=0;i<26;i++)block(x+11+i*.4,y+50-i-tilt,2,2,light)
   block(x+8,y+48-tilt,9,2,gold)
  }else if(row.scope==='shang'||row.scope==='zhou'&&[-651,-546].includes(year)){
   block(x+10,y+40-tilt,5,15,'42695e')
   block(x+11,y+40-tilt,3,12,'9ad5b9')
   block(x+9,y+52-tilt,7,2,gold)
  }else if(court){
   const spear=court.hat===0||court.hat===4
   for(let j=0;j<25;j++)block(x+chest+3+Math.round(j*(spear?.11:-.4)),y+43+j-tilt,2,1,j===5?gold:ink)
   block(x+chest+1,y+47-tilt,7,2,gold)
   if(spear)for(let j=0;j<6;j++)block(x+chest+2,y+37+j-tilt,1+Math.floor(j/2),1,light)
  }
  // A single visible cheek, ear, eye and stepped nose. Only the crown
  // uses rows from the archive portrait, with the clasp moved forward.
  const hx=x+2+Math.round(adjust+bow*2),hy=y+1+Math.round(adjust+bow*3)
  function mark(dx:number,dy:number,w:number,h:number,c:string){
   block(hx+dx,hy+dy,w,h,c)
  }
  for(let i=0;i<ribbon;i++){
   const slope=motif==='diamond'?.18:motif==='pearl'?.78:.45
   mark(-10-i,11+i*slope+i*.18*sway(i*.08),2,3,ink)
   mark(-10-i,15+i*(slope+.14)+i*.18*sway(i*.08+.5),2,2,dark)
  }
  mark(-6,26,11,7,ink);mark(-2,27,6,5,shade)
  mark(-12,14,21,12,ink);mark(-10,26,13,3,ink)
  mark(-9,28,7,3,ink);mark(-11,16,6,8,hair)
  const nose=child?1:2
  for(let j=0;j<17;j++){
   const edge=j<7?10:j<10?10+Math.min(nose,j-6):j<14?10:9-(j-14)
   const left=j<4?1-j:j<12?-2:j-14
   mark(left-1,14+j,edge-left+2,1,ink)
   mark(left,14+j,edge-left,1,skin)
   if(j>=14)mark(left,14+j,edge-left,1,shade)
  }
  mark(-6,20,5,6,shade);mark(-5,20,4,5,skin);mark(-4,22,2,2,shade)
  mark(-2,17,3,5,ink);mark(0,16,2,3,ink)
  mark(4,17,5,1,hair);mark(7,18,2,1,hair)
  if(blink)mark(5,21,4,1,hair)
  else{mark(5,20,4,child?3:2,ink);mark(5,20,1,1,'ffeed9')}
  mark(9,23,nose+1,1,shade);mark(7,26,3,1,queen?'ae2333':'934527')
  if(queen){
   mark(-5,25,2,6,gold);mark(-6,30,4,3,jewel);mark(2,23,4,1,'ec8060')
  }else if(!child){
   const beard=head[29*40+20]||hair
   const length=3+[30,31,32,33,34,35,36].filter(j=>head[j*40+20]===beard).length
   mark(5,24,5,1,beard);mark(8,25,4,1,beard)
   for(let j=0;j<length;j++){
    const left=1+Math.floor(j*.75)
    mark(left,28+j,Math.max(2,9-Math.floor(j*.8)),1,beard)
   }
   mark(0,26,3,3,beard)
  }
  for(let j=0;j<14;j++)for(let i=0;i<40;i++){
   const color=head[j*40+i]
   if(color&&(j<10||i>=9&&i<=30||queen||!ribbon))mark(i-20,j,1,1,color)
  }
  mark(-11,12,22,2,ink);mark(-10,12,20,1,gold)
  if(!queen){
   mark(-3,10,6,2,hair)
   mark(6,10,5,4,gold);mark(7,11,3,2,jewel)
  }
  if(['qin','donghan','xihan','sanguo','jin','xin','chu','hanwang','gengshi'].includes(row.scope)){
   for(let j=0;j<16;j++)mark(14+sway(j*.08),6+j,1,1,j%3?'e8b660':ink)
  }
 },[step,weight,head,row.name,row.scope,year,age,blink,adjust,bow])
 return <canvas ref={ref} width="72" height="88" aria-hidden="true" className="pixel-walker" data-entered={entered} data-idle={!weight} data-adjusting={adjust>0} style={{height:child?'82%':'100%'}}/>
}

type WalkerProps=Parameters<typeof PixelWalker>[0]
export function Procession(props:WalkerProps){
 const last=useRef(props)
 const [leaving,setLeaving]=useState<WalkerProps>()
 const [entered,finish]=useState(false)
 const [progress,step]=useState(0)
 useLayoutEffect(()=>{
  const previous=last.current
  last.current=props
  if(props.reduced){if(leaving)setLeaving(undefined);return}
  if(previous.row.id===props.row.id)return
  const from=previous.row,to=props.row
  const adjacent=from.endYear!=null&&to.year!=null&&Math.abs(tickOf(from.endYear)-tickOf(to.year))<=1
  const forward=tickOf(props.year)-tickOf(previous.year)
  const transfer=from.polityId===to.polityId&&adjacent&&forward>=0&&forward<=1&&
   (to.year===props.year||from.endYear===previous.year)&&
   (from.year??0)<=(to.year??0)&&(from.endYear??0)<=(to.endYear??0)
  finish(false)
  step(0)
  setLeaving(transfer?previous:undefined)
 })
 useLayoutEffect(()=>{
  if(!leaving)return
  const start=performance.now()
  let frame=0
  function tick(t:number){
   const phase=Math.max(0,(t-start)/820)
   if(phase>=1){finish(true);setLeaving(undefined);return}
   step(phase)
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[leaving])
 return <>
 {leaving&&!props.reduced&&<i key={'exit'+leaving.row.id} className="departing">
  <PixelWalker {...leaving} weight={Math.min(1,progress*4)} cycle={leaving.cycle+progress*.8} bow={Math.sin(Math.PI*Math.min(1,progress*2))}/>
 </i>}
 <PixelWalker key={props.row.id} {...props} entered={entered} bow={leaving?Math.sin(Math.PI*progress):0}/>
 </>
}
