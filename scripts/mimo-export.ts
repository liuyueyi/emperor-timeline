import {copyFileSync,existsSync,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {catalog} from './mimo.ts'
import {voices,track,validVoice} from '../src/voices.ts'
let count=0
for(const voice of Object.keys(voices)){
 if(!validVoice(voice))continue
 for(const file of new Set(Object.values(catalog).map(v=>v.file))){
  const path=track(voice,file)
  if(!existsSync('.mimo-cache/'+path))continue
  mkdirSync(dirname('public/'+path),{recursive:true})
  copyFileSync('.mimo-cache/'+path,'public/'+path)
  count++
 }
}
console.log('导出 MiMo 静态旁白',count)
