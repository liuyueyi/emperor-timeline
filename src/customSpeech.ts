export type Profile={type:'speech'|'mimo',endpoint:string,model:string,voice:string,token:string}
export const mimoURL='https://api.xiaomimimo.com/v1/chat/completions'
export const initialProfile:Profile={type:'speech',endpoint:'',model:'',voice:'',token:''}
export function validateProfile(profile:Profile):Profile{
 const mimo=profile.type==='mimo'
 const endpoint=mimo?mimoURL:profile.endpoint.trim()
 let url:URL
 try{url=new URL(endpoint)}catch{throw Error('请输入完整的语音接口网址。')}
 const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname)
 if((url.protocol!=='https:'&&!(url.protocol==='http:'&&local))||url.username||url.password||url.search||url.hash)
  throw Error('请使用 HTTPS 或本机地址，网址中不能含密钥或查询参数。')
 if(!profile.model.trim()||!profile.voice.trim())throw Error('需要填写模型和音色。')
 if(mimo&&!profile.token.trim())throw Error('请填写个人 MiMo 密钥。')
 return {type:profile.type,endpoint:url.href,model:mimo?'mimo-v2.5-tts':profile.model.trim(),voice:profile.voice.trim(),token:profile.token.trim()}
}
const cacheName='emperor-personal-tts-v1'
export async function clearPersonal(){if(window.caches)await caches.delete(cacheName)}
// Keep credentials out of persisted settings, request URLs and cache entries.
export async function personalAudio(p:Profile,line:{text:string,file:string},signal:AbortSignal){
 const mimo=p.type==='mimo'
 const body=mimo?{
  model:p.model,stream:false,audio:{format:'mp3',voice:p.voice},
  messages:[{role:'user',content:'请以中国历史纪录片旁白的风格朗读，沉稳温润、节奏从容，注意人名和年代的发音。只读原文。'},{role:'assistant',content:line.text}]
 }:{input:line.text,model:p.model,voice:p.voice,response_format:'mp3'}
 let store:Cache|undefined,path=''
 try{
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([p.endpoint,body])))
  path=location.origin+'/personal-audio/'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  store=await caches.open(cacheName)
  const hit=await store.match(path)
  if(hit)return await hit.blob()
 }catch{/* Private browsing may disable storage. */}
 signal.throwIfAborted()
 const headers:Record<string,string>={'Content-Type':'application/json'}
 if(p.token)headers[mimo?'api-key':'Authorization']=mimo?p.token:'Bearer '+p.token
 const response=await fetch(p.endpoint,{method:'POST',headers,body:JSON.stringify(body),signal,redirect:'error',
  credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
 if(!response.ok)throw Error('服务返回 '+response.status)
 let audio:Blob
 if(mimo){
  const encoded=(await response.json()).choices?.[0]?.message?.audio?.data
  if(typeof encoded!=='string')throw Error('缺少音频')
  audio=new Blob([Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))],{type:'audio/mpeg'})
 }else{
  audio=await response.blob()
 }
 const head=new Uint8Array(await audio.slice(0,4).arrayBuffer())
 if(audio.size<256||!(head[0]===255&&(head[1]&224)===224||['ID3','RIF','Ogg'].includes(String.fromCharCode(...head.slice(0,3)))))throw Error('音频格式异常')
 signal.throwIfAborted()
 try{await store?.put(path,new Response(audio))}catch{/* Playback still works without cache. */}
 return audio
}
