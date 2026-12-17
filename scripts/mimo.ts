import {readFileSync} from 'node:fs'
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises'
import {dirname} from 'node:path'
import {parseEnv} from 'node:util'
import {track,voices,type Voice} from '../src/voices.ts'

export const model='mimo-v2.5-tts'
export const style='你是一位讲述中国历史的纪录片旁白。用自然标准的普通话，沉稳、温润、有叙事感，语速从容，吐字清晰。年份、人名和地名读准确，重要转折前稍作停顿，兴盛时舒展明朗，动荡时克制低沉。避免播报腔和戏剧化表演。只朗读给定正文，不加开场白、评论、音乐或音效。'
export const catalog:Record<string,{file:string,text:string}>=JSON.parse(readFileSync('src/voiceLines.json','utf8'))
const texts=new Map(Object.values(catalog).map(c=>[c.file,c.text]))
const pending=new Map<string,Promise<Buffer>>()
function secret(){
 let env:Record<string,string|undefined>={}
 try{env=parseEnv(readFileSync('.env','utf8'))}catch{}
 const configured=process.env.MIMO_TTS_MODEL||env.MIMO_TTS_MODEL
 if(configured&&configured.trim()!==model)throw Error('MIMO_TTS_MODEL 应为 '+model)
 const key=process.env.MIMO_API_KEY||env.MIMO_API_KEY
 if(!key?.trim())throw Error('MIMO_API_KEY 未配置')
 return key.trim()
}
export function requestBody(text:string,voice:Voice){
 return {model,stream:false,messages:[{role:'user',content:style},{role:'assistant',content:text}],audio:{format:'mp3',voice:voices[voice]}}
}
async function generate(file:string,voice:Voice,refresh=false){
 const text=texts.get(file)
 if(!text)throw Error('未知讲解条目')
 const path='.mimo-cache/'+track(voice,file)
 if(!refresh){
  try{return await readFile('public/'+track(voice,file))}catch{}
  try{return await readFile(path)}catch{}
 }
 const response=await fetch('https://api.xiaomimimo.com/v1/chat/completions',{
  method:'POST',headers:{'api-key':secret(),'Content-Type':'application/json'},redirect:'error',
  body:JSON.stringify(requestBody(text,voice)),signal:AbortSignal.timeout(60000)
 })
 if(!response.ok)throw Error('MiMo HTTP '+response.status)
 const result=await response.json()
 const base64=result.choices?.[0]?.message?.audio?.data
 if(typeof base64!=='string')throw Error('MiMo 未返回音频')
 const data=Buffer.from(base64,'base64')
 if(data.length<512||!(data.toString('ascii',0,3)==='ID3'||data[0]===255&&(data[1]&224)===224))throw Error('MiMo 音频格式异常')
 await mkdir(dirname(path),{recursive:true})
 const tmp=path+'.'+process.pid+'.tmp'
 await writeFile(tmp,data)
 await rename(tmp,path)
 return data
}
export function clip(file:string,voice:Voice,refresh=false){
 const id=voice+'/'+file
 if(!pending.has(id))pending.set(id,generate(file,voice,refresh).finally(()=>pending.delete(id)))
 return pending.get(id)!
}
