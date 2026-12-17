import type {Entity,Emperor} from './history.ts'

// Keep the complete opening sentence, wrapping longer passages at clause boundaries.
function excerpt(row:Entity){
 const text=row.description?.trim()||row.title||''
 const first=text.match(/^[^。！？]*[。！？]?/u)?.[0]||text
 const pages:string[]=[]
 for(const clause of first.match(/[^，；：、]{1,34}[，；：、]*/gu)??[]){
  if(pages.length&&pages.at(-1)!.length+clause.length<=36)pages[pages.length-1]+=clause
  else pages.push(clause)
 }
 return pages
}

export function captionLines(rows:Entity[],actor?:Emperor){
 const lines=[...new Set(rows.flatMap(excerpt))]
 if(lines.length)return {lines,background:false}
 const bio=actor?.id==='person:qin-emp-shihuang'
  ? ['嬴政于前246年即秦王位，前221年统一六国，称始皇帝。']
  : actor?excerpt(actor):[]
 return {lines:bio.length?bio.map(line=>'人物小传 · '+line):['这一年暂无纪事，可拖动时间轴查看前后年份。'],background:true}
}
