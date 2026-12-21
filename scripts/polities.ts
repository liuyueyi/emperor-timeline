import {attestations} from '../src/minorCourts.ts'
import {readFileSync} from 'node:fs'
import type {Emperor,Entity} from '../src/history.ts'

type King=[string,number,number,string?]
type Local={key:string,title:string,year:number,endYear:number,lane:number,group:string,source:string,kings:King[]}
export function projectPolities(dynasties:Entity[],roster:Emperor[]){
 const path='data/local/polities.json'
 const {sources,rows}:{sources:Record<string,string>,rows:Local[]}=JSON.parse(readFileSync(path,'utf8'))
 const regimes:Entity[]=JSON.parse(readFileSync('data/normalized/regimes.json','utf8'))
 const out:Entity[]=[]
 const base=[...roster]
 function add(row:Entity,lane:number,group:string,members:Emperor[],kings:King[]=[]){
  Object.assign(row.raw,{lane,group})
  out.push(row)
  kings.forEach(([name,year,endYear,title],i)=>{
   const bios=row.raw.bios as Record<string,string>|undefined
   // Preserve the published link after correcting King Yuan's first year.
   const keyYear=row.id==='polity:东周'&&name==='姬仁'?-476:year
   const e:Emperor={id:'person:'+row.id+':'+keyYear+':'+name,scope:row.scope,dynastyId:row.dynastyId??row.id,
    regimeId:row.id.startsWith('regime:')?row.id:undefined,name,year,endYear,title:title??'君主',
    origin:row.origin+(row.raw.state?'/':'/kings/')+i,sourceIds:[...row.sourceIds,row.id],biographyIds:[],caseIds:[],eventIds:[],
    raw:{intro:bios?.[name]??'仅收录在位年表，暂无独立生平档案。',bio:bios?.[name],
     profileOrigin:bios?.[name]?(row.scope==='zhou'?'data/local/zhou-profiles.json#/':row.origin+'/bios/')+name:undefined,chronology:!bios?.[name],references:row.raw.references,eraName:[]}}
   roster.push(e)
   members.push(e)
  })
  for(const e of members){
   if(e.polityId)throw Error('重复归属 '+e.id)
   e.polityId=row.id
   e.polityName=row.title
  }
  delete row.raw.bios
 }
 const profiles=JSON.parse(readFileSync('data/local/zhou-profiles.json','utf8'))
 const early=(scope:string,title:string,year:number,endYear:number,lane:number,kings:King[]=[])=>{
  const dynasty=dynasties.find(d=>d.scope===scope)!
  const id=title===dynasty.title?dynasty.id:'polity:'+title
  const references=[{title:'周王纪年',url:'https://ygx.sxu.edu.cn/portals/07z'},{title:'春秋战国诸侯年表',url:'https://zh.wikipedia.org/wiki/周朝諸侯國君主列表'}]
  const members=base.filter(e=>e.scope===scope&&e.year!>=year&&e.year!<=endYear&&!e.polityId&&title!=="禹治水")
  add({id,scope,dynastyId:dynasty.id,title,year,endYear,approx:year< -841,
   origin:kings.length?'scripts/polities.ts#'+title:dynasty.origin,sourceIds:dynasty.sourceIds,raw:{references,bios:profiles}},
   lane,lane?(year< -475?'春秋':'战国'):'',members,kings)
 }
 early('xia','禹治水',-2080,-2070,0)
 early('xia','夏',-2070,-1600,0)
 early('shang','商',-1600,-1046,0)
 early('zhou','西周',-1046,-771,0)
 early('zhou','东周',-770,-256,0,[
  ['姬胡齐',-681,-677,'僖王'],['姬壬臣',-618,-613,'顷王'],['姬班',-612,-607,'匡王'],
  ['姬夷',-585,-572,'简王'],['姬泄心',-571,-545,'灵王'],['姬贵',-544,-520,'景王'],['姬猛',-520,-520,'悼王'],
  ['姬仁',-475,-469,'元王'],['姬介',-468,-441,'贞定王'],['姬去疾',-441,-441,'哀王'],['姬叔袭',-441,-441,'思王'],
  ['姬嵬',-440,-426,'考王'],['姬骄',-401,-376,'安王'],['姬喜',-375,-369,'烈王'],['姬定',-320,-315,'慎靓王']
 ])
 // 诸侯色带只覆盖所列君主的纪年，非建国年代。
 const pathStates='data/local/states.json'
 const states:Record<string,King[]>=JSON.parse(readFileSync(pathStates,'utf8'))
 const lives:Record<string,string>=JSON.parse(readFileSync('data/local/state-lives.json','utf8'))
 const lanes=['秦国 战国秦','齐国','楚国 战国楚','燕国','韩国','赵国','魏国','晋国','战国齐','吴国','越国','鲁国','郑国','宋国','卫国','曲沃','陈国','蔡国','曹国','中山','杞国','许国','邾国','莒国','滕国','薛国']
 for(const [state,name,rank,y,,,,,life] of attestations){
  const title=state+'国'
  if(!states[title]){states[title]=[];lanes.push(title)}
  states[title].push([name,y,y,rank])
  lives[title+':'+y+':'+name]=life
 }
 const stateRefs=[{title:'周朝诸侯国君主列表 · 各国纪年异说',url:'https://zh.wikipedia.org/wiki/周朝諸侯國君主列表'},
  {title:'史记 · 十二诸侯年表',url:'https://zh.wikisource.org/zh-hans/史記/卷014'},
  {title:'史记 · 六国年表',url:'https://zh.wikisource.org/zh-hans/史記/卷015'}]
 for(const [title,kings] of Object.entries(states)){
  const lane=lanes.findIndex(s=>s.split(' ').includes(title))+1
  if(!lane)throw Error('缺少色带 '+title)
  const year=kings[0][1],endYear=Math.max(...kings.map(k=>k[2]))
  const state=title.replace(/^战国|国$/g,'')
  const id='polity:'+title
  const group=year< -475?(endYear>=-475?'春秋 战国':'春秋'):'战国'
  const bios:Record<string,string>={}
  for(const [name,y,end,rank] of kings){
   if(y>end||!rank)throw Error('年表异常 '+name)
   const key=title+':'+y+':'+name
   if(!lives[key])throw Error('缺少列国小传 '+key)
   bios[name]=profiles[name]??lives[key]
  }
  add({id,scope:'zhou',dynastyId:'dynasty:zhou',title,year,endYear,origin:pathStates+'#/'+title,
   sourceIds:['states:'+title],raw:{state,references:stateRefs,bios}},lane,group,[],kings)
  for(const r of roster.filter(r=>r.polityId===id)){
   r.raw.state=state
   const key=title+':'+r.year+':'+r.name
   r.raw.life=lives[key]
   const attested=attestations.find(([country,who])=>country===state&&who===r.name)
   if(attested){
    r.raw.attested=attested[6]
    r.raw.references=[{title:'左传 · '+attested[6],url:'https://zh.wikisource.org/zh-hans/春秋左氏傳/'+attested[6].slice(0,2)}]
   }
   if(!profiles[r.name])r.raw.bio=r.raw.intro=lives[key]
   if(['魏驹','韩虎'].includes(r.name))r.approx=true
   if(['许','邾','莒','滕','薛','杞'].includes(state)){
    r.raw.references=[{title:'春秋左氏传 · 编年对读',url:'https://zh.wikisource.org/zh-hans/春秋左氏傳'},...stateRefs]
   }
   r.raw.profileOrigin=profiles[r.name]?'data/local/zhou-profiles.json#/'+r.name:'data/local/state-lives.json#/'+key
   if(!profiles[r.name])r.raw.register=true
   if(state==='莒'||['姜郑','姜成','姒春','姒姑容','杞成公'].includes(r.name))r.approx=true
   if((state==='越'&&r.year!> -465)||state==='中山'||(state==='晋'&&r.year!> -400)||state==='吴'&&r.year!< -585)r.approx=true
  }
 }
 const king=roster.find(e=>e.name==='嬴政'&&e.scope==='zhou')!
 const emperor=base.find(e=>e.id==='person:qin-emp-shihuang')!
 Object.assign(king,{birthYear:emperor.birthYear,deathYear:emperor.deathYear,biographyIds:emperor.biographyIds,eventIds:emperor.eventIds,raw:{...emperor.raw,life:king.raw.life,state:'秦',eraName:[],intro:'秦王政于前221年统一六国，改称始皇帝。'}})
 for(const d of dynasties){
  const key=d.id.slice(8)
  if(!['qin','sui','tang','yuan','ming','qing'].includes(key))continue
  add({...d,raw:{},...(key==='qing'?{year:1616,title:'后金与清'}:{})},
   ['sui','yuan','qing'].includes(key)?1:0,'',base.filter(e=>e.dynastyId===d.id))
 }
 rows.forEach(({key,title,year,endYear,lane,group,source,kings},i)=>{
  const references=[source,...group==='南北朝'?[group]:[]].map(title=>({title,url:sources[title]}))
  const members=base.filter(e=>e.scope==='wudai'?e.title?.startsWith(title):e.scope==='song'?(e.year!<1127?'beisong':'nansong')===key:e.scope===key)
  add({id:'polity:'+key,scope:key,title,year,endYear,origin:path+'#/rows/'+i,
   sourceIds:references.map(r=>'local:'+r.title),raw:{references}},lane,group,members,kings)
 })
 const ends:number[]=[]
 for(const r of regimes.sort((a,b)=>a.year!-b.year!)){
  const members=base.filter(e=>e.regimeId===r.id)
  const row={...r,raw:{bios:r.raw.bios}}
  if(members.length){
   const names:Record<string,[string,number]>={'魏':['曹魏',0],'蜀（汉）':['蜀汉',1],'吴':['东吴',2]}
   const [name,lane]=names[r.title!]??[r.title!,0]
   add({...row,title:name},lane,r.scope==='jin'?'两晋':'三国',members)
  }else{
   let lane=2
   while(ends[lane]>r.year!)lane++
   ends[lane]=r.endYear!
   if(r.title==='吴')row.title='南吴'
   add(row,lane,r.scope==='jin'?'十六国':'五代十国',[],r.raw.kings as King[])
  }
 }
 for(const r of base)if(!r.polityId)throw Error('无政权归属 '+r.id)
 return out.sort((a,b)=>Number(a.raw.lane)-Number(b.raw.lane)||b.year!-a.year!)
}
