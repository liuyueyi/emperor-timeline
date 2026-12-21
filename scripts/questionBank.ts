import {earliestYear} from '../src/range.ts'
import {readFileSync} from 'node:fs'
import type {Biography,Emperor,Entity} from '../src/history.ts'
import {allReigns,dateText,rulerTitle,tickOf} from '../src/centuries.ts'
import type {Question} from '../src/question.ts'

type Data={roster:Emperor[],events:Entity[],biographies:Biography[]}
type Rule=Omit<Question,'choices'|'source'|'scope'|'year'>&{row:Entity,others:string[],year?:number}
const date=(year:number)=>dateText(year)+' 年'
const person=(r:Emperor)=>(rulerTitle(r)==='君主'?r.polityName+'君主':rulerTitle(r))+' · '+r.name
// A numeric index year can represent a period, a disputed date or a lunar year
// crossing January. Keep these out of both questions and ordering choices.
const ambiguous=/空印案|停止远洋|仁宣之治|弘治中兴|行省制度|国本之争|辽东战事|嘉靖修道|严嵩专权|魏忠贤专权|阉党与东林党|洪武大移民|平反冤案|重用贤臣|崇祯末年|明末农民起义|万历三大征|王莽代汉|代汉建新|绿林赤眉|王田私属|黄巢攻?入长安|受魏禅|禅位·魏亡|吴桥兵变·孔有德降清|杯酒释兵权|张骞凿空|张骞出使|军机处|东兴之战|宝历宫变|六下江南/
const interrupted=new Set(['刘婴','图帖睦尔','武曌','司马衷','司马德宗','李晔','赵构','杨广'])
// The roster omits some short reigns, e.g. 张耀灵 and 元宁宗.
const successionGaps=new Set(['刘衎','张重华','慕容宝','萧绎','也孙铁木儿','元朗'])
const exact=(e:Entity)=>!!e.year&&e.year>=earliestYear&&e.year<=1912&&!e.approx&&!e.raw.register&&!!e.description&&!!e.title&&!ambiguous.test(e.title)&&
 (e.rawDate===String(e.year)||/^\d{4}-\d\d-\d\d$/.test(e.rawDate??''))&&!/约|待考|存疑|一说|或为|不详/.test(e.title)
