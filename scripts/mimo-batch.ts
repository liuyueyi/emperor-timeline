import {catalog,clip} from './mimo.ts'
import {track} from '../src/voices.ts'
import {mkdir,writeFile,rename,stat} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
const files=[...new Set(Object.values(catalog).map(c=>c.file))]
const todo=files.slice()
await mkdir('public/mimo/v1/soda',{recursive:true})
let done=0,failed=0,stop=false,cooldown=0
async function worker(){
 while(todo.length&&!stop){
  const file=todo.shift()!
  const path='public/'+track('soda',file)
  if((await stat(path).catch(()=>null))?.size){done++;continue}
  for(let i=0;i<6&&!stop;i++){
   if(cooldown>Date.now())await delay(cooldown-Date.now()+Math.random()*1500)
   try{
    const data=await clip(file,'soda')
    await writeFile(path+'.tmp',data)
    await rename(path+'.tmp',path)
    if(++done%25===0)console.log(done,'/',files.length)
    break
   }catch(e){
    const msg=e instanceof Error?e.message:'failed'
    if(/HTTP (400|401|402|403|404)|未配置/.test(msg))stop=true
    if(i===5||stop){console.log(file,msg);failed++;break}
    const wait=2000*2**i
    if(msg.includes('429'))cooldown=Date.now()+wait
    if(i===0)console.log('retry',msg)
    await delay(wait+Math.random()*1000)
   }
  }
 }
}
await Promise.all(Array.from({length:10},worker))
console.log({done,failed,total:files.length})
if(done!==files.length)process.exitCode=1
