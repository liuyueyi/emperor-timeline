import {boundaryAt,type Outline} from './boundary.ts'
import {Connections} from './World.tsx'
import {useState,useEffect,useMemo,memo} from 'react'
import {dateText,rulerTitle,allReigns,tickOf} from './centuries.ts'
import type {Emperor,Entity,Place,Route,Biography} from './history.ts'
import {look} from './looks.ts'

type Props={tab:number,year:number,current?:Emperor,data:{roster:Emperor[],people:import('./history.ts').Person[],events:Entity[],markers:Place[],routes:Entity[],biographies:Biography[]},read:(row:Entity)=>void,go:(year:number,id?:string)=>void}
type Point=[number,number]
const project=([x,y]:Point)=>[(x-66)*8,(58-y)*10]
const points=(path:Point[])=>path.map(p=>project(p).join(',')).join(' ')
const Geography=memo(function Geography(){
 const [base,setBase]=useState<{land:Point[][],rivers:{pts:Point[]}[]}>()
 useEffect(()=>{Promise.all(['base.json','water.json'].map(url=>fetch(import.meta.env.BASE_URL+url).then(r=>r.json()))).then(([b,w])=>setBase({land:b.land,rivers:w.rivers})).catch(()=>{})},[])
 return <g>{base?.land.map((ring,i)=><polygon key={i} points={points(ring)} fill="#f5e6c7" stroke="#ab9974"/>)}{base?.rivers.map((r,i)=><polyline key={i} points={points(r.pts)} stroke="#87adac" strokeWidth=".85" fill="none"/>)}</g>
})
function Atlas({year,data,read,go}:Props){
 const [date,pick]=useState(year)
 const [regions,setRegions]=useState<Outline[]>([])
 const [visible,toggle]=useState(true)
 const snapshot=boundaryAt(date)
 const outline=regions.find(r=>r.key===snapshot?.[2])
 useEffect(()=>{fetch(import.meta.env.BASE_URL+'outlines.json').then(r=>r.json()).then(setRegions).catch(()=>setRegions([]))},[])
 const [query,filter]=useState('')
 const dates=useMemo(()=>[...new Set([...data.markers,...data.routes].map(a=>a.year!).filter(y=>y>=-221&&y<=1912))].sort((a,b)=>a-b),[data])
 const pins=data.markers.filter(a=>a.year===date&&a.longitude!=null&&a.latitude!=null)
 const paths=(data.routes as Route[]).filter(a=>a.year===date)
 const coords=[...(visible&&outline?outline.rings.flat():[]),...pins.map(p=>[p.longitude!,p.latitude!] as Point),...paths.flatMap(r=>r.coordinates)].map(project)
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
 const box=coords.length?Math.max(140,Math.max(...xs)-Math.min(...xs)+56,(Math.max(...ys)-Math.min(...ys)+52)*1.55):656
 const x=coords.length?(Math.max(...xs)+Math.min(...xs)-box)/2:0
 const y=coords.length?(Math.max(...ys)+Math.min(...ys)-box/1.55)/2:0
 const prev=dates.filter(t=>t<date).at(-1),next=dates.find(t=>t>date)
 const records=[...data.markers,...data.routes].filter(a=>query?[a.title,(a as Place).historicalName,(a as Place).modernName,dateText(a.year)].join(' ').includes(query):a.year===date)
 return <>
 <div className="map-nav"><button disabled={!prev} onClick={()=>pick(prev!)}>‹ 上一纪年</button><b>{dateText(date)} 年</b><button disabled={!next} onClick={()=>pick(next!)}>下一纪年 ›</button></div>
 <svg className="geo" viewBox={[x,y,box,box/1.55].join(' ')} aria-label="事件地点与路线示意">
 <Geography/>
 {visible&&outline?.rings.map((ring,i)=><polygon key={i} points={points(ring)} stroke="#85542f" strokeWidth=".8" fill={['#b76029','#48918a','#daa04c'][i%3]} fillOpacity=".31"/>) }
 {paths.map(r=><polyline key={r.id} points={points(r.coordinates)} stroke="#ad5329" strokeWidth={box*.007} fill="none" strokeDasharray={box*.014} />)}
 {paths.flatMap(r=>r.coordinates.map((p,i)=><circle key={r.id+i} cx={project(p)[0]} cy={project(p)[1]} r={box*.008} fill="#ac5329"/>))}
 {paths.map(r=>{
  const last=r.coordinates.at(-1)
  const stops=r.raw.points as {name?:string}[]|undefined
  const label=stops?.at(-1)?.name
  if(!last||!label||pins.some(p=>p.historicalName===label))return null
  const [a,b]=project(last)
  return <text key={r.id} x={a} y={b+box*.048} fontSize={box*.032} textAnchor="middle" fill="#672e18" stroke="#fff5df" strokeWidth={box*.009} paintOrder="stroke">{label}</text>
 })}
 {pins.map((p,i)=>{
  const [a,b]=project([p.longitude!,p.latitude!])
  return <g key={p.id} onClick={()=>read(data.events.find(e=>e.sourceId===p.sourceId)??p)} style={{cursor:'pointer'}}>
   <circle cx={a} cy={b} r={box*.017} fill="#96351d" stroke="#fff8e8" strokeWidth={box*.005}/>
   <text x={a} y={b+(i%2?1:-1)*box*.04} fontSize={box*.034} textAnchor="middle" fill="#622c16" stroke="#fff5df" strokeWidth={box*.009} paintOrder="stroke">{p.historicalName}</text>
  </g>})}
 </svg>
 {paths.map(r=><button className="entry" key={r.id} onClick={()=>read(r)}>{(r.raw.points as {name:string}[]|undefined)?.map(p=>p.name).join(" → ")}</button>)}
 {outline?<><button className="read" aria-pressed={visible} onClick={()=>toggle(v=>!v)}>{visible?'隐藏':'显示'}疆域 · {snapshot?.[3]}</button><p>代表时期示意，非当年实测。{outline.source}</p></>:<p>该年暂无可用疆域图。</p>}
 <small>Natural Earth 陆地与水系 · 朱点为事件，虚线为路线示意，不表示疆域。</small>
 {!paths.length&&!pins.length&&<p>本年没有可绘制的地点。可切换到相邻有记录的年份。</p>}
 <button className="read" onClick={()=>go(date)}>在长卷定位 {dateText(date)} 年 →</button>
 <input className="filter" placeholder="跨年搜索地名、事件、路线" value={query} onChange={e=>filter(e.target.value)}/>
 {records.map(r=><div key={r.id} className="map-record">
 <button onClick={()=>read(r)}>{dateText(r.year)} · {'coordinates' in r?'路线':(r as Place).historicalName}　{r.title}</button>
 {r.year!==date?<button onClick={()=>{pick(r.year!);filter('')}}>看图</button>:data.events.filter(e=>e.sourceId&&e.sourceId===r.sourceId).map(e=><button key={e.id} onClick={()=>read(e)}>事件 →</button>)}
 </div>)}
 </>
}
const nameOf=(p:Emperor)=>rulerTitle(p)+' '+p.name
export function Explore(props:Props){
 const {tab,current,data,read,go}=props
 const roster=useMemo(()=>[...data.roster].sort((a,b)=>a.year!-b.year!),[data])
 const [left,setLeft]=useState(current?.id??roster[0].id)
 const [right,setRight]=useState(roster.find(p=>p.name==='李世民'&&p.id!==left)?.id??roster.find(p=>p.name==='李隆基')!.id)
 const a=roster.find(p=>p.id===left)!,b=roster.find(p=>p.id===right)!
 const options=(value:string,set:(v:string)=>void,except?:string)=><select aria-label={set===setLeft?'选择帝王':'选择对比帝王'} value={value} onChange={e=>set(e.target.value)}>{roster.map(r=><option key={r.id} value={r.id} disabled={r.id===except}>{nameOf(r)}</option>)}</select>
 if(tab===3)return <Atlas {...props}/>
 if(tab===9){
  const edges=(a.raw.people??[]) as {name:string,role?:string,note?:string}[]
  const matches=(name:string)=>[...roster,...data.people].filter(p=>p.dynastyId===a.dynastyId&&'name' in p&&p.name===name)
  const related=roster.filter(r=>r.dynastyId===a.dynastyId&&r.id!==a.id&&Array.isArray(r.raw.people)&&r.raw.people.some(p=>p.name===a.name))
  return <>{options(left,setLeft)}
  <Connections p={a} data={data} read={read}/>
  <div className="kin"><button onClick={()=>read(a)}>{a.name}<small>{rulerTitle(a)}</small></button>
  <div>{edges.map((p,i)=><button key={i} onClick={()=>document.getElementById('kin-'+i)?.scrollIntoView({block:'center'})}>{p.name}<small>{p.role}</small></button>)}</div></div>
  <small>来自人物档案。同朝同名的候选档案可进一步查看。</small>
  {edges.map((p,i)=><section key={i} id={'kin-'+i}><h3>{p.name} · {p.role}</h3>{p.note&&<p>{p.note}</p>}{matches(p.name).map(r=><button className="entry" key={r.id} onClick={()=>'biographyIds' in r?setLeft(r.id):read(r)}>{'biographyIds' in r?'展开关系':'阅读人物'} · {r.title} →</button>)}</section>)}
  <h3>其他提及{a.name}的帝王档案</h3>
  {related.map(r=><button className="entry" key={r.id} onClick={()=>setLeft(r.id)}>{nameOf(r)} →</button>)}
  {!edges.length&&!related.length&&<p>暂未收录相关人物。</p>}</>
 }
 const runs=allReigns(roster)
 const rows:[string,(p:Emperor)=>string][]=[
 ['在位',p=>runs.filter(r=>r.id===p.id).map(r=>r.rawDate).join('、')],
 ['在位年差',p=>runs.filter(r=>r.id===p.id).reduce((n,r)=>n+tickOf(r.endYear)-tickOf(r.year),0)+' 年'],
 ['生卒',p=>dateText(p.birthYear)+' — '+dateText(p.deathYear)+(typeof p.raw.alternateDeath==='number'?' 或 '+dateText(p.raw.alternateDeath):'')],
 ['年号',p=>(p.raw.eraName as string[]).join('、')||'未列'],
 ['关联人物',p=>Array.isArray(p.raw.people)?p.raw.people.map(r=>r.name).join('、')||'未列':'未列'],
 ['生平记录',p=>String(p.biographyIds.length)],
 ['关联疑案',p=>String(p.caseIds.length)],
 ['史事',p=>(p.raw.majorEvents as string[]|undefined)?.slice(0,3).join('、')||'未列'],
 ['简介',p=>String(p.raw.intro??p.description??'未列')]]
 return <><div className="versus">{options(left,setLeft,right)}{options(right,setRight,left)}</div>
 <table className="compare"><thead><tr><th>帝王</th>{[a,b].map(r=><th key={r.id}><button onClick={()=>read(r)} style={{color:look(r.name).colors[0]}}>{r.name} ↗</button></th>)}</tr></thead>
 <tbody>{rows.map(([label,fn])=><tr key={label}><th>{label}</th><td>{fn(a)}</td><td>{fn(b)}</td></tr>)}</tbody></table>
 <small>年差按各段起止年相减后相加，不含零年。记录数反映收录情况。生卒异说详见档案。</small>
 <div className="versus">{[a,b].map(r=><button key={r.id} onClick={()=>go(r.year!,r.id)}>定位 {r.name} →</button>)}</div></>
}
