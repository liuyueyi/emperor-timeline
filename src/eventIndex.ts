import type {Biography,Entity} from './history.ts'
import {moments} from './motion.ts'

// Reviewed alternative titles. Never link by year alone.
const aliases:Record<string,string>={
 '晋阳起兵':'jinyang','称帝建唐':'jianguo','贞观之治开始':'zhenguan',
 '灭东突厥':'mie-dongtujue','灭高句丽':'mie-gaogouli','称帝建周':'wuwei',
 '唐隆政变复位':'tanglong','马嵬驿之变':'maweiyi','收复长安（今陕西西安）、洛阳':'shoufu',
 '安史之乱结束':'anshi-pingding','王仙芝、黄巢起义':'huangchao',
 '黄巢入长安':'huangchao-changan','黄巢败死':'huangchao-baiwang','唐亡，封济阴王':'mietang'
}
export function indexEvents(events:Entity[],bios:Biography[]){
 const byYear=new Map<number,Entity[]>()
 const links=new Map<string,Entity>()
 for(const e of events){
  if(e.year==null)continue
  const rows=byYear.get(e.year)??[]
  if(moments[e.sourceId!])rows.unshift(e)
  else rows.push(e)
  byYear.set(e.year,rows)
 }
 for(const b of bios){
  const refs=events.filter(e=>b.eventIds?.includes(e.id))
  const candidates=refs.length?refs:(byYear.get(b.year!)??[]).filter(e=>
   e.dynastyId===b.dynastyId&&(e.title===b.title||e.sourceId==='tang-event-'+aliases[b.title!]))
  if(candidates.length===1)links.set(b.id,candidates[0])
 }
 return {byYear,links}
}
