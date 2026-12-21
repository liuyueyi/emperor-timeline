import {courtFor} from './stateDesign.ts'
import {memo} from 'react'

export function landscape(scope:string){
 if(['donghan','xihan','xin','hanwang','gengshi','chu'].includes(scope))return 'han'
 if(['jin','liusong','nanqi','liang','chen','beiwei','dongwei','xiwei','beizhou','beiqi'].includes(scope))return 'jin'
 if(['liao','jurchen','xixia'].includes(scope))return 'yuan'
 if(['houliang','houtang','houjin','houhan','houzhou'].includes(scope))return 'wudai'
 return scope
}
const paintedScopes=new Set([
 'qin','han','sanguo','jin','sui','wudai','song','yuan','ming','qing',
 'chu','hanwang','xihan','xin','gengshi','donghan',
 'liusong','nanqi','liang','chen','beiwei','dongwei','xiwei','beiqi','beizhou',
 'houliang','houtang','houjin','houhan','houzhou','liao','jurchen','xixia'
])
// Keep artwork independent of the shared architecture and sound families.
export function backdropFor(scope='',time=755,polity?:string){
 if(scope==='zhou'&&(!polity||polity==='polity:西周'||polity==='polity:东周')){
  if(time===-1046)return 'ranges/muye'
  if(time===-632)return 'ranges/chengpu'
  if(time===-260)return 'ranges/changping'
 }
 if(scope==='xia'||scope==='shang')return 'ranges/'+scope
 const court=courtFor(polity)
 if(scope==='zhou'&&court)return 'ranges/'+court.key
 if(scope==='zhou')return 'ranges/'+(polity==='polity:西周'||time< -770?'xizhou':time< -475?'chunqiu':'zhanguo')
 // Some Five Dynasties rulers retain the umbrella scope in the roster.
 if(scope==='wudai'&&polity?.startsWith('polity:hou')&&paintedScopes.has(polity.slice(7)))return 'ranges/'+polity.slice(7)
 if(scope==='tang')return time<713?'early':time<836?'panorama':'late'
 if(scope==='nansong'||scope==='beisong')return 'ranges/song'
 if(scope==='chuhan')return 'ranges/han'
 return paintedScopes.has(scope)?'ranges/'+scope:'ranges/qin'
}
export function weather(scope:string,year:number){
 if(scope!=='tang')return ''
 if(year===712)return 'dawn'
 if(year>=713&&year<742)return 'light'
 if(year>=742&&year<755)return 'market'
 if(year===755)return 'smoke'
 if(year===756)return 'rain'
 if(year>=757&&year<762)return 'embers'
 if(year===762)return 'dusk'
 return ''
}
function Hall({x,y,size=1}:{x:number,y:number,size?:number}){
 return <g transform={'translate('+x+' '+y+') scale('+size+')'}>
 <path fill="#864731" d="M-29 0h58v30h-58z"/>
 <path fill="#492f29" d="M-24 4h48v23h-48z"/>
 {[-26,-14,0,14,26].map(v=><path key={v} d={'M'+v+' 2v26'} stroke="#db9060" strokeWidth="3"/>)}
 <path fill="#414141" stroke="#bf9354" d="M-44 0Q-15 0 -10 -19H10Q15 0 44 0L32 6H-32Z"/>
 <path fill="#e7bb76" d="M-35 27h70v5h-70zM-13 -20h26v2h-26z"/>
 </g>
}
// Sample the same crest for both masonry and battlements.
const ridge=[[0,132],[221,89],[427,149],[680,114],[928,95],[1200,132]]
function crest(x:number){
 const i=ridge.findIndex(([u])=>u>x)
 const [a,b]=ridge[i-1], [c,d]=ridge[i]
 return b+(d-b)*(x-a)/(c-a)
}
const parapet='M'+ridge.map(([x,y])=>x+' '+y).join('L')
export const Epoch=memo(function Epoch({kind,mood}:{kind:string,mood:string}){
 if(['muye','chengpu','changping'].includes(kind))kind='zhanguo'
 if(['sqin','schu','sqi','syan','szhao','swei','shan'].includes(kind))kind=kind==='sqi'||kind==='schu'?'chunqiu':'zhanguo'
 if(['xia','shang','xizhou','chunqiu','zhanguo'].includes(kind)){
  const thatch=kind==='xia'||kind==='shang'
  const war=kind==='zhanguo'
  return <svg className="epoch" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
   {war&&<path fill="#885437" d="M0 180L320 140L660 167L980 130L1200 161V220H0Z"/>}
   {[156,314,812,1010].map((x,i)=><g key={x} transform={'translate('+x+' '+(war?142:177+i%2*15)+') scale('+(i%2?.68:1)+')'}>
    <path fill="#a6794d" d="M-74 0h148l9 13h-166Z"/>
    <path fill="#583129" d="M-54 -36H54V0H-54Z"/>
    {[-54,-36,-18,0,18,36,54].map(k=><path key={k} d={'M'+k+' -36v36'} stroke={thatch?'#c1985b':'#ab4931'} strokeWidth="5"/>)}
    <path fill={thatch?'#c08b47':'#394448'} stroke="#513531" strokeWidth="3" d="M-70 -32L-38 -65H38L70 -32Z"/>
    {Array.from({length:21},(_,j)=><path key={j} stroke={thatch?'#edc583':'#85928a'} strokeWidth="2" d={'M'+(j-10)*3.6+' -62L'+(j-10)*6.3+' -34'}/>)}
    {(war||kind==='chunqiu')&&<><path stroke="#503023" strokeWidth="3" d="M84 0V-101"/><path fill="#a93523" d="M85 -100l48 8 -14 10 16 12 -50 -5Z"/></>}
   </g>)}
  </svg>
 }
 const wall=['qin','ming','wudai'].includes(kind),river=['sui','song','ming','sanguo'].includes(kind)
 return <svg className="epoch" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 {river&&<><path fill="#70979a" d="M0 156Q200 129 460 156T910 148L1200 150V220H0Z"/>
 <g className="ripples">{Array.from({length:28},(_,i)=><path key={i} stroke="#f7e7bc" d={'M'+i*45+' '+(165+i*13%41)+'h32'}/>)}</g></>}
 {['song','sui'].includes(kind)&&[298,939].map(x=><g key={x} transform={'translate('+x+' 168)'}>
  <path d="M-116 0Q0 -98 116 0H74Q0 -65 -74 0Z" fill={kind==='song'?'#924730':'#84796a'} stroke="#604737" strokeWidth="3"/>
  <path d="M-115 -12Q0 -110 115 -12" fill="none" stroke="#6f4934" strokeWidth="3"/>
  {Array.from({length:13},(_,i)=><path key={i} transform={'translate('+((i-6)*18)+' '+(1.2*(i-6)**2-48)+')'} d="M0 1v-18" stroke="#735334" strokeWidth="3"/>)}
 </g>)}
 {kind==='tang'&&[172,872].map(x=><g key={x} transform={'translate('+x+' 158)'}>
  <path d="M0 -101v-31" stroke="#7e572a" strokeWidth="4"/>
  {[4,3,2,1,0].map(i=><Hall key={i} x={0} y={-25-i*20} size={1-i*.107}/>)}
 </g>)}
 {kind==='yuan'&&[432,1040].map(x=><g key={x} transform={'translate('+x+' 174)'}>
  <path fill="#e5d6ad" stroke="#836950" d="M-53 0v-35Q0 -84 53 -35V0Z"/>
  <path stroke="#744837" strokeWidth="5" d="M-53 -32H53M-53 -7H53M-11 -58h22"/>
  <path fill="#684335" d="M-10 0v-26h20V0Z"/>
 </g>)}
 {wall&&<g fill={kind==='qin'?'#413c34':'#8b5541'}>
 <path d={parapet+'V214H0Z'}/>
 {[4,10,18,26,34,42,50,58,66].map(y=><path key={y} transform={'translate(0 '+y+')'} d={parapet} fill="none" stroke={y===4?'#e8c385':'#241b14'} opacity={y===4?.5:.17} strokeWidth={y===4?3:1}/>)}
 {[220,924].map(x=><g key={x} transform={'translate('+x+' '+(crest(x)-3)+')'}>
 <path d="M-33 0H33L41 104H-41Z" stroke="#422d21" strokeWidth="2"/>
 <path fill="#201f1e" d="M-12 81V41a12 12 0 0 1 24 0V81Z"/>
 <path stroke="#d5ac78" strokeWidth="3" d="M-35 1H35M-35 7H35"/>
 <path fill="#f2c681" opacity=".16" d="M-33 0h11l-6 100h-13Z"/>
 </g>)}
 {Array.from({length:60},(_,i)=><rect key={i} x={i*20} y={crest(i*20+6)-7} width="12" height="11"/>)}
 <Hall x={220} y={57}/><Hall x={924} y={64}/>
 </g>}
 {kind==='han'&&[270,430,855,1015].map(x=><g key={x}><path fill="#80604b" d={'M'+x+' 80l-12 105h52L'+(x+27)+' 80Z'}/><Hall x={x+13} y={66} size={.72}/></g>)}
 {['sanguo','yuan'].includes(kind)&&[160,220,300,710,800,870,942].map((x,i)=><g key={x} transform={'translate('+x+' '+(134-i%3*10)+')'}>
 <path fill="#e2c799" stroke="#795338" d="M-37 27L0 -22L37 27Z"/><path fill="#593e2c" d="M-10 27L0 -2L10 27ZM0 -20V-52L25 -43L1 -36Z"/></g>)}
 {kind==='jin'&&Array.from({length:21},(_,i)=><g key={i} transform={'translate('+(i*163%1200)+' 190) rotate('+(i%7*4-12)+')'} fill="#345b43">
 <path d={'M0 0v-'+(80+i%5*21)} stroke="#37533a" strokeWidth="4" strokeDasharray="23 2"/>
 {[-65,-105,-42].map(y=><path key={y} transform={'translate(0 '+y+')'} d="M0 0Q27 -29 49 -10Q26 -13 0 0Q-23 -24 -35 -15Q-21 -16 0 0"/>)}</g>)}
 {['qing','song'].includes(kind)&&[185,262,355,465,754,845,955,1032].map((x,i)=><g key={x}>
 <Hall x={x} y={139+i%2*7} size={kind==='song'?.8:1.3}/>
 {(i===2||i===5)&&<Hall x={x} y={105}/>}</g>)}
 {mood==='market'&&<g className="bazaar">
 {[218,277,337,695,763,825,890,953].map((x,i)=><g key={x} transform={'translate('+x+' '+(166+i%3*4)+')'}>
 <path d="M-23 -7v31M23 -7v31M0 -7v31" stroke="#6d4126" strokeWidth="2"/>
 <path d="M-24 -15H24L32 1H-32Z" fill={i%2?'#a5492d':'#375955'}/>
 <path d="M-21 -15h6L-19 1h-8ZM-3 -15h6V1h-6ZM15 -15h6L27 1h-8Z" fill="#e1b777"/>
 <path d="M-26 13h52v9h-52z" fill="#68452d"/>
 {[-15,-6,6,14].map((v,k)=><circle key={v} cx={v} cy="10" r="4" fill={['#ce6e28','#eeb465','#87955e','#a83e23'][k]}/>)}
 <g className="lantern"><path d="M27 1v20" stroke="#a4682e" strokeWidth="2"/><ellipse cx="27" cy="9" rx="5" ry="7" fill="#c94521"/><ellipse cx="26" cy="9" rx="2" ry="5" fill="#ffb846"/></g>
 </g>)}</g>}
 {(mood==='smoke'||mood==='embers'||kind==='sanguo')&&[240,815,966].map(x=><g key={x} className="plume" opacity=".55" transform={'translate('+x+' 140)'}><path fill="#493b39" d="M-9 0C-59 -48 50 -55 -39 -127C88 -90 -15 -49 11 0Z"/></g>)}
 </svg>
})

