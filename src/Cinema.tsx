import {useEffect,useState} from 'react'
import {films,type Film} from './films.ts'
import {dateText} from './centuries.ts'
type Props={film:Film,atlas:()=>void,story:boolean,playing:boolean,rate:number,year:number,date:string,name:string,event?:string,
 speed:(n:number)=>void,chapter:(n:number,play?:boolean,film?:Film)=>void,leave:()=>void,togglePlay:()=>void}
export function Cinema({film,atlas,story,playing,rate,year,date,name,event,speed,chapter,leave,togglePlay}:Props){
 const [idle,hide]=useState(false),[full,setFull]=useState(!!document.fullscreenElement)
 const [failed,fail]=useState(false)
 useEffect(()=>{
  let timer=0
  function wake(){hide(false);clearTimeout(timer);if(playing)timer=window.setTimeout(()=>hide(true),3500)}
  function sync(){setFull(!!document.fullscreenElement);wake()}
  const events=['pointermove','pointerdown','keydown','focusin']
  events.forEach(e=>window.addEventListener(e,wake))
  document.addEventListener('fullscreenchange',sync)
  wake()
  return ()=>{clearTimeout(timer);events.forEach(e=>window.removeEventListener(e,wake));document.removeEventListener('fullscreenchange',sync)}
 },[playing])
 const chapters=film.chapters
 const [at,title,line]=chapters.filter(([y])=>y<=year).at(-1)??chapters[0]
 return <div className="screen-ui">
  <div className="film-title"><small>{story?<>历史剧场　·　<select aria-label="剧场专题" value={film.title} onChange={e=>{
    const next=films[e.target.selectedIndex]
    chapter(next.chapters[0][0],playing,next)
   }}>{films.map(f=><option key={f.title}>{f.title}</option>)}</select></>:'帝王纪　·　历代长卷'}</small>
  <strong>{date} 年　{story?title:name}</strong></div>
  <div className="film-caption" key={story?at:year}>{story?line:event}</div>
  <div className="film-tools" data-idle={idle}>
   <button onClick={togglePlay}>{playing?'Ⅱ 暂停':story&&year===chapters.at(-1)![0]?'重播':'▷ 播放'}</button>
   <button onClick={()=>speed(rate===4?.5:rate*2)}>{rate}×</button>
   {story?<select aria-label="剧场章节" value={at} onChange={e=>chapter(Number(e.target.value))}>{chapters.map(([y,t])=><option key={y} value={y}>{dateText(y)} · {t}</option>)}</select>:<button onClick={()=>chapter(712,true,films[0])}>大唐盛衰</button>}
   <button onClick={atlas}>舆图</button>
   {document.fullscreenEnabled&&!failed&&<button onClick={async()=>{try{if(full)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fail(true)}}}>{full?'还原':'全屏'}</button>}
   <button onClick={leave}>退出</button>
  </div>
 </div>
}

