import {savedArtStyle,artworkPath} from './artwork.ts'
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Copy,Download,Share2,X} from 'lucide-react'
import qrcode from 'qrcode-generator'
import type {Draft} from './SelectionCard.tsx'
import type {Emperor} from './history.ts'
import {dateText,rulerTitle} from './centuries.ts'
import {backdropFor} from './Epoch.tsx'
import './cards.css'

const themes=[
 ['宣纸','#fff2d7','#3c291f','#a53520'],
 ['青黛','#103d40','#fff4d8','#efc480'],
 ['朱砂','#73281f','#fff1cf','#ffcf82']
]
function excerpt(value:string,max:number){
 const chars=Array.from(value.trim())
 if(chars.length<=max)return value.trim()
 const start=chars.slice(0,max-1).join('')
 const end=start.lastIndexOf('。')
 return end>max/2?start.slice(0,end+1):start+'…'
}
function encodePage(url:string){
 try{
  const qr=qrcode(0,'M')
  qr.addData(url)
  qr.make()
  return qr
 }catch{return null}
}

function paint(qr:ReturnType<typeof encodePage>,canvas:HTMLCanvasElement,art:HTMLImageElement|null,theme:number,square:boolean,
 title:string,body:string,date:string,category:string){
 const h=canvas.height=square?1080:1440
 const c=canvas.getContext('2d')!
 const [,paper,ink,accent]=themes[theme]
 const sky=square?335:570
 c.fillStyle=paper
 c.fillRect(0,0,1080,h)
 if(art){
  const scale=Math.max(1080/art.width,sky/art.height)
  c.drawImage(art,(1080-art.width*scale)/2,0,art.width*scale,art.height*scale)
 }
 const fade=c.createLinearGradient(0,0,0,sky+2)
 fade.addColorStop(0,'#28180588')
 fade.addColorStop(.52,'#28180508')
 fade.addColorStop(1,paper)
 c.fillStyle=fade
 c.fillRect(0,0,1080,sky+2)
 c.strokeStyle='#c29a59'
 c.lineWidth=2
 c.strokeRect(32,32,1016,h-64)
 function font(size:number,bold=false){
  c.font=(bold?'bold ':'')+size+'px "Songti SC","STSong","SimSun",serif'
 }
 function print(text:string,x:number,y:number,size:number,color:string,bold=false){
  font(size,bold)
  c.fillStyle=color
  c.fillText(text,x,y,900)
 }
 c.fillStyle='#a63221'
 c.fillRect(84,72,82,82)
 print('纪',96,134,57,'#fff2d7',true)
 print('帝 王 纪   /   '+category,190,126,36,'#fff9e7',true)
 print(date,92,sky+18,40,accent,true)
 let size=square?86:104
 do{font(size,true);if(c.measureText(title).width<=895)break}while(--size>42)
 print(title,88,sky+(square?132:157),size,ink,true)
 const top=sky+(square?175:214)
 c.fillStyle=accent
 c.fillRect(94,top,82,7)
 if(body.length>500)return false
 const bottom=h-254
 for(let fs=square?45:49;fs>=30;fs--){
  font(fs)
  const lines:string[]=[]
  let line=''
  for(const char of body.replace(/\s+/g,' ').match(/\d{1,4}|./gu)??[]){
   if(line&&c.measureText(line+char).width>862&&!/[，。！？、；：」”]/.test(char)){
    lines.push(line)
    line=''
   }
   line+=char
  }
  lines.push(line)
  const step=fs*1.53
  if(lines.length*step>bottom-top-28)continue
  lines.forEach((s,i)=>print(s,92,top+27+step*(i+1),fs,ink))
  c.fillStyle='#bf965b99'
  c.fillRect(92,h-222,896,2)
  print('帝王纪  ·  中国历代帝王时间轴',92,h-136,32,accent,true)
  print(category==='历史挑战'?'扫码挑战同一组题  →':'扫码阅读长卷  →',92,h-82,27,ink)
  if(qr){
   const n=qr.getModuleCount(),size=164
   const x=988-size,y=h-208
   c.fillStyle='#fff'
   c.fillRect(x,y,size,size)
   c.fillStyle='#221810'
   const edge=(i:number)=>Math.round((i+4)*size/(n+8))
   for(let r=0;r<n;r++)for(let col=0;col<n;col++){
    if(qr.isDark(r,col))c.fillRect(x+edge(col),y+edge(r),edge(col+1)-edge(col),edge(r+1)-edge(r))
   }
  }
  return true
 }
 return false
}

