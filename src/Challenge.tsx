import {useEffect,useMemo,useRef,useState} from 'react'
import {ArrowRight,Check,Share2,X} from 'lucide-react'
import type {Entity,Emperor} from './history.ts'
import {dateText,rulerTitle} from './centuries.ts'
import {questionBank,questions,quizDay,quizDate,personLabel} from './quiz.ts'
import {dailyQuestions,practiceRows,type Pack,type Question} from './question.ts'
import './challenge.css'

type Actions={read:(row:Entity)=>void,jump:(year:number,id?:string)=>void,invite:(date:string,score:number,legacy?:boolean)=>void,pause:()=>void}
type Progress={answers:string[],index:number}
type Mode='每日五题'|'专项练习'|'无限挑战'|'错题本'
const modes:Mode[]=['每日五题','专项练习','无限挑战','错题本']
const levels=['入门','基础','进阶','困难','挑战']
const mistakes='diji.quiz.mistakes.v2'
function savedMistakes():string[]{
 try{
  const list=JSON.parse(localStorage.getItem(mistakes)??'[]')
  if(Array.isArray(list))return list.filter(id=>typeof id==='string')
 }catch{}
 return []
}
function load(key:string,rows:Question[]):Progress{
 try{
  const value=key&&JSON.parse(localStorage.getItem(key)??'null')
  if(Array.isArray(value?.answers)&&value.answers.length<=rows.length&&
   (!value.ids||value.ids===rows.map(r=>r.id).join('|'))&&
   value.answers.every((answer:string,i:number)=>rows[i].choices.includes(answer))&&
   Number.isInteger(value.index)&&value.index>=0&&value.index<=value.answers.length&&
   value.answers.length-value.index<=1)return value
 }catch{}
 return {answers:[],index:0}
}

// Previously shared #quiz-YYYY-MM-DD links keep their original questions.
function legacySet(roster:Emperor[],events:Entity[],day:number):Question[]{
 return questions(questionBank(roster,events),day).map((q,i)=>({
  ...q,id:q.event.id,source:q.event.id,scope:q.event.scope,group:q.event.id,level:i+1,kind:'经典挑战',
  explanation:dateText(q.year)+' 年 · '+personLabel(q.ruler)+'在位。'+q.event.description
 }))
}

async function fetchPack(lookup:Map<string,Entity>,signal:AbortSignal,refresh:boolean){
 const url=import.meta.env.BASE_URL+'quiz-v2.json?v='+import.meta.env.QUIZ_VERSION
 const response=await fetch(url,{signal,cache:refresh?'reload':'default'})
 if(!response.ok)throw Error('题库请求失败：HTTP '+response.status)
 const data:Pack=await response.json()
 if(!Array.isArray(data.bank)||!data.bank.length||data.bank.some(q=>!q?.id||!q.prompt||!q.answer||!Array.isArray(q.choices)||!q.choices.includes(q.answer))||
  !Array.isArray(data.schedule)||!data.schedule.length||
  data.schedule.some(day=>!Array.isArray(day)||day.length!==5||day.some(i=>!Number.isInteger(i)||!data.bank[i])))
  throw Error('题库或排期数据不完整')
 const missing=data.bank.find(q=>!lookup.has(q.source))
 // Retry a stale pack once. Questions contain their own answers and explanations.
 if(missing&&!refresh)throw Error('题库引用的档案不存在：'+missing.source)
 return data
}

