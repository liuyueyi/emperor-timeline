import {depth} from './world.ts'
import {PixelPortrait} from './PixelPortrait.tsx'
import {ChevronRight,Search} from 'lucide-react'
import type {Entity,Emperor,Person} from './history.ts'
import {dateText,rulerTitle,eraLabel} from './centuries.ts'


export function recordType(r:Entity){
 if('biographyIds' in r)return r.raw.attested?'列国见载':r.raw.chronology?'在位年表':'帝王档案'
 if('name' in r)return '人物志'
 if('personId' in r)return '生平纪事'
 if('coordinates' in r)return '历史路线'
 if('latitude' in r)return '历史地点'
 if(r.id.startsWith('case:'))return '历史疑案'
 if(r.id.startsWith('event:'))return '历史事件'
 return '朝代谱系'
}
function periodLabel(r:Entity){
 if(r.rawDate&&/[?？约]/.test(r.rawDate))return r.rawDate
 if(r.year==null)return r.rawDate??'年代待考'
 return (r.approx?'约':'')+dateText(r.year)+(r.endYear&&r.endYear!==r.year?' — '+dateText(r.endYear):'')+' 年'
}
function title(r:Entity){
 if('biographyIds' in r){
  const title=rulerTitle(r as Emperor),name=(r as Emperor).name
  return title.endsWith(name)?title:title+' · '+name
 }
 return r.title??(r as Person).name
}
function era(r:Entity){
 return (r as Emperor).polityName??r.raw.era??r.raw.group??eraLabel(r.scope)
}
export function RecordHeader({row}:{row:Entity}){
 return <div className="record-head">{'name' in row&&!String(row.name).includes('、')&&<PixelPortrait row={row as Person}/>}
  <div><b>{recordType(row)}</b>{String(era(row)||'')}{'name' in row&&' · '+depth(row)}</div>
  <h2>{title(row)}</h2>
  <div>{'biographyIds' in row?row.raw.attested?'见载年　':'在位　':''}{'role' in row&&row.role?String(row.role)+'　·　':''}{periodLabel(row)}</div>
 </div>
}
type Props={rows:Entity[],dynasties:Entity[],query:string,search:(v:string)=>void,kind:string,filter:(k:string)=>void,read:(r:Entity)=>void}
export function ArchiveIndex({rows,dynasties,query,search,kind,filter,read}:Props){
 const term=query.trim()
 const exact=(r:Entity)=>Number(!!term&&[r.title,(r as Person).name,title(r)].includes(term))
 const results=rows.filter(r=>[title(r),r.title,era(r),(r as Person).role,r.raw.group,
  dynasties.find(d=>d.id===r.dynastyId)?.title,eraLabel(r.scope)+'朝',r.scope==='xia'&&(r as Person).name==='禹'?'大禹':'',r.rawDate,periodLabel(r)].join(' ').includes(term))
  .sort((a,b)=>exact(b)-exact(a)||(a.year??9999)-(b.year??9999))
 const kinds=[...new Set(rows.map(recordType))]
 const visible=results.filter(r=>!kind||recordType(r)===kind)
 return <>
 <label className="archive-search"><Search/><input type="search" placeholder="搜索名称或年份" value={query} onChange={e=>search(e.target.value)}/></label>
 {kinds.length>1&&<div className="archive-tabs">{['',...kinds].map(k=><button key={k} aria-pressed={k===kind} onClick={()=>filter(k)}>{k||'全部'} <small>{k?results.filter(r=>recordType(r)===k).length:results.length}</small></button>)}</div>}
 <div className="index-meta"><span>{term?'完全匹配优先':'按年代排列'}</span><span>共 {visible.length} 条</span></div>
 {!visible.length&&<p>{term||kind?'没有匹配的记录，请调整关键词或分类。':'暂无收录记录。'}</p>}
 <div className="record-list">{visible.map(r=>{
  const note=String(r.raw.intro??r.description??'')
  const meta=[era(r),'name' in r&&depth(r),(r as Person).role,kinds.length>1&&recordType(r)].filter(Boolean).join(' · ')
  return <button className="archive-row" key={r.id} onClick={()=>read(r)}>
   <span className="archive-date">{r.year==null||/[?？约]/.test(r.rawDate??"")?r.rawDate??'待考':dateText(r.year)+'年'}{r.endYear&&r.endYear!==r.year&&!/[?？约]/.test(r.rawDate??"")&&<small>至 {dateText(r.endYear)}年</small>}</span>
   <span className="row-copy">{meta&&<small>{meta}</small>}<strong>{title(r)}</strong>{note&&<span>{note}</span>}</span>
   <ChevronRight/>
  </button>
 })}</div>
 </>
}
