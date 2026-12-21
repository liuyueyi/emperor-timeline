import {useMemo,useState} from 'react'
import {rulerTitle,dateText,polityLabel} from './centuries.ts'
import {type Emperor} from './history.ts'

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
 return <section id="lab">
 <h2>帝王数据实验室</h2>
 <div className="anniversary">
 <select aria-label="选择政权" value={group} onChange={e=>filter(e.target.value)}>
 <option value="">全部政权</option>{groups.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
 {metrics.map((m,i)=><button key={m} aria-pressed={metric===i} onClick={()=>setMetric(i)}>{m}</button>)}
 <button onClick={()=>sort(!asc)}>{asc?'从低到高 ↑':'从高到低 ↓'}</button>
 </div>
 <p aria-live="polite">{groups.find(([id])=>id===group)?.[1]||'全部政权'} · {metrics[metric]}　收录 {selected.length} 条 · 参与统计 {rows.length} 条{rows.length>0&&' · 平均 '+(rows.reduce((s,x)=>s+x.value,0)/rows.length).toFixed(1)+' 年'}</p>
 {!rows.length&&<p>暂无可用于这项统计的确切年份。</p>}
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
 {rows.slice(0,5).map(({r,value},i)=><button className="lab-row" key={r.id} onClick={()=>read(r)}>
 <span>{i+1}　{rulerTitle(r)} · {r.name}</span><small>{dateText(r.year)} 年起</small>
 <b>{value} 年 ›</b><i style={{width:value/max*100+'%'}}/></button>)}
 <small>按年份差估算，未计月日，同年记 0 年。复位分段相加，登基取首年。排除约年、仅有见载年及资料不足的记录。涉及年龄时另排除生年有异说者。仅列前五人。</small>
 {import.meta.env.PROD&&<a href={import.meta.env.BASE_URL+rankingFiles[metric]}>查看全部政权的{metrics[metric]}排名与依据</a>}</section>
}