export function Challenge({day,roster,events,biographies,...actions}:Actions&{day:number,roster:Emperor[],events:Entity[],biographies:Entity[]}){
 const [linked,setLinked]=useState(()=>typeof location==='undefined'?'':location.hash)
 const [pack,setPack]=useState<Pack>()
 const [error,failed]=useState(false)
 const [attempt,retry]=useState(0)
 const [mode,switchTo]=useState<Mode>('每日五题')
 const [custom,start]=useState<Question[]>()
 const [wrong,mark]=useState(savedMistakes)
 const [local,available]=useState(true)
 const [axis,setAxis]=useState('朝代')
 const [value,select]=useState('')
 const backup=error&&!pack&&!linked.startsWith('#quiz-')
 const legacy=backup||/^#quiz-\d/.test(linked)
 const seed=quizDay(linked.replace('#quiz-v2-','#quiz-'),day)
 const lookup=useMemo(()=>new Map([...roster,...events,...biographies].map(r=>[r.id,r])),[roster,events,biographies])
 const daily=useMemo(()=>legacy?legacySet(roster,events,seed):pack?dailyQuestions(pack,seed):[],[legacy,pack,seed,roster,events])
 const bank=pack?.bank
 const pending=useMemo(()=>{
  const ids=new Set(wrong)
  return bank?.filter(q=>ids.has(q.id))??[]
 },[wrong,bank])
 const kindCount=useMemo(()=>new Set(bank?.map(q=>q.kind)).size,[bank])
 const categories=useMemo(()=>{
  const groups=new Map<string,Question[]>()
  for(const q of bank??[]){
   const source=lookup.get(q.source)
   const who=source&&'personId' in source?lookup.get(String(source.personId)):source
   const label=axis==='题型'?q.kind:axis==='难度'?q.level+' · '+levels[q.level-1]:
    axis==='帝王'?who&&'biographyIds' in who?rulerTitle(who as Emperor)+' · '+(who as Emperor).name:undefined:
    (who as Emperor|undefined)?.polityName??roster.find(r=>r.scope===q.scope&&r.year!<=q.year&&r.endYear!>=q.year)?.polityName
   if(!label)continue
   if(!groups.has(label))groups.set(label,[])
   groups.get(label)!.push(q)
  }
  return [...groups].sort((a,b)=>axis==='难度'?a[0].localeCompare(b[0]):b[1].length-a[1].length)
 },[axis,bank,lookup,roster])
 useEffect(()=>{
  const ctrl=new AbortController()
  failed(false)
  async function loadPack(){
   for(const refresh of attempt?[true]:[false,true]){
    try{
     const data=await fetchPack(lookup,ctrl.signal,refresh)
     if(!ctrl.signal.aborted)setPack(data)
     return
    }catch(reason){
     if(ctrl.signal.aborted)return
     if(refresh){
      console.warn('历史挑战',reason)
      failed(true)
     }
    }
   }
  }
  void loadPack()
  return ()=>ctrl.abort()
 },[attempt,lookup])
 useEffect(()=>{
  function follow(){
   setLinked(location.hash)
   if(location.hash.startsWith('#quiz-')){
    switchTo('每日五题')
    start(undefined)
    document.getElementById('challenge')?.scrollIntoView({block:'center'})
   }
  }
  follow()
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[pack])
 function record(q:Question,correct:boolean){
  if(legacy&&mode==='每日五题')return
  const next=correct?wrong.filter(id=>id!==q.id):[...new Set([q.id,...wrong])]
  mark(next)
  try{localStorage.setItem(mistakes,JSON.stringify(next))}catch{available(false)}
 }
 const rows=mode==='每日五题'?daily:custom
 const chosen=categories.find(([name])=>name===value)??categories[0]
 const dailyKey=mode==='每日五题'?'diji.quiz.'+(legacy?'v1.':'v2.')+quizDate(seed):''
 function choose(next:Mode){
  switchTo(next)
  start(next==='无限挑战'&&bank?practiceRows(bank,bank.length):undefined)
 }
 return <section id="challenge" aria-label="每日历史挑战" onPointerDown={actions.pause}>
 <div className="quiz-tabs">{modes.map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{if(m!==mode)choose(m)}}>{m}{m==='错题本'&&pending.length?' '+pending.length:''}</button>)}
 {bank&&<small>{bank.length.toLocaleString('zh-CN')} 道题 · {kindCount} 类</small>}</div>
 {error&&!bank&&<p role="status">{backup&&mode==='每日五题'?'完整题库暂不可用，先试试经典五题。':'完整题库暂不可用。'} <button onClick={()=>retry(attempt+1)}>重新加载题库</button></p>}
 {!bank&&!error&&!legacy&&<p role="status">正在载入题库…</p>}
 {bank&&mode==='专项练习'&&!custom&&<div className="quiz-picker">
 <select aria-label="练习分类" value={axis} onChange={e=>{setAxis(e.target.value);select('')}}>
 {['朝代','帝王','题型','难度'].map(a=><option key={a}>{a}</option>)}</select>
 <select aria-label="选择专项" value={chosen?.[0]} onChange={e=>select(e.target.value)}>
 {categories.map(([name,group])=><option value={name} key={name}>{name} · {group.length} 题</option>)}</select>
 <button onClick={()=>start(practiceRows(chosen[1],10))}>开始练习 · 最多 10 题 <ArrowRight/></button>
 </div>}
 {bank&&mode==='错题本'&&!custom&&<div className="quiz-picker">{pending.length?<button onClick={()=>start(practiceRows(pending,10))}>复习错题 · 答对后移出 <ArrowRight/></button>:<p>暂无错题。答错的题目会自动收在这里。</p>}</div>}
 {rows&&rows.length>0&&<Quiz key={mode+dailyKey} rows={rows} mode={mode} storageKey={dailyKey} date={quizDate(seed)} legacy={legacy} lookup={lookup}
  record={record} local={local} unavailable={()=>available(false)} reset={()=>choose(mode)} {...actions}/>}
 {mode==='每日五题'&&(legacy||seed!==day)&&<button className="quiz-today" onClick={()=>{history.replaceState(history.state,'',location.pathname+location.search);setLinked('')}}>切换到今天的题目 →</button>}
 </section>
}

