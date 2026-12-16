import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'

const git=(...args:string[])=>execFileSync('git',['-C','.atlas',...args],{maxBuffer:64*1024*1024})
const commit=git('rev-parse','HEAD').toString().trim()
const root=process.argv[2]==='candidate'?'data/candidates/'+commit:'data/upstream/chinese-history-atlas'
if(existsSync(root+'/manifest.json')) throw Error('快照已存在，请使用 candidate')
const tree=git('ls-tree','-r','-z','HEAD').toString().split('\0').filter(Boolean)
const blobs:Record<string,string>={},hashes:Record<string,string>={}
for(const entry of tree){
 const [meta,path]=entry.split('\t')
 blobs[path]=meta.split(' ')[2]
}
const files=Object.keys(blobs).filter(p=>/\.(geo)?json$/i.test(p)||/^(LICENSE|README.md|data\/.+\/README.md)$/.test(p))
const batch=execFileSync('git',['-C','.atlas','cat-file','--batch'],{
 input:files.map(p=>blobs[p]+'\n').join(''),maxBuffer:128*1024*1024})
let offset=0
for(const p of files){
 const end=batch.indexOf(10,offset)
 const [id,type,size]=batch.toString('ascii',offset,end).split(' ')
 if(id!==blobs[p]||type!=='blob')throw Error(p)
 const bytes=batch.subarray(end+1,end+1+Number(size))
 offset=end+2+Number(size)
 if(p.endsWith('json'))JSON.parse(bytes.toString())
 const target=root+'/original/'+p
 mkdirSync(dirname(target),{recursive:true})
 writeFileSync(target,bytes,{flag:'wx'})
 hashes[p]=createHash('sha256').update(bytes).digest('hex')
}
const url='https://github.com/zinging/chinese-history-atlas'
const synced=new Date().toISOString()
writeFileSync(root+'/manifest.json',JSON.stringify({url,commit,synced,hashes,blobs},null,2))
writeFileSync(root+'/VERSION.md','# 上游版本\n\n['+commit+']('+url+'/tree/'+commit+')\n\n同步于 '+synced+'。manifest.json 记录全树 Git blob 与快照 SHA-256。\n')
console.log(commit,files.length)
