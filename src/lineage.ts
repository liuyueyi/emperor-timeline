// Each branch lists a parent followed by their children. No succession inference.
const families:Record<string,string>={
 tang:'李渊 李世民|李世民 李治|李治 李显 李旦|武曌 李显 李旦|李显 李重茂|李旦 李隆基|李隆基 李亨|李亨 李豫|李豫 李适|李适 李诵|李诵 李纯|李纯 李恒 李忱|李恒 李湛 李昂 李炎|李忱 李漼|李漼 李儇 李晔|李晔 李柷',
 ming:'朱元璋 朱标 朱棣|朱标 朱允炆|朱棣 朱高炽|朱高炽 朱瞻基|朱瞻基 朱祁镇 朱祁钰|朱祁镇 朱见深|朱见深 朱祐樘 朱祐杬|朱祐樘 朱厚照|朱祐杬 朱厚熜|朱厚熜 朱载坖|朱载坖 朱翊钧|朱翊钧 朱常洛|朱常洛 朱由校 朱由检',
 qing:'努尔哈赤 皇太极|皇太极 福临|福临 玄烨|玄烨 胤禛|胤禛 弘历|弘历 颙琰|颙琰 旻宁|旻宁 奕詝 奕譞|奕詝 载淳|奕譞 载湉 载沣|载沣 溥仪'
}
export const sources:Record<string,string>={
 tang:'https://zh.wikipedia.org/wiki/唐朝皇帝世系图',
 ming:'https://zh.wikipedia.org/wiki/明朝皇帝世系图',
 qing:'https://ygx.sxu.edu.cn/db/图书/清东陵.pdf#page=11'
}
type Link={name:string,role:string}
export function family(scope:string){
 const graph=new Map<string,Link[]>()
 function add(a:string,name:string,role:string){
  if(!graph.has(a))graph.set(a,[])
  if(!graph.get(a)!.some(v=>v.name===name))graph.get(a)!.push({name,role})
 }
 for(const row of families[scope]?.split('|')??[]){
  const [parent,...sons]=row.split(' ')
  for(const child of sons){
   add(parent,child,'儿子')
   add(child,parent,parent==='武曌'?'母亲':'父亲')
   for(const brother of sons)if(brother!==child)add(child,brother,'兄弟')
  }
 }
 if(scope==='tang'){
  add('李治','武曌','皇后')
  add('武曌','李治','丈夫')
 }
 return graph
}
export function chain(graph:ReturnType<typeof family>,start:string,end:string){
 const queue=[[{name:start,role:''}]],seen=new Set([start])
 for(const path of queue){
  const here=path.at(-1)!.name
  if(here===end)return path
  for(const next of graph.get(here)??[])if(!seen.has(next.name)){
   seen.add(next.name)
   queue.push([...path,next])
  }
 }
 return []
}
