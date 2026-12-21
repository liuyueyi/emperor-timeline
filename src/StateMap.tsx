import {courts} from './stateDesign.ts'
import type {stateMap,Point} from './stateMapData.ts'
// Label offsets in projected map units keep adjacent seats legible.
const offsets:Record<string,Point>={
 杞:[16,-10],莒:[24,-3],邾:[31,6],滕:[29,14],薛:[20,20],陈:[-9,12],
 蔡:[-29,10],许:[-13,5],曹:[-8,-20],曲沃:[-11,-8],中山:[-5,-10],
 小邾:[29,21],虞:[-18,-9],虢:[-18,3],弦:[10,11],唐:[-12,15],沈:[10,10],胡:[17,6],郑:[-2,12],鲁:[11,-4],晋:[-9,-6],卫:[5,-9],齐:[12,5],赵:[-6,-7],燕:[7,0]
}
export function StateLayer({map,project,choose}:{map:NonNullable<ReturnType<typeof stateMap>>,project:(p:Point)=>Point,choose:(state:string)=>void}){
 return <g className="state-layer">{map.regions.map(([state,center,ring],i)=>{
  const [x,y]=project(center)
  const color=courts[state]?.silk??({周:'b78928',吴:'4c8061',越:'587f97',晋:'a75736',鲁:'677a43',卫:'af6649',宋:'9b5781',郑:'64457f'} as Record<string,string>)[state]
  return <g key={i} onClick={()=>choose(state)} style={{cursor:'pointer'}}>
   <title>{state} · 前{-map.year}年</title>
   <polygon points={ring.map(p=>project(p).join(',')).join(' ')} fill={'#'+color} fillOpacity=".46" stroke={'#'+color} strokeWidth=".55" strokeDasharray="2 1"/>
   {(state!=='秦'||ring.length>5)&&<text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={ring.length>5?7.8:5.8} fontWeight="bold" fill="#392414" stroke="#fff7df" paintOrder="stroke" strokeWidth="1">{state}</text>}
  </g>
 })}{map.sites.map(({name,point})=>{
  const [x,y]=project(point)
  const [dx,dy]=name==='齐'&&point[0]>119?[14,-6]:offsets[name]??[0,-6]
  return <g key={name+point.join()} transform={'translate('+x+' '+y+')'} onClick={()=>choose(name)} style={{cursor:'pointer'}}>
   <title>{name} · 前{-map.year}年 · 活动区域示意</title>
   <path d={'M0 0 L'+dx+' '+dy} stroke="#fcf2d9" strokeWidth="1.1" pointerEvents="none"/>
   <path d={'M0 0 L'+dx+' '+dy} stroke="#795034" strokeWidth=".45" pointerEvents="none"/>
   <circle r="1.4" fill="#763e26" stroke="#fff4dc" strokeWidth=".45"/>
   <rect x={dx-(name.length===1?5:8)} y={dy-4.45} width={name.length===1?10:16} height="8.9" rx="2" fill="#fff5de" stroke="#9c744b" strokeWidth=".45"/>
   <text x={dx} y={dy+.4} dominantBaseline="central" textAnchor="middle" fontSize="6.7" fill="#572a18" stroke="#fff7df" strokeWidth="1" paintOrder="stroke">{name}</text>
  </g>
 })}{map.changes.map(({place,owner,point,year})=>{
  const [x,y]=project(point)
  return <g key={place} onClick={()=>choose(owner)} style={{cursor:'pointer'}}>
   <title>{place} · 前{-year}年后归{owner}</title>
   <rect x={x-1.6} y={y-1.6} width="3.2" height="3.2" fill={'#'+(courts[owner]?.silk??'804927')} stroke="#ffefc6" strokeWidth=".5"/>
  </g>
 })}</g>
}
