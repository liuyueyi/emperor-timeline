import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {existsSync,statSync} from 'node:fs'
import {catalog} from './mimo.ts'
import {track} from '../src/voices.ts'
const run=promisify(execFile)
const files=[...new Set(Object.values(catalog).map(c=>c.file))]
let checked=0,duration=0,bytes=0
const errors:string[]=[],missing:string[]=[]
async function worker(){
 while(files.length){
  const file=files.pop()!
  const path='public/'+track('soda',file)
  if(!existsSync(path)){missing.push(file);continue}
  try{
   const {stderr}=await run('ffmpeg',['-nostdin','-hide_banner','-xerror','-i',path,'-af','silencedetect=noise=-45dB:d=3,volumedetect','-f','null','-'],{windowsHide:true,timeout:20000})
   const mean=Number(stderr.match(/mean_volume: ([-.\d]+)/)?.[1])
   const frames=Number([...stderr.matchAll(/n_samples: (\d+)/g)].at(-1)?.[1])
   const hz=Number(stderr.match(/(\d+) Hz/)?.[1])
   const seconds=frames/hz
   const length=Object.values(catalog).find(line=>line.file===file)!.text.length
   if(stderr.includes('silence_start:')||seconds>length*.56+2){
    console.log('Review',file,seconds.toFixed(1),length)
    throw Error('extended silence or unusually long')
   }
   if(!(mean>-60&&hz>0&&frames>hz*.4))throw Error('silent or too short')
   duration+=frames/hz
   bytes+=statSync(path).size
   checked++
  }catch(e){
   if((e as NodeJS.ErrnoException).code==='ENOENT')throw Error('需要 FFmpeg')
   errors.push(file)
  }
 }
}
await Promise.all(Array.from({length:4},worker))
console.log({checked,seconds:Math.round(duration),bytes,errors,missing:missing.length})
if(errors.length||missing.length)process.exitCode=1
