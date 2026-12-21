import {publish,sharing} from './scripts/publish.ts'
import {defineConfig,type Connect} from 'vite'
import {existsSync,cpSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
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
 define:{
  'import.meta.env.QUIZ_VERSION':JSON.stringify(existsSync('public/quiz-v2.json')
   ?createHash('sha256').update(readFileSync('public/quiz-v2.json')).digest('hex').slice(0,16):'dev')
 },
 build:{rollupOptions:{input:['index.html','about.html']}},
 plugins:[{
  name:'local-mimo-audio',
  transformIndexHtml(html,ctx){
   const title=html.match(/<title>(.*?)<\/title>/)?.[1]
   const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1]
   if(!title||!description)return html
   return html.replace('</head>',sharing(ctx.path.endsWith('/about.html')?'about.html':'',title,description)+'\n</head>')
  },
  configureServer:install,
  configurePreviewServer:install,
  writeBundle(options,bundle){
   const home=bundle['index.html']
   if(options.dir&&home?.type==='asset')publish(options.dir,Object.keys(bundle),String(home.source))
   if(options.dir&&existsSync('.mimo-cache/mimo'))cpSync('.mimo-cache/mimo',resolve(options.dir,'mimo'),{recursive:true,force:false,filter:p=>!p.endsWith('.tmp')})
  }
 }]
})
