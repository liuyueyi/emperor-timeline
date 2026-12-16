import {memo,useLayoutEffect,useRef} from 'react'
import type {Person} from './history.ts'
import {pixels} from './pixels.ts'

export const PixelPortrait=memo(function PixelPortrait({row,age}:{row:Person,age?:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const ctx=ref.current?.getContext('2d')
  if(!ctx)return
  ctx.clearRect(0,0,40,44)
  const role='biographyIds' in row?undefined:row.role??''
  pixels(row,age,role).forEach((color,i)=>{
   if(color){ctx.fillStyle='#'+color;ctx.fillRect(i%40,Math.floor(i/40),1,1)}
  })
 },[row,age])
 return <canvas className="pixel-portrait" width="40" height="44" ref={ref} role="img" aria-label={row.name+'像素艺术示意像'}/>
})
