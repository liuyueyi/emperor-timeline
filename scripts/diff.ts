import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {isDeepStrictEqual} from 'node:util'
const sha=process.argv[2]
if(!/^[a-f0-9]{40}$/.test(sha))throw Error('需要候选提交 SHA')
const root='data/candidates/'+sha
const read=(file:string)=>JSON.parse(readFileSync(file+'.json','utf8'))
function changes(before:Record<string,unknown>,after:Record<string,unknown>){
 return {
  added:Object.keys(after).filter(k=>!(k in before)),
  removed:Object.keys(before).filter(k=>!(k in after)),
  modified:Object.keys(before).filter(k=>k in after&&!isDeepStrictEqual(before[k],after[k]))
 }
}
function records(path:string){
 return Object.fromEntries(readdirSync(path,{recursive:true,encoding:'utf8'}).filter(p=>p.endsWith('.json')).flatMap(p=>{
  const value=read(path+'/'+p.slice(0,-5))
  return (Array.isArray(value)?value:[value]).filter(x=>x.id&&x.origin).map(x=>[x.id,x])
 }))
}
function structure(path:string){
 return Object.fromEntries(Object.entries(read(path)).flatMap(([file,d])=>Object.entries(d as object).map(([k,v])=>[file+'#'+k,Object.keys(v).sort()])))
}
const prev=read('data/upstream/chinese-history-atlas/manifest'),next=read(root+'/manifest')
const a=records('data/normalized'),b=records(root+'/normalized')
const origins=(x:Record<string,any>)=>Object.fromEntries(Object.values(x).map(row=>[row.origin,row.id]))
const delta={from:prev.commit,to:next.commit,files:changes(prev.blobs,next.blobs),
 fields:changes(structure('docs/audit/fields'),structure(root+'/fields')),
 ids:changes(a,b),originIds:changes(origins(a),origins(b)),validation:read(root+'/validation')}
writeFileSync(root+'/upgrade.json',JSON.stringify(delta,null,2))
