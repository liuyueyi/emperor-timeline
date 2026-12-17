import {catalog,clip} from './mimo.ts'
import {validVoice,voices} from '../src/voices.ts'
const [voice='soda',...ids]=process.argv.slice(2)
if(!validVoice(voice))throw Error('可选音色编号 '+Object.keys(voices).join(', '))
const list=ids[0]==='--all'?Object.keys(catalog):ids
if(!list.length)throw Error('请指定讲解 ID 或 --all')
for(const id of list){
 if(!Object.hasOwn(catalog,id))throw Error('未知讲解 ID')
 const {file}=catalog[id]
 try{
  const data=await clip(file,voice)
  console.log(voices[voice],id,file,data.length)
 }catch(e){
  console.error(e instanceof Error?e.message:'MiMo 合成失败')
  process.exitCode=1
  break
 }
}
