import {clip,catalog} from './mimo.ts'
import {track} from '../src/voices.ts'
import {copyFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const run=promisify(execFile)
const files=process.argv.slice(2)
async function repair(){
 while(files.length){
  const hash=files.pop()!
  const line=Object.values(catalog).find(r=>r.file===hash)
  if(!line)throw Error('Unknown clip')
  const path=track('soda',hash)
  await clip(hash,'soda',true)
  const {stderr}=await run('ffmpeg',['-nostdin','-hide_banner','-xerror','-i','.mimo-cache/'+path,'-af','silencedetect=noise=-45dB:d=3','-f','null','-'],{windowsHide:true})
  if(stderr.includes('silence_start:'))throw Error('Silence '+hash)
  await copyFile('.mimo-cache/'+path,'public/'+path)
  console.log('Repaired',hash)
 }
}
await Promise.all(Array.from({length:3},repair))