const unique=(items:string[])=>[...new Set(items)]
const count=(items:string[])=>{
 const counts=new Map<string,number>()
 for(const item of items)counts.set(item,1+(counts.get(item)??0))
 return (s:string)=>counts.get(s)??0
}
function random(key:string){
 let seed=2166136261
 for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619)
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function shuffle<T>(values:T[],key:string){
 const next=random(key),out=values.slice()
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(next()*(i+1))
  ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
const eventKey=(r:Entity)=>'event:'+r.year+':'+r.title

export function generate({roster,events,biographies}:Data){
 const bank:Question[]=[]
 const prompts=new Set<string>()
 const ids=new Set<string>()
 function add({row,others,year=row.year,...q}:Rule){
  if(!year||year<earliestYear||year>1912||/有争议|待考|一说|存疑|或作|另一说|异说|约在|不详|传说|推测/.test(q.explanation)||q.prompt.includes(q.answer)||!q.answer||!q.explanation||prompts.has(q.prompt)||ids.has(q.id))return
  const distractors=unique(others).filter(a=>a&&a!==q.answer).slice(0,3)
  if(distractors.length!==3)return
  const choices=shuffle([q.answer,...distractors],'options:'+q.id)
  prompts.add(q.prompt);ids.add(q.id)
  bank.push({...q,source:row.id,scope:row.scope,choices,year})
 }
 for(const scope of ['xia','shang','zhou']){
  const {quiz}=JSON.parse(readFileSync('data/upstream/chinese-history-atlas/original/data/'+scope+'/quiz.json','utf8'))
  for(const {emperor,items} of quiz){
   const row=roster.find(r=>r.sourceId===emperor)!
   for(const [i,item] of items.entries()){
    const opts:{t:string,ok?:boolean}[]=item.options
    const answer=opts.find(o=>o.ok)!.t
    add({row,id:'atlas:'+emperor+':'+i,group:row.id,level:2,kind:'史料辨析',prompt:item.q,answer,others:opts.map(o=>o.t),explanation:item.why})
   }
  }
 }
 const complete=allReigns(roster)
 const runs=complete.filter(r=>!r.approx&&!r.raw.register&&r.polityId&&r.polityName)
 const first=runs.filter((r,i)=>r.year>=earliestYear&&runs.findIndex(v=>v.id===r.id)===i)
 const byId=new Map(roster.map(r=>[r.id,r]))
 const periods=(r:Emperor)=>runs.filter(x=>x.id===r.id)
 const span=(r:Emperor)=>periods(r).map(v=>dateText(v.year)+'—'+date(v.endYear)).join('、')
 const names=count(roster.map(r=>r.name))
 const labels=count(roster.map(person))
 const eligible=first.filter(r=>!interrupted.has(r.name)&&names(r.name)===1&&labels(person(r))===1)
 const polityOptions=unique(first.map(r=>r.polityName!))
 const eras=(r:Emperor)=>Array.isArray(r.raw.eraName)?r.raw.eraName.filter((v):v is string=>typeof v==='string'&&/^\p{Script=Han}{2,6}$/u.test(v)&&!/(未改元|沿用|在位|不详|无年号)/.test(v)):[]
 const used=count(roster.flatMap(eras))
 const clues=first.flatMap(r=>Array.isArray(r.raw.people)?r.raw.people:[])
 const clueNames=unique(clues.map(c=>c.name).filter(n=>typeof n==='string'&&/^\p{Script=Han}{2,5}$/u.test(n)))
 const nearNames=(year:number,key:string)=>{
  const distances=new Map<string,number>()
  for(const r of first)for(const p of Array.isArray(r.raw.people)?r.raw.people:[]){
   distances.set(p.name,Math.min(distances.get(p.name)??Infinity,Math.abs(r.year-year)))
  }
  return shuffle(clueNames,key).sort((a,b)=>distances.get(a)!-distances.get(b)!)
 }
 const clueCount=count(clues.map(c=>c.note))
 const totals=eligible.map(r=>({r,n:periods(r).reduce((sum,v)=>sum+tickOf(v.endYear)-tickOf(v.year),0)}))
 const lives=eligible.filter(r=>r.birthYear&&r.deathYear&&r.birthYear<r.deathYear&&!r.raw.alternateBirth&&!r.raw.alternateDeath)
 for(const r of eligible){
  const peers=eligible.filter(v=>v.id!==r.id).sort((a,b)=>Number(b.polityId===r.polityId)-Number(a.polityId===r.polityId)||Math.abs(a.year-r.year)-Math.abs(b.year-r.year))

  const polity=r.polityName!
  add({row:r,id:'dynasty:'+r.id,group:'dynasty:'+r.id,level:1,kind:'朝代归属',
   prompt:'「'+r.name+'」在本年表中是哪一政权的君主？',answer:polity,
   others:shuffle(polityOptions,r.id),explanation:person(r)+'在'+polity+'的在位记录为 '+span(r)+'。'})
  for(const era of eras(r)){
   if(r.year< -141||used(era)!==1||['神龙','宝应','光宅','垂拱','载初'].includes(era)||era===r.name||!r.title||r.title.includes(era))continue
   const level=['ming','qing'].includes(r.scope)?1:3
   add({row:r,id:'era:'+era,group:'era:'+era,level,kind:'年号辨识',
    prompt:'「'+polity+'」年表把年号「'+era+'」列在哪位君主名下？',answer:r.name,
    others:peers.filter(v=>!eras(v).includes(era)).map(v=>v.name),
    explanation:person(r)+'的在位年份为 '+span(r)+'，档案收录的年号包括「'+era+'」。'})
  }
  const line=runs.filter(v=>v.polityId===r.polityId)
  const next=line[line.indexOf(r)+1]
  if(next&&!successionGaps.has(r.name)&&!interrupted.has(next.name)&&next.year>=r.endYear&&next.year<=r.endYear+1&&next.id!==r.id&&
   line.filter(v=>v.year===next.year).length===1&&names(next.name)===1){
   add({row:r,id:'next:'+r.id,group:'accession:'+next.id,level:3,kind:'继位顺序',
    prompt:'按「'+polity+'」在位年表，'+r.name+(periods(r).length>1?'首次':'')+'在位结束后，下一位是谁？',answer:next.name,
    others:peers.map(v=>v.name),explanation:person(r)+'的这一段在位记录止于 '+date(r.endYear)+'，接下来是'+person(next)+'（'+dateText(next.year)+'—'+date(next.endYear)+'）。',related:[next.id]})
  }
  if(Array.isArray(r.raw.people))for(const c of r.raw.people){
   const name=c.name,note=c.note
   if(!clueNames.includes(name)||!note||note.length<10||note.length>95||note.includes(name)||clueCount(note)!==1||/[？?]|存疑|相传|一说|据说|传说|第一|唯一|最|野史|传闻|有争议|之谜/.test(note))continue
   const excluded=r.raw.people.map(x=>x.name)
   add({row:r,id:'clue:'+r.id+':'+name,group:'clue:'+name,level:2,kind:'人物关系',
    prompt:r.name+'的关联人物中，哪位符合这条记载？「'+note+'」',answer:name,
    others:nearNames(r.year,name).filter(v=>v!==r.name&&!excluded.includes(v)&&!note.includes(v)),
    explanation:person(r)+'的档案将'+name+'列为关联人物'+(c.role||c.relation?'，身份或关系为「'+(c.role||c.relation)+'」':'')+'。'})
  }
 }
 for(const r of lives){
  const y=r.year
  if(r.birthYear!>=y||r.deathYear!<=y)continue
  const others=lives.filter(v=>v.deathYear!<y-1||v.birthYear!>y+1).sort((a,b)=>Math.abs(a.year-y)-Math.abs(b.year-y))
  add({row:r,id:'life:'+r.id,group:'life:'+r.id,level:2,kind:'同时代人物',
   prompt:'按生卒年判断，以下哪位君主在 '+date(y)+' 尚在人世？',answer:r.name,
   others:others.map(v=>v.name),explanation:person(r)+'的生卒年为 '+dateText(r.birthYear)+'—'+date(r.deathYear!)+'。其余三人的生卒区间均不包括 '+date(y)+'。'})
 }
 const pool=events.filter(exact)
 const eventCounts=count(events.map(e=>e.title??''))
 const dated=pool.filter(e=>eventCounts(e.title!)===1)
 for(const event of dated){
  const year=event.year!,title=event.title!,group=eventKey(event)
  const active=complete.filter(r=>r.scope===event.scope&&r.year<=year&&year<=r.endYear)
  const r=active[0]
  if(active.length===1&&!r.approx&&!r.raw.register&&!interrupted.has(r.name)&&r.year<year&&r.endYear>year&&labels(person(r))===1&&!title.includes(r.name)&&!title.includes(r.title??'')&&!eras(r).some(v=>title.includes(v))){
   add({row:event,id:'who:'+event.id,group,level:1,kind:'在位君主',
    prompt:date(year)+'，发生「'+title+'」时，谁是「'+r.polityName+'」的在位君主？',answer:person(r),
    others:eligible.filter(x=>x.polityId===r.polityId&&x.id!==r.id).map(person),
    explanation:person(r)+'的在位年份为 '+dateText(r.year)+'—'+date(r.endYear)+'。'+event.description,related:[r.id]})
  }
  const participants=event.raw.participants
  if(Array.isArray(participants)){
   const answer=participants.find(n=>clueNames.includes(n)&&!title.includes(n))
   if(answer)add({row:event,id:'participant:'+event.id,group,level:2,kind:'事件人物',
    prompt:'「'+title+'」的档案参与者名单里有谁？',answer,
    others:nearNames(year,title).filter(n=>!participants.some(p=>p.includes(n)||n.includes(p))&&!event.description!.includes(n)&&!title.includes(n)),
    explanation:'档案列出的参与者有'+participants.join('、')+'。'})
  }
  const near=dated.filter(e=>e.year!==year).sort((a,b)=>Math.abs(a.year!-year)-Math.abs(b.year!-year))
  add({row:event,id:'date:'+event.id,group,level:4,kind:'事件年份',
   prompt:'长卷把「'+title+'」标在哪一年？',answer:date(year),others:near.map(e=>date(e.year!)),
   explanation:'「'+title+'」的年表节点是 '+date(year)+'。'+event.description})
  const prior=near.filter(e=>e.year!<year).slice(0,10)
  const later=near.filter((e,i)=>e.year!>year&&near[i-1]?.year!==e.year).slice(0,15)
  if(prior.length&&later.length>=3){
   const earlier=shuffle(prior,event.id)[0]
   const options=[earlier,...shuffle(later,event.id).slice(0,3)]
   add({row:event,id:'before:'+event.id,group,level:5,kind:'时间排序',
    prompt:'按长卷的标注年份，哪件事早于「'+title+'」？',answer:earlier.title!,
    others:options.slice(1).map(e=>e.title!),related:options.map(e=>e.id),
    explanation:[event,...options].sort((a,b)=>a.year!-b.year!).map(e=>date(e.year!)+' '+e.title).join('；')+'。'})
  }
 }
 const bioCount=count(biographies.map(b=>b.personId+':'+b.title))
 for(const b of biographies.filter(exact)){
  const r=byId.get(b.personId)
  if(!r||r.name==='刘婴'||(r.birthYear&&b.year!<r.birthYear)||(r.deathYear&&b.year!>r.deathYear))continue
  if(/年间|后期|身后|被韦后毒死|被宦官毒死|长期不上朝|陈桥兵变关键谋划者|开始不上朝|六筦|摊丁入亩|改土归流|宰衡|新都侯|太子妃|修《氏族志》|即位·改元太和|迁都武昌·还建业|亲政尝试·被废|先入关中|还定三秦|甘英使大秦/.test(b.title!))continue
  if(b.title!.includes('崩')||bioCount(b.personId+':'+b.title)!==1||b.title!.length<2||/出生|生于|卒于|病逝|驾崩|去世|生辰|\d{3,}/.test(b.title!))continue
  if(/即位|登基/.test(b.title!)&&r.year!==b.year)continue
  const link=events.find(e=>e.year===b.year&&(b.eventIds?.includes(e.id)||e.title===b.title))
  const group=link?eventKey(link):/即位|登基/.test(b.title!)?'accession:'+r.id:'bio:'+r.id+':'+b.year
  const year=b.year!
  const others=shuffle([-15,-10,-8,-5,-2,2,5,8,10,15],b.id).map(n=>year+n).filter(y=>y!==0&&y>=earliestYear&&y<=1912&&(!r.birthYear||y>=r.birthYear)&&(!r.deathYear||y<=r.deathYear))
  add({row:b,id:'bio:'+b.id,group,level:4,kind:'生平纪年',
   prompt:person(r)+'的生平纪事「'+b.title+'」记在哪一年？',answer:date(year),others:others.map(date),
   explanation:date(year)+' · '+b.description,related:[r.id]})
 }
 for(const {r,n} of totals){
  const more=totals.filter(x=>x.n>n).sort((a,b)=>a.n-b.n)
  const less=totals.filter(x=>x.n<n).sort((a,b)=>b.n-a.n)
  if(!more.length||less.length<3)continue
  const longer=shuffle(more.slice(0,30),r.id)[0]
  const options=[longer,...shuffle(less.slice(0,45),r.id).slice(0,3)]
  add({row:r,id:'span:'+r.id,group:'span:'+r.id,level:5,kind:'在位比较',
   prompt:'按年表起止年差计算，谁比'+person(r)+'在位更久？',answer:person(longer.r),
   others:options.slice(1).map(x=>person(x.r)),related:options.map(x=>x.r.id),
   explanation:'各段起止年份相减再相加，跨公元不计零年。'+[ {r,n},...options].map(x=>x.r.name+' '+x.n+' 年').join('，')+'。'})
 }
 return bank
}

// Each level rotates independently. Oldest eligible item wins, including
// across December/January. Guard the loop boundary against the first 90 days.
export function schedule(bank:Question[],days=3650){
 const queues=Array.from({length:5},(_,i)=>shuffle(bank.flatMap((q,j)=>q.level===i+1?[j]:[]),'diji-v2-'+i))
 const first=new Map<string,number>(),last=new Map<string,number>(),used=new Map<number,number>()
 const result:number[][]=[]
 for(let day=0;day<days;day++){
  const scopes=new Set<string>(),sources=new Set<string>(),kinds=new Set<string>()
  const picks=queues.map((queue,i)=>{
   const offset=queue.findIndex(index=>{
    const q=bank[index]
    if(day-(used.get(index)??-Infinity)<365)return false
    if(day-(last.get(q.group)??-Infinity)<90||days-day+(first.get(q.group)??Infinity)<90)return false
    if(kinds.has(q.kind)||sources.has(q.source)||scopes.size+4-i<3&&scopes.has(q.scope))return false
    return true
   })
   if(offset<0)throw Error('无法排题 '+day+' / '+(i+1))
   const [index]=queue.splice(offset,1),q=bank[index]
   queue.push(index)
   used.set(index,day)
   last.set(q.group,day)
   if(!first.has(q.group))first.set(q.group,day)
   scopes.add(q.scope);sources.add(q.source);kinds.add(q.kind)
   return index
  })
  result.push(picks)
 }
 if(used.size!==bank.length)throw Error('存在无法排入的题目')
 return result
}
