import {memo} from 'react'

export function landscape(scope:string){
 if(['donghan','xihan','xin','hanwang','gengshi','chu'].includes(scope))return 'han'
 if(['jin','liusong','nanqi','liang','chen','beiwei','dongwei','xiwei','beizhou','beiqi'].includes(scope))return 'jin'
 if(['liao','jurchen','xixia'].includes(scope))return 'yuan'
 if(scope==='sui')return 'tang'
 return scope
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
export const Epoch=memo(function Epoch({kind,mood}:{kind:string,mood:string}){
 const wall=kind==='qin'||kind==='ming',river=['song','ming','sanguo'].includes(kind)
 return <svg className="epoch" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 {river&&<><path fill="#70979a" d="M0 156Q200 129 460 156T910 148L1200 150V220H0Z"/>
 <g className="ripples">{Array.from({length:28},(_,i)=><path key={i} stroke="#f7e7bc" d={'M'+i*45+' '+(165+i*13%41)+'h32'}/>)}</g></>}
 {wall&&<g fill={kind==='qin'?'#413c34':'#8b5541'}>
 <path d="M0 132L221 89L427 149L680 114L928 95L1200 132V184H0Z"/>
 {Array.from({length:60},(_,i)=><rect key={i} x={i*20} y={i<11?125-i*4:i<22?82+(i-11)*5.4:i<46?141-(i-22)*2.2:88+(i-46)*2.7} width="12" height="10"/>)}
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
 {['ming','song'].includes(kind)&&<g className="ship" transform="translate(810 179)" fill="#5d3725">
 <path d="M-94 -10Q0 2 104 -15L78 11H-65Z"/>
 {[-42,14,56].map(x=><g key={x} transform={'translate('+x+' 0)'}><path d="M0 -4V-93" stroke="#54372d" strokeWidth="3"/><path fill="#eac692" d="M2 -88Q40 -61 32 -21L2 -16Z"/></g>)}</g>}
 {!['rain','smoke','embers','dusk'].includes(mood)&&(['han','tang','yuan'].includes(kind))&&<g className="caravan">{Array.from({length:mood==='market'?12:5},(_,i)=><g key={i} transform={'translate('+(305+i*32+(i%3)*6)+' '+(195+i%3*4)+')'} fill="#533421">
 <circle cy="-13" r="3"/><path d="M-6 0L-3 -10H3L6 0ZM-2 -15L0 -19L6 -15Z"/><path d="M-2 0l-2 5M2 0l2 5" stroke="#533421" strokeWidth="2"/></g>)}</g>}
 </svg>
})
