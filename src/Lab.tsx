import {useMemo,useState} from 'react'
import {rulerTitle,dateText,polityLabel} from './centuries.ts'
import {type Emperor} from './history.ts'
import {ArrowDownWideNarrow,ArrowUpNarrowWide,ArrowRight,ChartColumn,ChevronRight} from 'lucide-react'
import {PixelPortrait} from './PixelPortrait.tsx'
import './lab.css'

import {metrics,rankingFiles,rankRulers} from './rankings.ts'
export function Lab({roster,read}:{roster:Emperor[],read:(r:Emperor)=>void}){
 const [metric,setMetric]=useState(0)
 const [group,filter]=useState('')
 const [asc,sort]=useState(false)
 const groups=useMemo(()=>[...new Map([...roster].sort((a,b)=>a.year!-b.year!)
  .map(r=>[r.polityId||r.scope,polityLabel(r)]))], [roster])
 const selected=useMemo(()=>roster.filter(r=>!group||(r.polityId||r.scope)===group),[group,roster])
 const approximate=group?selected.filter(r=>r.approx):[]
 const rows=useMemo(()=>{
  return rankRulers(selected,metric,asc)
 },[metric,selected,asc])
 const max=Math.max(1,...rows.slice(0,5).map(x=>x.value))
 const scope=groups.find(([id])=>id===group)?.[1]||'全部政权'
 const average=rows.length?(rows.reduce((s,x)=>s+x.value,0)/rows.length).toFixed(1):'—'
 const SortIcon=asc?ArrowUpNarrowWide:ArrowDownWideNarrow
 return <section id="lab" aria-labelledby="lab-title">
 <div className="lab-top">
 <h2 id="lab-title"><ChartColumn/>帝王数据实验室</h2>
 <div className="lab-tabs" role="group" aria-label="统计指标">
 {metrics.map((m,i)=><button key={m} aria-pressed={metric===i} onClick={()=>setMetric(i)}>{m}</button>)}
 </div>
 <select aria-label="选择政权" value={group} onChange={e=>filter(e.target.value)}>
 <option value="">全部政权</option>{groups.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
 </div>
 <div className="lab-grid">
 <div className="lab-summary" aria-live="polite">
 <span>{scope} · 平均{metrics[metric]}</span>
 <div><strong>{average}</strong> 年</div>
 <small>收录 {selected.length} 人　参与统计 {rows.length} 人</small>
 </div>
 <div className="lab-chart">
 <div className="lab-caption"><strong>{metrics[metric]}{rows.length>5?' · 前五名':'排名'}</strong>
 <button onClick={()=>sort(!asc)}><SortIcon/>{asc?'从低到高':'从高到低'}</button></div>
 {!rows.length&&<p>暂无可用于这项统计的确切年份。</p>}
 {rows.slice(0,5).map(({r,value})=><button className="lab-rank" key={r.id} onClick={()=>read(r)}>
 <em>{rows.findIndex(x=>x.value===value)+1}</em><PixelPortrait row={r}/>
 <span className="lab-person"><strong>{rulerTitle(r)}</strong><small>{r.name} · {dateText(r.year)} 年起</small></span>
 <span className="lab-track"><i style={{width:value/max*100+'%'}}/></span>
 <span className="lab-value"><b>{value}</b> 年</span><ChevronRight/>
 </button>)}
 </div></div>
 {group&&selected.some(r=>r.raw.attested)&&<details key={'seen'+group}>
 <summary>仅有见载年，点击查阅档案</summary>
 {selected.filter(r=>r.raw.attested).map(r=><button className="lab-row" key={r.id} onClick={()=>read(r)}>
 <span>{rulerTitle(r)} · {r.name}</span><small>{dateText(r.year)} 年见载</small>
 </button>)}</details>}
 {approximate.length>0&&<details key={group} open={!rows.length}>
 <summary>约年世系 · {approximate.length} 条，不计入排名</summary>
 {approximate.sort((a,b)=>a.year!-b.year!).map(r=><button className="lab-row" key={r.id} onClick={()=>read(r)}>
 <span>{rulerTitle(r)} · {r.name}</span><small>约{dateText(r.year)} — {dateText(r.endYear)} 年</small>
 </button>)}</details>}
 <div className="lab-bottom">
 <details><summary>统计说明</summary>
 <p>按年份差估算，未计月日，同年记 0 年。复位分段相加，登基取首年。排除约年、仅有见载年及资料不足的记录。涉及年龄时另排除生年有异说者。仅列前五人。</p></details>
 {import.meta.env.PROD&&<a href={import.meta.env.BASE_URL+rankingFiles[metric]}>全部政权 · 完整榜单 <ArrowRight/></a>}</div></section>
}