export function KnowledgeCard({row,quote,challenge,close}:Draft&{close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const page=location.href
 const qr=useMemo(()=>encodePage(page),[page])
 const ruler=row&&'biographyIds' in row?row as Emperor:null
 const name=String(row&&'name' in row?row.name:'')
 const heading=challenge?'历史挑战 · '+challenge.score+' / 5':ruler?[...new Set([rulerTitle(ruler),name])].join(' · '):row?.title||name||'长卷摘录'
 const category=challenge?'历史挑战':quote?'长卷摘录':name?'人物志':row&&'personId' in row?'生平纪事':'历史档案'
 const date=challenge?challenge.date:row?.year?(row.approx?'约':'')+dateText(row.year)+(row.endYear&&row.endYear!==row.year?' — '+dateText(row.endYear):'')+' 年':row?.rawDate||'历代长卷'
 const source=[row?.raw.intro,row?.description,row?.raw.bio,row?.raw.summary].find(v=>typeof v==='string'&&v.trim())
 const [title,setTitle]=useState(excerpt(heading,20))
 const [body,setBody]=useState(challenge?'我在帝王纪的每日历史挑战中答对了 '+challenge.score+' 道题。从人物到年代，五个历史问题，来试试你能答对几道？':quote??excerpt(String(source||''),110))
 const [theme,setTheme]=useState(0),[square,setSquare]=useState(false)
 const [art,setArt]=useState<HTMLImageElement|null>()
 const [fits,setFits]=useState(true),[message,report]=useState('')
 useLayoutEffect(()=>{
  const el=dialog.current!
  el.showModal()
  return ()=>el.close()
 },[])
 useEffect(()=>{
  const img=new Image()
  img.onload=()=>setArt(img)
  const base=backdropFor(row?.scope??'tang',row?.year,ruler?.polityId)
  const path=artworkPath(base,savedArtStyle())
  img.onerror=()=>{
   img.onerror=()=>setArt(null)
   if(path.endsWith('.webp'))img.src=import.meta.env.BASE_URL+base+'.png'
   else setArt(null)
  }
  img.src=import.meta.env.BASE_URL+path
  return ()=>{img.onload=img.onerror=null}
 },[row])
 useLayoutEffect(()=>{
  setFits(paint(qr,canvas.current!,art??null,theme,square,title.trim(),body.trim(),date,category))
  report('')
 },[qr,art,theme,square,title,body,date,category])
 const caption='【'+title.trim()+'】'+date+'\n'+body.trim()+'\n#帝王纪 #历史知识\n'+(challenge?'挑战同一组题':row?'阅读知识卡':'阅读原页面')+' '+page
 const ready=!!(title.trim()&&body.trim()&&qr&&fits&&art!==undefined)
 async function output(action:'copy'|'save'|'share'){
  try{
   if(action==='copy'){
    await navigator.clipboard.writeText(caption)
    report(challenge?'已复制战绩和挑战链接':row?'已复制文案和知识卡链接':'已复制文案和页面链接')
    return
   }
   const blob=await new Promise<Blob|null>(resolve=>canvas.current!.toBlob(resolve))
   if(!blob)throw Error()
   const file=new File([blob],'帝王纪-'+title.trim()+'.png',{type:'image/png'})
   if(action==='share'&&navigator.canShare?.({files:[file]})){
    await navigator.share({files:[file],text:caption})
    return
   }
   const a=document.createElement('a')
   a.href=URL.createObjectURL(file)
   a.download=file.name
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   report(action==='share'?'当前浏览器不支持分享图片，已转为下载':'已发起下载，可搭配文案发布')
  }catch(e){
   if((e as Error).name!=='AbortError')report(action==='copy'?'请手动复制下方文案':'操作失败，请重试或保存图片')
  }
 }
 return <dialog ref={dialog} className="card-maker" aria-label="制作知识卡" onCancel={close}>
  <div className="card-bar"><strong>制作知识卡</strong><button aria-label="关闭制卡" onClick={close}><X/></button></div>
  <div className="card-grid">
   <div className="card-proof"><canvas width="1080" ref={canvas} aria-label="知识卡预览"/></div>
   <div className="card-edit">
    <label>标题<input readOnly={!!challenge} value={title} onChange={e=>setTitle(Array.from(e.target.value).slice(0,20).join(''))}/></label>
    <label>正文　{Array.from(body).length} 字<textarea rows={5} value={body} onChange={e=>setBody(e.target.value)}/></label>
    <div>{themes.map(([label,color],i)=><button key={label} aria-pressed={theme===i} onClick={()=>setTheme(i)}><i style={{background:color}}/>{label}</button>)}</div>
    <div><button aria-pressed={!square} onClick={()=>setSquare(false)}>竖版 3:4</button><button aria-pressed={square} onClick={()=>setSquare(true)}>方形 1:1</button></div>
    <div><button disabled={!ready} onClick={()=>output('copy')}><Copy/>复制文案</button><button disabled={!ready} onClick={()=>output('save')}><Download/>保存图片</button></div>
    <button className="card-share" disabled={!ready} onClick={()=>output('share')}><Share2/>分享知识卡</button>
    <small role="status">{!qr?'当前网址过长，无法生成二维码':!fits?'文字过长，请精简正文':message||(!body.trim()||!title.trim()?'请填写标题和正文':art===null?'插画加载失败，已使用纯色背景':'高清 PNG · 1080 × '+(square?1080:1440)+(challenge?' · 扫码挑战同一组题':row?' · 扫码阅读原档案，编辑内容仅保留在图片和文案中':' · 扫码打开当前网址'))}</small>
    {message.startsWith('请手动')&&<textarea readOnly value={caption} onFocus={e=>e.target.select()}/>}
   </div>
  </div>
 </dialog>
}

