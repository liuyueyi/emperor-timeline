import {defineConfig,type Connect} from 'vite'
import {existsSync,cpSync} from 'node:fs'
import {resolve} from 'node:path'
import {clip} from './scripts/mimo.ts'
import {validVoice} from './src/voices.ts'

// Static deployments can only use pre-rendered tracks. Paid synthesis is
// available exclusively from same-origin, loopback browser audio requests.
function install(server:{middlewares:Connect.Server}){
 server.middlewares.use(async(req,res,next)=>{
  const path=req.url?.split('?')[0]??''
  const m=path.match(/\/mimo\/v1\/([a-z]+)\/([a-f0-9]{16})\.mp3$/)
  if(!m)return next()
  const [,voice,file]=m
  const local=['::1','127.0.0.1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress??'')
  if(!local||!/^((localhost|127\.0\.0\.1)|\[::1\])(:\d+)?$/.test(req.headers.host??'')||
    req.headers['sec-fetch-site']!=='same-origin'||req.headers['sec-fetch-dest']!=='audio'||
    req.method!=='GET'||!validVoice(voice))return next()
  try{
   const data=await clip(file,voice)
   const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
   const start=Number(range?.[1]??0),end=Math.min(data.length-1,Number(range?.[2]||Infinity))
   if(start>end){
    res.writeHead(416,{'Content-Range':'bytes */'+data.length}).end()
    return
   }
   if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+data.length)
   res.writeHead(range?206:200,{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes',
    'Content-Length':end-start+1,'Cache-Control':'private, max-age=86400'})
   res.end(data.subarray(start,end+1))
  }catch(err){
   const message=err instanceof Error?err.message:'MiMo 请求失败'
   console.warn('[MiMo]',/^(MiMo HTTP \d+|MIMO_API_KEY 未配置)$/.test(message)?message:'讲解生成失败')
   res.writeHead(503,{'Cache-Control':'no-store'}).end()
  }
 })
}
export default defineConfig({
 build:{rollupOptions:{input:['index.html','about.html']}},
 plugins:[{
  name:'local-mimo-audio',
  configureServer:install,
  configurePreviewServer:install,
  writeBundle(options){
   if(options.dir&&existsSync('.mimo-cache/mimo'))cpSync('.mimo-cache/mimo',resolve(options.dir,'mimo'),{recursive:true,force:false,filter:p=>!p.endsWith('.tmp')})
  }
 }]
})
