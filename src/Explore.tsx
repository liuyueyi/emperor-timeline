import {maps,stateMap} from './stateMapData.ts'
import {StateLayer} from './StateMap.tsx'
import {earliestYear,earliestTick} from './range.ts'
import {snapshots,boundaryAt,type Outline} from './boundary.ts'
import {names} from './world.ts'
import {Family} from './Family.tsx'
import {Connections} from './World.tsx'
import {useRef,useState,useEffect,useMemo,memo} from 'react'
import {calendar,dateText,rulerTitle,allReigns,tickOf} from './centuries.ts'
import type {Emperor,Entity,Place,Route,Biography} from './history.ts'
import {look} from './looks.ts'

type Props={tab:number,year:number,current?:Emperor,data:{roster:Emperor[],people:import('./history.ts').Person[],events:Entity[],markers:Place[],routes:Entity[],biographies:Biography[]},read:(row:Entity)=>void,go:(year:number,id?:string)=>void}
type Point=[number,number]
const project=([x,y]:Point):Point=>[(x-66)*8,(58-y)*10]
const points=(path:Point[])=>path.map(p=>project(p).join(',')).join(' ')
const Geography=memo(function Geography(){
 const [base,setBase]=useState<{land:Point[][],rivers:{pts:Point[]}[]}>()
 useEffect(()=>{Promise.all(['base.json','water.json'].map(url=>fetch(import.meta.env.BASE_URL+url).then(r=>r.json()))).then(([b,w])=>setBase({land:b.land,rivers:w.rivers})).catch(()=>{})},[])
 return <g>{base?.land.map((ring,i)=><polygon key={i} points={points(ring)} fill="#f5e6c7" stroke="#ab9974"/>)}{base?.rivers.map((r,i)=><polyline key={i} points={points(r.pts)} stroke="#87adac" strokeWidth=".85" fill="none"/>)}</g>
})
// Select by period even when the selected year has no surviving map record.
const earlyMaps:[number,number,string][]=[
 [-2080,-1601,'夏与治水传说'],[-1600,-1047,'商'],[-1046,-771,'西周'],[-770,-476,'春秋'],[-475,-222,'战国']
]
function Atlas({year,data,read,go}:Props){
 const [date,setDate]=useState(year)
 const [zoom,magnify]=useState(1)
 const [pan,move]=useState([0,0])
 const drag=useRef<number[]>([])
 const moved=useRef(false)
 function reset(){move([0,0]);magnify(1)}
 function pick(y:number){setDate(y);reset()}
 const reigns=useMemo(()=>allReigns(data.roster),[data.roster])
 const contemporaries=reigns.filter(r=>r.year<=date&&date<=r.endYear)
 const entries=data.events.filter(e=>e.year===date)
 const limit=(n:number)=>Math.max(-.5+.5/zoom,Math.min(.5-.5/zoom,n))
 const [regions,setRegions]=useState<Outline[]>([])
 const [visible,toggle]=useState(true)
 const snapshot=boundaryAt(date)
 const outline=regions.find(r=>r.key===snapshot?.[2])
 useEffect(()=>{fetch(import.meta.env.BASE_URL+'outlines.json').then(r=>r.json()).then(setRegions).catch(()=>setRegions([]))},[])
 const [query,filter]=useState('')
 const dates=useMemo(()=>[...new Set([...data.markers,...data.routes].map(a=>a.year!).filter(y=>y>=earliestYear&&y<=1912))].sort((a,b)=>a-b),[data])
 const era=earlyMaps.find(([start,end])=>date>=start&&date<=end)
 const map=stateMap(date)
 const [missing,setMissing]=useState('')
 useEffect(()=>setMissing(''),[date])
 const [territory,setTerritory]=useState(true)
 const [allPins,setAllPins]=useState(false)
 const context=era&&visible&&(!map||allPins)?data.markers.filter(p=>p.year!>=era[0]&&p.year!<=era[1]&&p.year!==date&&p.longitude!=null&&p.latitude!=null):[]
 const pins=data.markers.filter(a=>a.year===date&&a.longitude!=null&&a.latitude!=null)
 const paths=(data.routes as Route[]).filter(a=>a.year===date)
 const coords=[...(map&&territory?map.regions.flatMap(r=>r[2]).concat(map.sites.map(s=>s.point)):[]),...(visible&&outline?outline.rings.flat():[]),...[...pins,...context].map(p=>[p.longitude!,p.latitude!] as Point),...paths.flatMap(r=>r.coordinates)].map(project)
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
 const margin=map&&territory?14:52
 const box=coords.length?Math.max(140,Math.max(...xs)-Math.min(...xs)+margin+4,(Math.max(...ys)-Math.min(...ys)+margin)*1.55):656
 const x=coords.length?(Math.max(...xs)+Math.min(...xs)-box)/2:0
 const y=coords.length?(Math.max(...ys)+Math.min(...ys)-box/1.55)/2:0
 const unit=box/zoom
 const prev=map&&date> -770?date-1:dates.filter(t=>t<date).at(-1),next=map&&date< -222?date+1:dates.find(t=>t>date)
 const records=[...data.markers,...data.routes].filter(a=>query?[a.title,(a as Place).historicalName,(a as Place).modernName,dateText(a.year)].join(' ').includes(query):a.year===date)
 return <>
 <div className="map-nav"><button disabled={!prev} onClick={()=>pick(prev!)}>‹ {map?'上一年':'上一纪年'}</button><b>{date< -841?"约":""}{dateText(date)} 年</b><button disabled={!next} onClick={()=>pick(next!)}>{map?'下一年':'下一纪年'} ›</button></div>
 <input className="atlas-years" type="range" min={earliestTick} max={1912} aria-label="舆图年份" aria-valuetext={dateText(date)+'年'} value={tickOf(date)} onChange={e=>pick(calendar(Number(e.target.value)))}/>
 <div className="atlas-actions">
  <select aria-label="代表时期" value={era?.[2]??snapshot?.[2]??''} onChange={e=>pick([...earlyMaps,...snapshots].find(s=>s[2]===e.target.value)![0])}>
   <option disabled value="">选择时期</option>
   {earlyMaps.map(([start,,name])=><option key={name} value={name}>{dateText(start)} · {name}</option>)}
   {[...snapshots].sort((a,b)=>a[0]-b[0]).map(([start,,key,title])=><option key={key} value={key}>{dateText(start)} · {title}</option>)}
  </select>
  <button aria-label="缩小舆图" disabled={zoom===1} onClick={()=>{move([0,0]);magnify(zoom/2)}}>−</button>
  <button onClick={reset} title="恢复全图">{zoom}×</button>
  <button aria-label="放大舆图" disabled={zoom>=8} onClick={()=>magnify(zoom*2)}>＋</button>
 </div>
 {map&&<div className="state-bar">
  {maps.map(m=><button key={m.year} aria-pressed={date===m.year&&territory} onClick={()=>{pick(m.year);setTerritory(true)}}>约前{-m.year}年</button>)}
  <button onClick={()=>setTerritory(!territory)}>{territory?'隐藏':'显示'}范围</button>
  <button aria-pressed={allPins} onClick={()=>setAllPins(!allPins)}>同期地点</button>
  {territory&&<div className="transfer-years">
    <button disabled={map.previous==null} onClick={()=>map.previous!=null&&pick(map.previous)}>‹ 上次易手</button>
    <span>{map.adjacent.length?map.adjacent.map(t=>t.place+'归'+t.owner).join('、'):'本年暂无城邑易手记录'}</span>
    <button disabled={map.next==null} onClick={()=>map.next!=null&&pick(map.next)}>下次易手 ›</button>
  </div>}
  <small>前{-date}年 · 依约前{-map.reference}年底图及兼并纪年示意，次年计入。方点为易手城邑，圆点为活动区域，缺载沿用底图，非精确国界。点国名查看当年君主。<a href={map.url} target="_blank" rel="noreferrer">参考图 ↗</a>　<a href={"https://zh.wikisource.org/zh-hans/史記/卷0"+(date< -475?14:15)} target="_blank" rel="noreferrer">史记年表 ↗</a></small>
 </div>}
 <svg className="geo" data-zoom={zoom}
  viewBox={[x+box*(.5-.5/zoom+pan[0]),y+box/1.55*(.5-.5/zoom+pan[1]),box/zoom,box/1.55/zoom].join(' ')}
  onPointerDown={e=>{moved.current=false;drag.current=[e.clientX,e.clientY,...pan]}}
  onPointerMove={e=>{
   if(!e.buttons||zoom===1||!drag.current.length)return
   const [a,b,u,v]=drag.current
   if(!moved.current&&Math.hypot(a-e.clientX,b-e.clientY)<4)return
   moved.current=true
   e.currentTarget.setPointerCapture(e.pointerId)
   const bounds=e.currentTarget.getBoundingClientRect()
   move([limit(u+(a-e.clientX)/bounds.width/zoom),limit(v+(b-e.clientY)/bounds.height/zoom)])
  }}
  onPointerUp={()=>{drag.current=[]}} onPointerCancel={()=>{drag.current=[]}}
  onClickCapture={e=>{if(moved.current)e.stopPropagation()}}
  aria-label="事件地点与路线示意">
 <Geography/>
 {map&&territory&&<StateLayer map={map} project={project} choose={name=>{
  const r=reigns.find(r=>(name==='周'?r.polityName==='东周':r.raw.state===name)&&r.year<=map.year&&map.year<=r.endYear)
  if(r)go(map.year,r.id)
  else setMissing(name+' · 当年君主归属待考')
 }}/>}

 {visible&&outline?.rings.map((ring,i)=><polygon key={i} points={points(ring)} stroke="#85542f" strokeWidth=".8" fill="#b76029" fillOpacity=".31"/>) }
 {context.map(p=>{
  const [cx,cy]=project([p.longitude!,p.latitude!])
  return <circle key={p.id} cx={cx} cy={cy} r={unit*.012} fill="#37736d" stroke="#fff8e8" strokeWidth={unit*.003} onClick={()=>pick(p.year!)} style={{cursor:'pointer'}}><title>{p.historicalName} · {dateText(p.year)} {p.title}</title></circle>
 })}
 {paths.map(r=><polyline key={r.id} points={points(r.coordinates)} stroke="#ad5329" strokeWidth={unit*.007} fill="none" strokeDasharray={unit*.014} />)}
 {paths.flatMap(r=>r.coordinates.map((p,i)=><circle key={r.id+i} cx={project(p)[0]} cy={project(p)[1]} r={unit*.008} fill="#ac5329"/>))}
 {paths.map(r=>{
  const last=r.coordinates.at(-1)
  const stops=r.raw.points as {name?:string}[]|undefined
  const label=stops?.at(-1)?.name
  if(!last||!label||pins.some(p=>p.historicalName===label))return null
  const [a,b]=project(last)
  return <text key={r.id} x={a} y={b+unit*.048} fontSize={unit*.032} textAnchor="middle" fill="#672e18" stroke="#fff5df" strokeWidth={unit*.009} paintOrder="stroke">{label}</text>
 })}
 {pins.map((p,i)=>{
  const [a,b]=project([p.longitude!,p.latitude!])
  return <g key={p.id} onClick={()=>read(data.events.find(e=>e.sourceId===p.sourceId)??p)} style={{cursor:'pointer'}}>
   <circle cx={a} cy={b} r={unit*(map&&territory?.01:.017)} fill="#96351d" stroke="#fff8e8" strokeWidth={unit*.005}/>
   {map&&territory?<title>{p.historicalName} · {p.title}</title>:<text x={a} y={b+(i%2?1:-1)*unit*.04} fontSize={unit*.034} textAnchor="middle" fill="#622c16" stroke="#fff5df" strokeWidth={unit*.009} paintOrder="stroke">{p.historicalName}</text>}
  </g>})}
 </svg>
 {map&&missing&&<p role="status">{missing}</p>}
 <div className="atlas-links">
  {map&&territory&&map.changes.filter(c=>c.year===date-1).map(c=><b key={c.place}>{c.place}归{c.owner} · 前{-c.year}年</b>)}
  {map&&territory&&pins.map(p=><button key={p.id} onClick={()=>read(p)}>● {p.historicalName} · {p.title}</button>)}
  {contemporaries.map(r=><button key={r.id+r.year} onClick={()=>go(date,r.id)}>{r.polityName??r.title} · {r.name} ↗</button>)}
  {entries.map(e=><button className="atlas-event" key={e.id} onClick={()=>read(e)}>{e.title}</button>)}
 </div>
 {paths.map(r=><button className="entry" key={r.id} onClick={()=>read(r)}>{(r.raw.points as {name:string}[]|undefined)?.map(p=>p.name).join(" → ")}</button>)}
 {outline?<><button className="read" aria-pressed={visible} onClick={()=>{reset();toggle(v=>!v)}}>{visible?'隐藏':'显示'}疆域 · {snapshot?.[3]}</button><p>代表时期示意，非当年实测。{outline.source}</p></>:map?null:era?<><button className="read" aria-pressed={visible} onClick={()=>{reset();toggle(v=>!v)}}>{visible?'隐藏':'显示'}{era[2]}同期地点</button>
 <p>青点为本时期其他年份的事件地点，点击可切换年份。古地名位置仅供参考，暂无可靠疆界图。</p>
 {context.map(p=><button className="atlas-event" key={p.id} onClick={()=>pick(p.year!)}>{p.historicalName} · {dateText(p.year)}年</button>)}</>:<p>该年暂无可用疆域图。</p>}
 <small>Natural Earth 陆地与水系 · 朱点为事件，虚线为路线示意，不表示疆域。</small>
 {!context.length&&!paths.length&&!pins.length&&<p>本年没有可绘制的地点。可切换到相邻有记录的年份。</p>}
 <button className="read" onClick={()=>go(date)}>在长卷定位 {dateText(date)} 年 →</button>
 <input className="filter" placeholder="跨年搜索地名、事件、路线" value={query} onChange={e=>filter(e.target.value)}/>
 {records.map(r=><div key={r.id} className="map-record">
 <button onClick={()=>read(r)}>{dateText(r.year)} · {'coordinates' in r?'路线':(r as Place).historicalName}　{r.title}</button>
 {r.year!==date?<button onClick={()=>{pick(r.year!);filter('')}}>看图</button>:data.events.filter(e=>e.sourceId&&e.sourceId===r.sourceId).map(e=><button key={e.id} onClick={()=>read(e)}>事件 →</button>)}
 </div>)}
 </>
}
const nameOf=(p:Emperor)=>rulerTitle(p)+(rulerTitle(p).endsWith(p.name)?'':' '+p.name)+(p.raw.state?' · '+dateText(p.year):'')
export function Explore(props:Props){
 const {tab,current,data,read,go}=props
 const roster=useMemo(()=>[...data.roster].sort((a,b)=>a.year!-b.year!),[data])
 const [network,filterNetwork]=useState({id:'',kind:'全部',query:''})
 const [left,setLeft]=useState(current?.id??roster[0].id)
 const [right,setRight]=useState(roster.find(p=>p.name==='李世民'&&p.id!==left)?.id??roster.find(p=>p.name==='李隆基')!.id)
 const a=roster.find(p=>p.id===left)!,b=roster.find(p=>p.id===right)!
 const options=(value:string,set:(v:string)=>void,except?:string)=><select aria-label={set===setLeft?'选择帝王':'选择对比帝王'} value={value} onChange={e=>set(e.target.value)}>{roster.map(r=><option key={r.id} value={r.id} disabled={r.id===except}>{nameOf(r)}</option>)}</select>
 if(tab===3)return <Atlas {...props}/>
 if(tab===9){
  const contacts=((a.raw.people??[]) as {name:string,role?:string,relation?:string,note?:string}[]).map(p=>({...p,role:p.role??p.relation}))
  const {kind,query}=network.id===a.id?network:{kind:'全部',query:''}
  function category(role=''){
   if(/皇后|太后|妃|嫔|妻|夫人|皇子|太子|公主|皇兄|皇弟|父亲|母亲/.test(role))return '皇室亲属'
   if(/将军|大将|名将|统帅|提督|元帅|都督|节度使|武将/.test(role))return '军事人物'
   if(/丞相|宰相|尚书|侍郎|大臣|大夫|御史|中书令|首辅|谋士|大学士/.test(role))return '文臣谋士'
   return '其他'
  }
  const groups=[...new Set(contacts.map(p=>category(p.role)))]
  const edges=contacts.filter(p=>(kind==='全部'||category(p.role)===kind)&&[p.name,p.role,p.note].join(' ').includes(query.trim()))
  const matches=(name:string)=>[...roster,...data.people].filter(p=>p.scope===a.scope&&names(p).includes(name))
  const related=roster.filter(r=>r.dynastyId===a.dynastyId&&r.id!==a.id&&Array.isArray(r.raw.people)&&r.raw.people.some(p=>p.name===a.name))
  return <>{options(left,setLeft)}
  <Family a={a} roster={roster} people={data.people} read={read} go={go} select={setLeft}>
  <Connections p={a} data={data} read={read}/>
  {contacts.length>0&&<div className="contacts">
   <h3>档案人物 · {edges.length} / {contacts.length}</h3>
   <input className="filter" value={query} aria-label="筛选档案人物" placeholder="查姓名、身份或事迹" onChange={e=>filterNetwork({id:a.id,kind,query:e.target.value})}/>
   {['全部',...groups].map(g=><button key={g} aria-pressed={kind===g} onClick={()=>filterNetwork({id:a.id,query,kind:g})}>{g}</button>)}
   {!edges.length&&<p>未找到符合条件的人物。</p>}
  </div>}
  <div className="kin"><button onClick={()=>read(a)}>{a.name}<small>{rulerTitle(a)}</small></button>
  <div>{edges.map((p,i)=><button key={i} onClick={()=>document.getElementById('kin-'+i)?.scrollIntoView({block:'center'})}>{p.name}<small>{p.role}</small></button>)}</div></div>
  <small>来自人物档案。同朝同名的候选档案可进一步查看。</small>
  {edges.map((p,i)=><section key={i} id={'kin-'+i}><h3>{p.name} · {p.role}</h3>{p.note&&<p>{p.note}</p>}{matches(p.name).map(r=><button className="entry" key={r.id} onClick={()=>'biographyIds' in r?setLeft(r.id):read(r)}>{'biographyIds' in r?'展开关系':'阅读人物'} · {r.title} →</button>)}</section>)}
  <h3>其他提及{a.name}的帝王档案</h3>
  {related.map(r=><button className="entry" key={r.id} onClick={()=>setLeft(r.id)}>{nameOf(r)} →</button>)}
  {!contacts.length&&!related.length&&<p>暂未收录相关人物。</p>}</Family></>
 }
 const runs=allReigns(roster)
 const rows:[string,(p:Emperor)=>string][]=[
 ['在位',p=>p.raw.attested?'见载于'+dateText(p.year)+'年':runs.filter(r=>r.id===p.id).map(r=>r.rawDate).join('、')],
 ['在位年差',p=>p.approx||p.raw.attested?'年代待考':runs.filter(r=>r.id===p.id).reduce((n,r)=>n+tickOf(r.endYear)-tickOf(r.year),0)+' 年'],
 ['生卒',p=>dateText(p.birthYear)+' — '+dateText(p.deathYear)+(typeof p.raw.alternateDeath==='number'?' 或 '+dateText(p.raw.alternateDeath):'')],
 ['年号',p=>['xia','shang','zhou'].includes(p.scope)?'未用年号':(p.raw.eraName as string[]).join('、')||'未列'],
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

