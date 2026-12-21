import {melody,type Color,type Levels} from './score.ts'

// One context per listening session. Use the audio clock for beats, never
// the rate of the animation loop or the number of intervening years.
export function soundtrack(ctx:AudioContext){
 const master=ctx.createGain(),music=ctx.createGain(),nature=ctx.createGain(),action=ctx.createGain()
 master.gain.value=0
 for(const bus of [music,nature,action])bus.connect(master)
 master.connect(ctx.destination)
 const echo=ctx.createDelay(),wet=ctx.createGain()
 echo.delayTime.value=.265
 wet.gain.value=.18
 music.connect(echo).connect(wet).connect(master)
 const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),wind=ctx.createGain()
 air.buffer=noise
 air.loop=true
 filter.type='bandpass'
 filter.Q.value=.7
 wind.gain.value=0
 air.connect(filter).connect(wind).connect(nature)
 air.start()
 let color:Color='woods',kind='',beat=0,next=0,active=false,lastStep=-1,lastBell=-5
 const glide=(param:AudioParam,value:number,time=.08)=>param.setTargetAtTime(value,ctx.currentTime,time)
 function sound(bus:GainNode,t:number,hz:number,volume:number,length:number,end=hz,attack=.009){
  const osc=ctx.createOscillator(),env=ctx.createGain()
  osc.frequency.setValueAtTime(hz,t)
  if(hz!==end)osc.frequency.exponentialRampToValueAtTime(end,t+length*.65)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(volume,t+attack)
  env.gain.exponentialRampToValueAtTime(.00001,t+length)
  osc.connect(env).connect(bus)
  osc.start(t)
  osc.stop(t+length+.02)
 }
 function bell(bus:GainNode,t:number,hz:number,level:number){
  for(const [ratio,amount,duration] of [[1,1,3],[2.01,.43,2],[2.76,.19,1.4],[4.07,.12,.8]])
   sound(bus,t,hz*ratio,level*amount,duration)
 }
 function beatAt(t:number){
  const {frequency:f,root,period}=melody(kind,color,beat)
  if(f){
   if(['xia','shang','zhou'].includes(kind)){
    if(beat%4===0)bell(music,t,root*(kind==='shang'?1.5:2),.044)
    if(beat%4===2)sound(music,t,f/2,.045,1.25,f*.505,.18)
   }
   const bright=color==='market'||kind==='tang'
   sound(music,t,f,.17,1.9,f,bright?.008:.026)
   sound(music,t,f*2.003,.055,.78)
   sound(music,t,f*3,.021,.29)
  }
  if(beat%8===0)sound(music,t,root*(beat%16?.75:.5),.146,3.5,undefined,.055)
  if(color==='battle'&&beat%4!==1)sound(nature,t,147,beat%4===0?.35:.18,.53,49,.005)
  if(color==='woods'&&beat%16===3){
   sound(nature,t,1500,.04,.23,2350,.06)
   sound(nature,t+.21,1950,.036,.18,1550,.04)
  }
  if(color==='river'||color==='rain'){
   for(let i=0;i<4;i++){
    const pitch=430+Math.random()*670
    sound(nature,t+i*period/4,pitch,.013,.09,pitch*1.4)
   }
  }
  if(color==='market'&&beat%4===1)bell(nature,t,root*2,.06)
  if(['snow','dusk','court'].includes(color)&&beat%16===0)
   bell(nature,t,root*(color==='snow'?3:.5),.12)
  if(beat%4===0)glide(wind.gain,(color==='rain'?.22:color==='field'?.35:.135)*(.75+.3*Math.random()),.48)
  beat=(beat+1)%64
  return period
 }
 const timer=window.setInterval(()=>{
  if(!active||ctx.state!=='running')return
  const now=ctx.currentTime
  if(next<now)next=now+.015
  while(next<now+.12)next+=beatAt(next)
 },45)
 return {
  scene(region:string,c:Color){
   if(kind===region&&c===color)return
   kind=region;color=c
   glide(filter.frequency,({rain:2900,field:295,snow:630,market:460,battle:190,dusk:250,river:1300,court:340,woods:860})[c],.33)
   beat=0
  },
  levels(v:Levels){
   for(const [bus,amount] of [[music,v.music],[nature,v.nature],[action,v.action]] as const)
    glide(bus.gain,amount/100,.025)
  },
  listen(on:boolean){
   active=on
   glide(master.gain,on?.65:0,on?.09:.018)
  },
  foot(){
   const t=ctx.currentTime
   if(!active||t-lastStep<.18)return
   lastStep=t
   sound(action,t,125+Math.random()*20,.14,.125,69)
   sound(action,t+.016,390,.028,.049,187)
  },
  change(){
   const t=ctx.currentTime
   if(!active||t-lastBell<2.2)return
   lastBell=t
   bell(action,t,174.61,.17)
  },
  dispose(){
   clearInterval(timer)
   air.stop()
   void ctx.close()
  }
 }
}