export const Travelers=memo(function Travelers({kind,mood}:{kind:string,mood:string}){
 return <svg className="epoch" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 {['ming','song','sui'].includes(kind)&&<g className="ship" transform="translate(810 179)" fill="#5d3725">
 <path d="M-94 -10Q0 2 104 -15L78 11H-65Z"/>
 {[-42,14,56].map(x=><g key={x} transform={'translate('+x+' 0)'}><path d="M0 -4V-93" stroke="#54372d" strokeWidth="3"/><path fill="#eac692" d="M2 -88Q40 -61 32 -21L2 -16Z"/></g>)}</g>}
 {!['rain','smoke','embers','dusk'].includes(mood)&&(['han','tang','yuan'].includes(kind))&&<g className="caravan">{Array.from({length:mood==='market'?12:5},(_,i)=><g key={i} transform={'translate('+(305+i*32+(i%3)*6)+' '+(195+i%3*4)+')'} fill="#533421">
 <circle cy="-13" r="3"/><path d="M-6 0L-3 -10H3L6 0ZM-2 -15L0 -19L6 -15Z"/><path d="M-2 0l-2 5M2 0l2 5" stroke="#533421" strokeWidth="2"/></g>)}</g>}
 </svg>
})

export const Fleet=memo(function Fleet(){
 return <svg aria-hidden="true" className="voyage" viewBox="0 0 440 150">
  {[[65,99,.48],[359,105,.6],[204,128,1]].map(([x,y,s])=>
   <g key={x} transform={'translate('+x+' '+y+') scale('+s+')'}>
    <g className="ship">
     <path d="M-97 -19Q-24 -5 98 -21L77 1Q0 10 -75 1Z" fill="#603826"/>
     <path d="M-90 -13Q0 1 92 -16" stroke="#edb962" strokeWidth="4" fill="none"/>
     <path d="M-78 -17v-15h35v18" fill="#893c27"/><path d="M-85 -32h50l-9 -7h-33Z" fill="#443431"/>
     {[-54,-4,46].map((v,i)=><g key={v} transform={'translate('+v+' -17) scale(1 '+(i===1?1:.7)+')'}>
      <path d="M0 0V-105" stroke="#543429" strokeWidth="3"/>
      <path d="M0 -104l-28 4 28 6" fill="#aa361c"/>
      <path d="M-8 -90L24 -97Q46 -57 30 -13L-8 -6Z" fill="#f5d598" stroke="#87502d" strokeWidth="2"/>
      {[0,1,2,3,4].map(n=><path key={n} d={'M-8 '+(-78+n*16)+'l'+(40+5*Math.sin(n*.7))+' -7'} stroke="#ae7044" strokeWidth="2"/>)}
     </g>)}
     <path d="M-120 6h190m-92 5h131M-73 13h28" stroke="#fff2c9" strokeWidth="2"/>
    </g>
   </g>)}
 </svg>
})
