import {courtFor} from './stateDesign.ts'
import {look} from './looks.ts'
import {useId} from 'react'
import {hipRise,leg} from './motion.ts'

export function Legs({time,purple=false,weight=1}:{time:number,weight?:number,purple?:boolean}){
 return <g stroke="#281b16" strokeLinejoin="round" strokeLinecap="round">
 {[.5,0].map(side=>{
  const {x,lift,tilt,hip,ankle,kneeX,kneeY}=leg(time+side,weight,side?-6:6)
  const color=side?'#281d1c':purple?'#612549':'#48312a'
  return <g key={side} fill={color}>
   <ellipse cx={x+6} cy="176.7" rx={14-lift*.4} ry="1.6" fill="#382115" stroke="none" opacity={.27-lift*.021}/>
   <path d={`M0 ${hip}L${kneeX} ${kneeY}L${x} ${ankle}`} stroke={color} strokeWidth="13" fill="none"/>
   <g transform={`translate(${x} ${176-lift}) rotate(${tilt})`}>
    <path d="M-6 -12L6 -12Q6 -5 14 -5Q19 -5 20 -8Q23 -1 16 0H-6Z"/>
    <path d="M-6 -1H15Q19 -1 21 -4" fill="none" stroke={side?'#88725a':'#dfbd82'} strokeWidth="1.3"/>
    <path d="M-5 -10L5 -8M-4 -7L3 -6" stroke="#ffffff" opacity=".15" fill="none"/>
   </g>
  </g>
 })}
 </g>
}
export function Walker({polity,time,weight=1,empress=false,person='',scope='tang'}:{polity?:string,scope?:string,weight?:number,time:number,empress?:boolean,person?:string}){
 const id=useId()
 const phase=2*Math.PI*time, swing=weight*Math.cos(phase)
 const rise=weight*hipRise(time)
 const trail=Math.sin(phase-.7)*4*weight
 const {colors:baseColors,cap,beard:style,ornament}=look(person)
 const court=courtFor(polity)
 const colors=court?['#'+court.ink,'#'+court.silk,'#'+court.light]:baseColors
 const beard=person==='溥仪'?0:style
 const early=['zhou','qin','chu','hanwang','gengshi','xihan','donghan','xin','sanguo','jin'].includes(scope)
 const silk='url(#'+id+'s)'
 const weave='url(#'+id+'w)'
 return <svg viewBox="-18 0 140 184" aria-hidden="true">
 <defs>
 <linearGradient id={id+'s'} x2="100%" y2="20%">
 {colors.map((c,i)=><stop key={c} offset={i*.5} stopColor={c}/>)}
 </linearGradient>
 <pattern id={id+'w'} width="19" height="19" patternUnits="userSpaceOnUse"><g stroke="#ffeb9e" strokeWidth=".85" fill="none" opacity=".8">
 {ornament===2?<path d="M9 0L18 9L9 18L0 9Z"/>:ornament===1?<circle cx="9" cy="9" r="7"/>:null}<path d="M9 3Q10 8 15 9Q10 10 9 15Q8 10 3 9Q8 8 9 3ZM0 0L3 3M16 16L19 19"/></g></pattern>
 </defs>
 <ellipse cx="54" cy="177" rx={38+Math.abs(swing)*11} ry="4" fill="#55321c" opacity=".32"/>
 <g stroke="#452213" strokeWidth="1.15" strokeLinejoin="round" strokeLinecap="round">
 <g transform="translate(55 0)"><Legs weight={weight} time={time} purple={empress}/></g>
 <g transform={`translate(0 ${rise}) rotate(${swing*1.6} 57 105)`}>
 <path fill={silk} d={`M39 70Q8 107 -12 ${105+trail}Q2 125 29 116L45 105ZM34 96Q9 134 -14 ${141-trail}Q17 158 49 132Z`}/>
 <path fill="#f9dc9a" d={`M36 92Q12 117 -16 ${120-trail}L0 126Q27 121 46 105Z`}/>
 <g transform={`rotate(${swing*1.7} 60 54)`}>
 <path fill="#f4bf8b" d="M46 22L79 25L79 34L84 41L80 43Q80 55 74 55L65 54L63 65L44 58Z"/>
 {empress?<g fill="#211b1c"><path d="M44 51Q8 38 35 20Q20 -1 51 6Q75 0 69 17Q82 18 81 29L63 24L53 39L50 55Z"/><path d="M29 16L70 21M33 12L69 18M57 34V50" stroke="#ecae3e" strokeWidth="3"/><circle cx="54" cy="19" r="5" fill="#d53a25"/></g>:<>
 {scope==='xia'||scope==='shang'?<>
 <path fill="#2f2320" d="M37 43L34 21Q44 9 50 13Q42 1 57 3Q73 3 65 14L80 24L54 29L49 48Z"/>
 <path stroke="#d6ae69" strokeWidth="4" d="M35 26L80 21M43 13H73"/>
 {scope==='shang'&&<path fill="#427269" stroke="#dfb563" strokeWidth="2" d="M38 24L36 6L47 15L55 2L65 13L76 4V20Z"/>}
 </>:scope==='qing'?<>
 <path d="M40 24Q40 10 58 8Q75 9 80 23L87 29H30Z" fill="#a62619"/>
 <path d="M30 25Q54 19 85 23L87 31Q61 28 30 34Z" fill="#1d2530"/>
 <path d="M45 21L58 9L71 19M57 12V18" fill="none" stroke="#e49a4d"/>
 <circle cx="58" cy="6" r="4" fill="#f6c544"/>
 <path d={`M41 31Q26 49 ${40+trail} 78`} fill="none" strokeWidth="5" stroke="#221820"/>
 </>:early?<><path d="M41 34L37 14H76L80 27L55 31L50 48Z" fill="#232028"/>
 <path fill="#362429" d="M25 9L92 5V12L26 17Z"/>
 {[0,1,2].map(i=><path key={i} stroke="#cc9a3e" strokeWidth="2" strokeDasharray="2 1" d={`M${83+i*4} 12l${swing} 21`}/>)}
 </>:<>
 {cap===1?<path fill="#292127" d="M43 17L-12 11L-12 15L43 24Z"/>:<path fill="#332622" d={`M55 23Q21 ${17+trail} -7 ${41+trail}Q23 29 51 33L5 ${53-trail}Q27 53 59 33Z`}/>}
 <path fill="#241e20" d="M39 29Q27 9 46 9Q63 -1 73 14L81 27L60 30L56 40L51 36L49 50L38 42Z"/>
 <path d="M38 28L80 23M51 10L54 25M45 13Q38 15 42 23" stroke="#80634a" fill="none"/>
 {cap===2&&<path fill="#272028" d="M38 22L40 3Q56 -1 73 4L79 24Z"/>}
 <path d="M39 27L79 23" stroke={colors[2]} strokeWidth={cap===1?4:2}/>
 {ornament===2&&<circle fill="#ffe299" cx="67" cy="24" r="3"/>}
 </>}
 {beard===1?<path fill="#3c2721" d="M65 43L78 44L83 47L70 46ZM69 52L78 52L76 60Z"/>:beard>1&&<path fill={beard===3?'#786453':'#372019'} transform={beard===3?'translate(0 -20) scale(1 1.45)':undefined} d="M68 43L80 44L86 49L77 46L83 65L72 59L65 53L59 40L71 51L79 50Z"/>}
 </>}
 <path d="M69 34Q74 31 78 34M72 37H77M74 47H79" fill="none" strokeWidth="1.65"/>
 <path d="M57 35Q50 29 53 39L57 43" fill="#edaf81"/>
 </g>
 <path fill="#752816" d={`M34 100L73 103L${92+swing*5} 153Q47 169 6 155Z`}/>
 <path fill={silk} d={`M47 51Q24 56 31 93L36 101Q28 131 ${4+trail} 149Q35 164 ${94+swing*4} 151L73 99L76 71L62 55Z`}/>
 <path fill={weave} d={`M35 104L73 102L${92+swing*4} 149Q44 161 ${9+trail} 148Z`}/>
 <path d={`M45 105Q38 135 ${19+trail} 149M62 104L${72+swing*5} 151M54 109L51 151`} fill="none" stroke="#894111" opacity=".7"/>
 <path d="M34 100L74 99" stroke="#492719" strokeWidth="9"/>
 <path d="M36 100L73 99" stroke="#efcb75" strokeWidth="5" strokeDasharray={ornament===0?"2 3":ornament===1?"6 4":"11 2"}/>
 <path fill="#fff0c9" d="M43 51Q59 66 68 58L62 53L46 46Z"/>
 <g transform={`rotate(${-6*swing} 48 66)`}>
 <path fill="#edb17a" d="M83 81Q96 75 97 83L87 92Z"/>
 <path fill={silk} d="M35 65Q18 83 31 115Q47 131 80 116L91 93L83 76L62 80Q60 57 46 59"/>
 <path d="M80 77L88 95L77 116" stroke="#83331c" strokeWidth="5" fill="none"/>
 <path d="M38 73Q51 98 76 88M29 86Q44 112 67 106" fill="none" stroke="#95451a"/>
 <circle cx="47" cy="76" r="10" fill={weave} stroke="#ffe295" strokeWidth="2"/>
 </g></g></g></svg>
}
