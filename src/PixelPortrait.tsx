import {inkIndex} from './inkIndex.ts'
import {memo,useLayoutEffect,useRef} from 'react'
import type {Person} from './history.ts'
import {pixels} from './pixels.ts'

export const PixelPortrait=memo(function PixelPortrait({row,age}:{row:Person,age?:number}){
 const slot=row.raw?.state||row.name==='嬴政'?inkIndex[row.name]:undefined
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const ctx=ref.current?.getContext('2d')
  if(!ctx)return
  const canvas=ctx.canvas
  if(slot!=null){
   if(canvas.dataset.ink===String(slot))return
   drawPixels()
   let disposed=false
   const atlas=new Image()
   atlas.onerror=()=>{if(!disposed)drawPixels()}
   atlas.onload=()=>{
    if(disposed)return
    const w=atlas.naturalWidth/6,h=atlas.naturalHeight/6
    canvas.width=Math.round(w-4);canvas.height=Math.round(h-4)
    ctx.drawImage(atlas,Math.round(slot%6*w)+2,Math.round(Math.floor(slot%36/6)*h)+2,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
    canvas.dataset.ink=String(slot)
   }
   atlas.src=import.meta.env.BASE_URL+'ink/'+(Math.floor(slot/36)+1)+'.webp'
   return ()=>{disposed=true}
  }
  drawPixels()
  function drawPixels(){
   delete canvas.dataset.ink
   canvas.width=40;canvas.height=44
   const role='biographyIds' in row||row.id.startsWith('person:lineage:')?undefined:row.role??''
   pixels(row,age,role).forEach((color,i)=>{
    if(color){ctx!.fillStyle='#'+color;ctx!.fillRect(i%40,Math.floor(i/40),1,1)}
   })
  }
 },[row,age,slot])
 return <canvas className={slot!=null?"pixel-portrait ink-portrait":"pixel-portrait"} width="40" height="44" ref={ref} role="img" aria-label={row.name+(slot!=null?'工笔风格想象像':'像素艺术示意像')}/>
})
