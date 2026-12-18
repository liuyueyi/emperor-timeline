import {useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import {Share2} from 'lucide-react'
import type {Entity} from './history.ts'

export type Draft={row?:Entity,quote?:string,challenge?:{date:string,score:number,back:string}}
type Anchor={x:number,y:number,text:string,element:Element}

export function SelectionCard({open}:{open:(text:string,element:Element)=>void}){
 const [anchor,setAnchor]=useState<Anchor>()
 useEffect(()=>{
  let frame=0
  function update(){
   const selection=window.getSelection()
   const text=selection?.toString().trim()
   if(!selection||!text||!selection.rangeCount||document.querySelector('dialog[open]'))return setAnchor(undefined)
   const range=selection.getRangeAt(0)
   const node=range.commonAncestorContainer
   const element=node instanceof Element?node:node.parentElement
   if(!element||element.closest('input,textarea,[contenteditable],.selection-card,.card-maker'))return setAnchor(undefined)
   const bounds=element.closest('aside')?.getBoundingClientRect()
   const rects=Array.from(range.getClientRects()).filter(r=>r.width&&r.bottom>0&&r.top<innerHeight&&(!bounds||r.bottom>bounds.top&&r.top<bounds.bottom))
   if(!rects.length)return setAnchor(undefined)
   const first=rects[0],last=rects[rects.length-1]
   const above=first.top>60
   const target=above?first:last
   const x=Math.max(84,Math.min(innerWidth-84,target.left+target.width/2))
   const y=above?first.top-52:Math.min(innerHeight-52,last.bottom+10)
   setAnchor({x,y,text,element})
  }
  function schedule(){
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(update)
  }
  function guardClick(e:MouseEvent){
   const selection=window.getSelection()
   const control=e.target instanceof Element?e.target.closest('button,summary,a'):null
   if(e.detail&&control&&selection?.toString().trim()&&control.contains(selection.anchorNode)){
    e.preventDefault()
    e.stopPropagation()
   }
  }
  function dismiss(e:KeyboardEvent){
   if(e.key==='Escape'&&window.getSelection()?.toString().trim()){
    window.getSelection()?.removeAllRanges()
    e.stopPropagation()
   }
  }
  document.addEventListener('selectionchange',schedule)
  document.addEventListener('click',guardClick,true)
  window.addEventListener('resize',schedule)
  window.addEventListener('scroll',schedule,true)
  window.addEventListener('keydown',dismiss,true)
  return ()=>{
   cancelAnimationFrame(frame)
   document.removeEventListener('selectionchange',schedule)
   document.removeEventListener('click',guardClick,true)
   window.removeEventListener('resize',schedule)
   window.removeEventListener('scroll',schedule,true)
   window.removeEventListener('keydown',dismiss,true)
  }
 },[])
 return anchor&&createPortal(<button className="selection-card" style={{left:anchor.x,top:anchor.y}}
  onPointerDown={e=>e.preventDefault()} onClick={()=>{
   window.getSelection()?.removeAllRanges()
   setAnchor(undefined)
   open(anchor.text,anchor.element)
  }}><Share2/>制作知识卡片</button>,document.body)
}
