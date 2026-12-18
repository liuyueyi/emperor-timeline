export type Question={
 id:string,group:string,source:string,related?:string[],scope:string,year:number,level:number,
 kind:string,prompt:string,answer:string,choices:string[],explanation:string
}
export type Pack={bank:Question[],schedule:number[][]}

export function dailyQuestions(pack:Pack,day:number){
 const size=pack.schedule.length
 return pack.schedule[((day%size)+size)%size].map(index=>pack.bank[index])
}

export function practiceRows(bank:Question[],size:number){
 const copy=bank.slice()
 const selected:Question[]=[]
 const groups=new Set<string>()
 while(copy.length&&selected.length<size){
  const i=Math.floor(Math.random()*copy.length)
  const q=copy[i]
  copy[i]=copy[copy.length-1]
  copy.pop()
  if(groups.has(q.group))continue
  selected.push(q)
  groups.add(q.group)
 }
 return selected
}