type QuizProps=Actions&{
 rows:Question[],mode:Mode,storageKey:string,date:string,legacy:boolean,lookup:Map<string,Entity>,
 record:(q:Question,correct:boolean)=>void,local:boolean,unavailable:()=>void,reset:()=>void
}
function Quiz({rows,mode,storageKey,date,legacy,lookup,record,local,unavailable,reset,read,jump,invite}:QuizProps){
 const [progress,update]=useState(()=>load(storageKey,rows))
 const [practice,review]=useState<Progress>()
 const [round,advance]=useState(0)
 const [run,setRun]=useState(0)
 const [best,setBest]=useState(()=>{try{return Number(localStorage.getItem("diji.quiz.best"))||0}catch{return 0}})
 const title=useRef<HTMLHeadingElement>(null)
 const daily=mode==='每日五题',infinite=mode==='无限挑战'
 const wrong=rows.filter((r,i)=>progress.answers[i]&&progress.answers[i]!==r.answer)
 const set=practice?wrong:rows
 const {answers,index}=practice??progress
 const q=set[index]
 const selected=answers[index]
 const correct=answers.filter((answer,i)=>answer===set[i].answer).length
 const source=q&&lookup.get(q.source)
 function save(next:Progress){
  if(practice){review(next);return}
  update(next)
  if(!storageKey)return
  try{localStorage.setItem(storageKey,JSON.stringify({...next,ids:rows.map(r=>r.id).join('|')}))}catch{unavailable()}
 }
 function focus(){
  requestAnimationFrame(()=>{
   title.current?.focus({preventScroll:true})
   if((title.current?.getBoundingClientRect().top??0)<0)title.current?.scrollIntoView({block:'center'})
  })
 }
 function next(){
  if(infinite&&index===rows.length-1){
   advance(round+1)
   update({answers:[],index:0})
  }else save({answers,index:index+1})
  focus()
 }
 const name=(row:Entity)=>'name' in row?String(row.name):row.title
 return <>
 <div className="quiz-head"><b>{practice?'错题复习':daily?'每日历史挑战':mode}</b>
 {daily?<time>{date}</time>:<button onClick={()=>{if(infinite){advance(0);setRun(0);update({answers:[],index:0})}reset()}}>{infinite?'重新开始':'重新选择'}</button>}
 {infinite?<small>连对 {run} · 最高 {best}</small>:<span>{set.map((item,i)=><i key={item.id} data-state={!answers[i]?i===index?'active':'':answers[i]===item.answer?'right':'wrong'}/>)}</span>}
 </div>
 {q?<><h2 ref={title} tabIndex={-1}><small>第 {infinite?round*rows.length+index+1:index+1+' / '+set.length} 题　{q.kind}{daily&&legacy?'':' · '+levels[q.level-1]}</small>{q.prompt}</h2>
 <div className="quiz-options">{q.choices.map((value,i)=><button key={q.id+value}
  disabled={!!selected} data-state={selected?value===q.answer?'right':selected===value?'wrong':'':''}
  onClick={()=>{
   if(infinite){
    const streak=value===q.answer?run+1:0
    setRun(streak)
    if(streak>best){
     setBest(streak)
     try{localStorage.setItem('diji.quiz.best',String(streak))}catch{unavailable()}
    }
   }
   record(q,value===q.answer)
   save({answers:[...answers,value],index})}}>
 <span>{'甲乙丙丁'[i]}</span>{value}
 {selected&&(value===q.answer?<Check/>:selected===value?<X/>:null)}
 </button>)}</div>
 {selected&&<div className="quiz-reveal" data-reading={q.source}>
 <div role="status"><b>{selected===q.answer?'答对了':'正确答案是 '+q.answer}</b>
 <p>{q.explanation}</p></div>
 {q.related&&<div className="quiz-references">对照档案{q.related.map(id=>{
  const row=lookup.get(id)
  return row&&<button key={id} onClick={()=>read(row)}>{name(row)} ›</button>
 })}</div>}
 <div className="quiz-actions">{source&&<button onClick={()=>read(source)}>查看档案</button>}
 <button onClick={()=>jump(q.year,source&&('personId' in source?String(source.personId):'name' in source?source.id:source.dynastyId))}>回到 {dateText(q.year)} 年</button>
 <button className="quiz-primary" onClick={next}>{!infinite&&index===set.length-1?'查看成绩':'下一题'}<ArrowRight/></button></div>
 </div>}</>:<>
 <h2 ref={title} tabIndex={-1}>{practice?'复习完成':'挑战完成'} · 答对 {correct} / {set.length} 题</h2>
 <div className="quiz-roundup">{set.map((item,i)=><button key={item.id} disabled={!lookup.has(item.source)} onClick={()=>read(lookup.get(item.source)!)}>
 {answers[i]===item.answer?<Check aria-label="正确"/>:<X aria-label="错误"/>}
 {item.prompt}<small>{item.answer}</small><ArrowRight/></button>)}</div>
 <div className="quiz-actions">
 {practice?<button onClick={()=>{review(undefined);focus()}}>返回首次成绩</button>:<>
 {wrong.length>0&&<button onClick={()=>{review({answers:[],index:0});focus()}}>复习错题（{wrong.length}）</button>}
 {daily?<button className="quiz-primary" onClick={()=>invite(date,correct,legacy)}><Share2/>分享战绩 · 邀请答题</button>:<button className="quiz-primary" onClick={reset}>返回练习</button>}</>}
 </div>
 </>}
 <small className="quiz-note">{!local?'浏览器未能保存进度，刷新后可能丢失。':daily?'按站内年表出题。首次作答保存在此浏览器，复习不改变成绩。':'练习不影响每日成绩。错题保存在此浏览器，答对后自动移出。'}</small>
 </>
}
