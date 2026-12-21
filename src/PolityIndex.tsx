import type {Entity,Emperor} from './history.ts'
import {dateText} from './centuries.ts'
import {findPolities,queryYear} from './politySearch.ts'

type Props={rows:Entity[],runs:Emperor[],year:number,query:string,search:(v:string)=>void,show:(row:Entity)=>void,jump:(year:number,id:string)=>void}
export function PolityIndex({rows,runs,year,query,search,show,jump}:Props){
 const target=queryYear(query)
 const results=findPolities(rows,runs,query)
 return <section className="polity-index">
  <div className="index-tags">
   {['全部',dateText(year)+'年','夏朝','商朝','西周','东周','春秋','战国','楚汉争霸','两汉','三国','两晋','十六国','南北朝','五代十国','两宋'].map((tag,i)=>
    <button key={tag} aria-pressed={query===(i?tag:'')} onClick={()=>search(i?tag:'')}>{tag}</button>)}
  </div>
  <p>{results.length?results.length+' 项 · 年份按整年筛选，交替年并列显示':target===0?'没有公元零年':'未找到记录，可尝试政权、姓名或年份'}</p>
  {results.map(({row,matching,count})=><div className="index-row" key={row.id}>
   <button onClick={()=>show(row)}>
    <strong>{row.title}</strong><small>{row.approx?"约":""}{dateText(row.year)} — {dateText(row.endYear)} 年</small>
    <span>{count} 人 ›</span>
   </button>
   {target!==undefined?<button className="index-jump" onClick={()=>jump(target,row.id)}>
     {matching.map(r=>r.name).join('、')||'暂无在位记录'} · 前往{dateText(target)}年 →
    </button>:matching.length>0&&matching.length<count&&<small>{matching.map(r=>r.name).join('、')}</small>}
  </div>)}
 </section>
}
