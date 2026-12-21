import {inkIndex} from '../src/inkIndex.ts'
import {kinEvidence} from '../src/kinEvidence.ts'
import {stateMap} from '../src/stateMapData.ts'
import {dailyPick,dayKey,datedEvents,calendarEvents,topics,chapters,topicURL,linkedTopic} from '../src/readings.ts'
import {timelineURL} from '../src/timelineURL.ts'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {atYear,period,ordinal,type Emperor,type Biography,type Entity} from '../src/history.ts'
const load=(k:string)=>JSON.parse(readFileSync('data/normalized/'+k+'.json','utf8'))
assert.equal(ordinal(1)-ordinal(-1),1)
assert.throws(()=>ordinal(0))
assert.equal(period('-230--221').endYear,-221)
assert.equal(period('1912-02-12').year,1912)
assert.equal(period('约前284-前208').approx,true)
assert.equal(period('早年').year,undefined)
const rulers:Emperor[]=load('emperors')
assert(atYear(rulers,755).some(e=>e.name==='李隆基'))
assert(atYear(rulers,240).length>=3)
const bios:Biography[]=load('biographies')
assert(bios.some(x=>x.rawDate==='早年'&&x.year===undefined))
assert.equal(new Set(rulers.flatMap(x=>x.biographyIds)).size,bios.length)
console.log('历史时间、并立政权、唐代样例与生平关联测试通过')
import {supplementTang,tangReigns} from '../src/tang.ts'
const original=rulers.filter(e=>e.scope==='tang')
const local=JSON.parse(readFileSync('data/local/tang-reigns.json','utf8'))
const combined=[...original,...supplementTang(original,local)]
const spans=tangReigns(combined)
assert.equal(supplementTang(combined,local).length,0)
assert.equal(spans.length,24)
for(let y=618;y<=907;y++)assert(atYear(spans,y).length,'唐代缺年 '+y)
assert.deepEqual(atYear(spans,805).map(x=>x.name),['李适','李诵','李纯'])
assert.deepEqual(atYear(spans,710).map(x=>x.name),['李显','李重茂','李旦'])
for(const [y,n] of [[618,'李渊'],[634,'李世民'],[695,'武曌'],[835,'李昂'],[865,'李漼'],[898,'李晔'],[907,'李柷']] as const)
 assert.equal(atYear(spans,y).at(-1)?.name,n)
console.log('唐代 618—907 逐年覆盖、交替年、复位分段与补录去重通过')
import {nominalAge} from '../src/history.ts'
assert.equal(nominalAge(685,762),78)
assert.equal(nominalAge(598,649),52)
assert.throws(()=>nominalAge(762,685))
const life=JSON.parse(readFileSync('data/local/tang-lifespans.json','utf8'))
for(const e of combined){
 const row=life.records[e.id]
 const birth=e.birthYear??row?.birthYear, death=e.deathYear??row?.deathYear
 assert(birth<=e.year!&&death>=e.endYear!,e.name)
 assert(nominalAge(birth,death)>0)
}
console.log('唐代 22 人生卒及虚岁核查通过')
import {advance,foot,moments} from '../src/motion.ts'




for(const id of Object.keys(moments))assert(load('events').some((x:Entity)=>x.sourceId===id),id)
for(let i=-24;i<24;i++){
 const f=foot(i/24)
 assert(f.lift>=0&&Math.abs(f.x)<19)
 assert(Math.abs(f.x-foot(i/24+1).x)<.0001)
}
console.log('步态循环、重大事件引用、连续播放与末年边界通过')

import {walkFrames,strideFrame} from '../src/xuanzongFrames.ts'
const sheet=readFileSync('public/xuanzong-walk.png')
assert.deepEqual([sheet.readUInt32BE(16),sheet.readUInt32BE(20)],[1536,1024])
assert(sheet[25]===6 || (sheet[25]===3 && sheet.includes(Buffer.from('tRNS'))), '步态图片需要透明通道')
for(const [i,[left,right,top,bottom,axis,sole]] of walkFrames.entries()){
 assert.equal(strideFrame(i/8),i)
 assert.equal(strideFrame(i/8-1),i)
 assert(left<axis&&axis<right&&top<sole&&sole<bottom)
 assert(left-axis>=-224&&right-axis<=224)
 assert(i%4===0||left>walkFrames[i-1][1])
}
console.log('玄宗八帧步态、透明通道、锚点与反向循环通过')



for(const rate of [.5,1,2,4]){
 for(const year of [713,755,756,757,763,875]){
  const next=advance(year-.02,100,rate)
  assert(next>year)
  assert(advance(next,100,rate)>next)
 }
}
assert.equal(advance(754,1500,4),760)
assert.equal(advance(906.9,100,4),907)
assert.equal(advance(755,0,1),755)
console.log('各倍速跨事件持续前进和末年停止通过')

import {onStage} from '../src/tang.ts'
import {paintings} from '../src/xuanzongFrames.ts'
const view=JSON.parse(readFileSync('public/scroll.json','utf8'))
const summerCourts=view.roster.filter((r:Emperor)=>r.polityName==='夏')
assert.equal(new Set(summerCourts.map(polityLabel)).size,2)
assert.ok(summerCourts.some((r:Emperor)=>r.scope==='xia'&&r.approx))

const segments=tangReigns(view.emperors)
assert.equal(segments.length,24)
for(let y=618;y<=907;y++){
 const current=atYear(segments,y)
 assert(current.length>0)
 assert(atYear(view.eras,y).length>0,'缺少纪年 '+y)
 current.forEach((r,i)=>{
  assert.equal(onStage(current,y+(i+.5)/current.length,''),r)
  assert.equal(onStage(current,y,r.id),r)
 })
}
for(const e of view.eras)assert(atYear(segments,e.year).some(r=>r.name===e.focus),e.name)
for(const r of segments.filter(e=>e.id.startsWith('person:local-'))){
 assert(r.biographyIds.length>=2)
 for(const id of r.biographyIds)assert(view.biographies.some((b:Biography)=>b.id===id&&b.personId===r.id&&Array.isArray(b.raw.references)))
}
for(const {src,frames} of Object.values(paintings)){
 const png=readFileSync('public'+src)
 assert.equal(png.readUInt32BE(16),1536)
 assert.equal(png.readUInt32BE(20),1024)
 assert(png[25]===6 || (png[25]===3 && png.includes(Buffer.from('tRNS'))), '步态图片需要透明通道')
 assert.equal(frames.length,8)
 for(const [l,r,t,b,x,y] of frames)assert(l<x&&x<r&&t<y&&y<b)
}
console.log('唐朝 290 年、24 段在位、纪年定位、补录档案和三套动画锚点通过')

import {indexEvents} from '../src/eventIndex.ts'
import {leg} from '../src/motion.ts'
const {links,byYear}=indexEvents(view.events,view.biographies)
assert.equal(byYear.get(755)?.[0].title,'安史之乱爆发')
assert.equal(byYear.get(757)?.length,2)
assert.equal(links.get('bio:tang-emp-xuanzong:10')?.sourceId,'tang-event-anshi-baofa')
assert.equal(links.get('bio:tang-emp-xuanzong:11')?.sourceId,'tang-event-maweiyi')
for(const e of view.events)assert(byYear.get(e.year)?.includes(e))
for(const b of view.biographies){
 if(b.eventIds?.length===1)assert.equal(links.get(b.id)?.id,b.eventIds[0])
 if(b.title==='灵武即位')assert(!links.has(b.id))
}
for(let i=0;i<1000;i++){
 const t=i/1000
 const p=leg(t),other=leg(t+.5)
 assert(p.lift===0||other.lift===0)
 if(t<.55)assert(Math.abs(p.x+64*t-17.6)<1e-6)
 assert(Math.abs(Math.hypot(p.kneeX,p.kneeY-p.hip)-33)<1e-6)
 assert(Math.abs(Math.hypot(p.x-p.kneeX,p.ankle-p.kneeY)-33)<1e-6)
 assert(p.lift>=Math.max(-6,21*Math.sign(p.tilt))*Math.sin(p.tilt*Math.PI/180)-1e-6)
}
console.log('事件索引、同年分流、连续步态、支撑脚和关节长度通过',links.size)

import {startStride} from '../src/motion.ts'
assert.equal(startStride(0,0),0)
assert.equal(startStride(.5,.12),1)
assert.equal(startStride(1,3),1)
for(const side of [-6,6]){
 for(const weight of [0,.1,.3,.5,.8,1]){
  for(let i=0;i<100;i++){
   const p=leg(i/100,weight,side)
   assert(Math.abs(Math.hypot(p.kneeX,p.kneeY-p.hip)-33)<1e-6)
   if(!weight)assert.deepEqual([p.x,p.tilt,p.lift,p.hip].map(n=>n||0),[side,0,0,106])
  }
 }
}
console.log('起步过渡与静止姿势检查通过')

import {calendar,tickOf,allReigns,polityLabel} from '../src/centuries.ts'
import {look} from '../src/looks.ts'
assert.equal(calendar(0),-1)
assert.equal(calendar(1),1)
assert.equal(advance(1911.9,500,1,1912),1912)
const globalRuns=allReigns(view.roster)
const missing:number[]=[]
for(let t=-220;t<=1912;t++){
 const y=calendar(t)
 assert(y!==0&&tickOf(y)===t)
 if(!atYear(globalRuns,y).length)missing.push(y)
}
assert.deepEqual(missing,[])
for(const [y,names] of [[-185,'刘恭'],[-182,'刘弘'],[500,'元恪 萧宝卷'],[1120,'赵佶 耶律延禧 完颜阿骨打 李乾顺']] as const){
 const present=atYear(globalRuns,y)
 for(const n of names.split(' '))assert(present.some(r=>r.name===n),y+n)
}
const bands=view.polities as import('../src/history.ts').Entity[]
for(let t=-2079;t<=1912;t++)assert(atYear(bands,calendar(t)).length,'无时期 '+calendar(t))
for(const p of bands){
 assert(!bands.some(q=>q!==p&&q.raw.lane===p.raw.lane&&q.year!<p.endYear!&&p.year!<q.endYear!),p.title)
}
for(const [y,names] of [[-205,'楚汉争霸 西楚 汉王政权'],[-50,'西汉'],[15,'新'],[24,'更始'],[50,'东汉'],[240,'曹魏 蜀汉 东吴'],[300,'西晋'],[350,'东晋 前凉'],[500,'北魏 南齐'],[560,'南陈 北齐 北周'],[585,'南陈 隋'],[1120,'北宋 辽 金 西夏'],[1150,'南宋 金 西夏']] as const){
 for(const n of names.split(' '))assert(atYear(bands,y).some(p=>p.title===n),y+n)
}
assert.equal(new Set(view.roster.map((e:{id:string})=>e.id)).size,view.roster.length)
for(const e of globalRuns)assert(e.origin&&bands.some(p=>p.id===e.polityId),e.id)
assert(atYear(globalRuns,240).length>=3)
assert.equal(new Set(segments.map(r=>paintings[r.name as keyof typeof paintings]?.src??JSON.stringify(look(r.name)))).size,22)
for(const p of view.emperors){
 assert(p.biographyIds.length>=3&&p.raw.people.length>0&&p.birthYear&&p.deathYear)
}
for(const r of view.routes)assert(r.coordinates.every((xy:number[])=>xy.every(Number.isFinite)))
console.log('秦至清逐年检查通过，缺在位记录年份数',missing.length,'唐朝 22 套造型、档案与路线坐标通过')

import {bandLayout,extent,firstTick,lastTick,scales,scrollYear} from '../src/rail.ts'
for(const scale of scales){
 const layout=bandLayout(view.dynasties,scale)
 const period=(scope:string)=>layout.find(a=>a.row.scope===scope)!
 assert.equal(period('qin').width,14*scale)
 assert.equal(period('tang').width,289*scale)
 assert.equal(period('han').width,421*scale)
 assert.equal(period('sanguo').rightOverlap,15*scale)
 assert.equal(period('yuan').leftOverlap,8*scale)
 assert.equal(period('jin').gap,161*scale)
 assert.equal(period('qing').left+period('qing').width,extent*scale)
 for(const width of [360,768,1440,2000]){
  const range=extent*scale-width*.46
  for(let t=firstTick;t<=lastTick;t++)assert.equal(scrollYear((t-firstTick)/extent*range,range),t)
 }
}
console.log('朝代色带比例、并立区间、缺档与七级缩放定位通过')

import {choosePolity} from '../src/centuries.ts'
for(const [y,key,expected] of [[1120,'辽','耶律延禧'],[1120,'金','完颜阿骨打'],[1120,'北宋','赵佶'],[1120,'西夏','李乾顺'],[312,'西晋',undefined],[-205,'楚汉争霸','项羽']] as const){
 const rows=atYear(bands,y),present=atYear(globalRuns,y)
 const chosen=choosePolity(rows,present,rows.find(p=>p.title===key)!.id)
 assert.equal(present.find(r=>r.polityId===chosen.id)?.name,expected)
}
console.log('同年切换、时期导航与单政权缺档隔离通过')
import {findPolities,queryYear} from '../src/politySearch.ts'
const lookup=(q:string)=>findPolities(bands,globalRuns,q)
assert.equal(queryYear('公元前205年'),-205)
for(const [scope,count] of [['xia',17],['shang',30]] as const){
 const order=bands.find(p=>p.id==='dynasty:'+scope)!.raw.lineage as string[]
 assert.equal(new Set(order).size,count)
 assert(order.every(id=>[...view.roster,...view.people].some((r:Entity)=>r.id===id)))
}
for(const state of ['战国秦','战国齐','战国楚','燕国','赵国','魏国','韩国','东周','卫国'])
 assert(lookup('前260年').some(p=>p.row.title===state),state)
assert.equal(lookup('前230年').flatMap(p=>p.matching).filter(r=>r.name==='嬴政').length,1)
assert.equal(lookup('周武王')[0].row.title,'西周')
assert.equal(lookup('0').length,0)
assert.equal(lookup('南北朝').length,9)
assert.equal(lookup('南朝').length,4)
assert.equal(lookup('北朝').length,5)
assert.equal(lookup('辽朝')[0].row.title,'辽')
assert.equal(lookup('1120年').length,4)
assert.equal(lookup('1120').find(r=>r.row.title==='金')?.matching[0].name,'完颜阿骨打')
assert.equal(lookup('李世民')[0].row.title,'唐')
assert.deepEqual(lookup('700').find(r=>r.row.scope==='tang')?.matching.map(r=>r.name),['武曌'])
console.log('朝代索引、纪年解析及复位分段检索通过')
for(const r of globalRuns){
 assert(r.raw.majorEvents==null||Array.isArray(r.raw.majorEvents)&&r.raw.majorEvents.every(x=>typeof x==='string'),r.name)
 if(r.deathYear)assert(r.deathYear>=r.endYear,r.name)
}
const lifeOf=(name:string)=>globalRuns.find(r=>r.name===name)!
assert.equal((lifeOf('朱元璋').raw.majorEvents as string[])[0],'废除丞相')
assert.equal((lifeOf('朱元璋').raw.eventDetails as unknown[]).length,7)
for(const [name,y] of [['朱元璋',1398],['朱允炆',undefined],['弘历',1799],['妥懽帖睦尔',1370],['刘协',234],['孙皓',284],['赵构',1187],['李煜',978],['溥仪',1967]] as const)assert.equal(lifeOf(name).deathYear,y,name)
console.log('重大事件格式与生卒依据通过，已知卒年记录',view.roster.filter((r:{deathYear?:number})=>r.deathYear).length)

import {pixels} from '../src/pixels.ts'
const portraits=new Map<string,string>()
const identities=new Map<string,string>()
for(const row of JSON.parse(readFileSync('public/scroll.json','utf8')).roster as Emperor[]){
 const grid=pixels(row)
 assert.equal(grid.length,40*44)
 const key=grid.join(',')
 assert.equal(portraits.get(key)??row.name,row.name)
 assert.equal(identities.get(row.name)??key,key)
 portraits.set(key,row.name)
 identities.set(row.name,key)
}
console.log(identities.size,'distinct pixel portraits')

import {worldAt,depth} from '../src/world.ts'
const archive=JSON.parse(readFileSync('public/scroll.json','utf8'))
const living=(year:number)=>worldAt(archive.roster,archive.people,year)
const snapshot=living(755)
for(const n of ['李隆基','李白','杜甫','王维','郭子仪','李光弼','杨国忠','杨玉环','安禄山']){
 assert.equal(snapshot.filter(x=>x.p.name===n).length,1,n)
}
assert.deepEqual(snapshot.filter(x=>x.category==='在位帝王').map(x=>x.p.name),['李隆基'])
for(const y of [751,752,756,757])assert.equal(living(y).some(x=>x.p.name==='杨国忠'),y>=752&&y<=756)
assert.equal(living(630).filter(x=>x.p.name==='李世民').length,1)
assert.equal(living(-205).filter(x=>x.p.name==='刘邦').length,1)
assert.equal(depth(snapshot.find(x=>x.p.name==='李隆基')!.p),'完整档案')
console.log('此时天下 · 年代边界、去重、在位身份与档案分级通过')
import {boundaryAt} from '../src/boundary.ts'
assert.equal(boundaryAt(640)?.[2],'tang-640')
assert.equal(boundaryAt(669)?.[2],'tang-669')
assert.equal(boundaryAt(755)?.[2],'tang')
assert.equal(boundaryAt(1407)?.[2],'ming-1407')
assert.equal(boundaryAt(300),undefined)
const shapes=JSON.parse(readFileSync('public/outlines.json','utf8'))
for(const region of shapes){
 assert(region.source&&region.rings.length)
 for(const ring of region.rings)assert(ring.every(([x,y]:number[])=>Number.isFinite(x)&&Number.isFinite(y)))
}
console.log('疆域示意图与时段匹配通过',shapes.length)
for(const p of archive.people)assert(p.raw.bio?.trim(),p.name+' 缺少小传')
console.log('人物志小传覆盖',archive.people.length)
import {tangDesign} from '../src/tangDesign.ts'
assert.deepEqual(Object.keys(tangDesign).sort(),archive.emperors.map((p:Emperor)=>p.name).sort())
assert.equal(new Set(Object.values(tangDesign).map(c=>JSON.stringify(c))).size,22)
for(const r of archive.emperors){
 for(const age of [14,34,60]){
  const grid=pixels(r,age)
  for(const index of [1722,1732,1750,459])assert.match(grid[index],/^[a-f0-9]{6}$/)
 }
}
console.log('唐朝 22 人独立服饰与三个年龄段用色通过')

import {lifeNodes} from '../src/lifePath.ts'
import {gaitFor,eventMood} from '../src/motion.ts'
for(const r of archive.roster as Emperor[]){
 assert(r.raw.intro&&!r.raw.chronology&&!String(r.raw.intro).includes('仅收录在位年表'),r.name)
 const spans=globalRuns.filter(x=>x.id===r.id)
 const nodes=lifeNodes(r,spans,archive.biographies)
 if(r.raw.attested){
  assert(nodes.length&&nodes.every(n=>n.phase==='见载'&&!n.events.some(e=>e==='即位'||e==='在位结束')),r.name)
 }else assert(nodes.some(n=>n.phase==='在位'),r.name)
 assert(nodes.every((n,i)=>n.year!==0&&(!i||n.year>nodes[i-1].year)))
}
assert.equal(lifeOf('陈顼').year,568)
assert.equal(lifeOf('耶律隆绪').raw.alternateBirth,972)
assert.equal(lifeOf('完颜珣').raw.alternateDeath,1224)
assert.equal(lifeOf('刘恭').birthYear,undefined)
assert(living(755).some(x=>x.p.name==='陆羽'&&x.category==='医家与格物学者'))
assert(living(1070).some(x=>x.p.name==='沈括'))
assert(living(1578).some(x=>x.p.name==='李时珍'))
assert(!living(1450).some(x=>x.p.name.includes('、')))
assert(gaitFor('李隆基',70).pace<gaitFor('李隆基',30).pace)
assert.equal(eventMood(['庆历新政']),'reform')
assert.equal(eventMood(['赤壁之战']),'smoke')
assert.equal(eventMood(['宣统退位']),'sunset')
console.log('帝王小传、独立生平、纪年异说、作者年表及场景联动通过')
import {reignLanes} from '../src/parallel.ts'
const tracks=(year:number,polity:string)=>reignLanes(globalRuns,polity,tickOf(year),10)
const handover=tracks(756,'dynasty:tang').filter(b=>b.r.year<=756&&b.r.endYear>=756)
assert.deepEqual(handover.map(b=>b.r.name),['李隆基','李亨'])
assert.notEqual(handover[0].lane,handover[1].lane)
assert(tracks(705,'dynasty:tang').some(b=>b.r.name==='李显'&&b.r.restored))
const crossing=tracks(1,'polity:xihan')
assert(crossing.some(b=>b.r.year<=1&&b.r.endYear>=1))
for(const b of crossing)assert(b.x>=0&&b.width>0&&b.x+b.width<=100.001)
console.log('并览交替年分行、复位与跨纪元范围通过')
import {family,chain} from '../src/lineage.ts'
for(const scope of ['xia','shang','zhou']){
 const graph=family(scope)
 for(const p of archive.roster.filter((r:Emperor)=>r.scope===scope&&['夏','商','西周','东周'].includes(r.polityName!))){
  assert(graph.has(p.name),p.name)
  assert.deepEqual(p.raw.eraName,[])
 }
}
assert.equal(lookup('前476年').find(p=>p.row.title==='东周')!.matching[0].name,'姬匄')
assert.equal(lookup('前475年').find(p=>p.row.title==='东周')!.matching[0].name,'姬仁')
{
 const states=globalRuns.filter(r=>r.raw.state)
 for(let year=-403;year<=-230;year++){
  const current=atYear(states,year)
  for(const state of '秦楚燕赵魏韩'){
   if(state==='燕'&&year===-313)continue
   assert(current.some(r=>r.raw.state===state),state+year)
  }
  assert(current.some(r=>r.raw.state==='齐'),'齐'+year)
 }
 const lives=new Set<string>()
 for(const r of states){
  assert(typeof r.raw.life==='string'&&r.raw.life.length>10,r.id)
  assert(!lives.has(r.raw.life),r.id)
  lives.add(r.raw.life)
  assert(r.biographyIds.every(id=>view.biographies.some((b:Entity&{personId:string})=>b.id===id&&b.personId===r.id)),r.id)
  assert(r.eventIds.every(id=>view.events.some((e:Entity)=>e.id===id)),r.id)
 }
 const first=globalRuns.filter(r=>r.name==='嬴政')
 assert.deepEqual(first.map(r=>[r.year,r.endYear]),[[-246,-222],[-221,-210]])
 assert(first.every(r=>r.birthYear===-259&&r.deathYear===-210&&r.biographyIds.length))
 assert.equal(chain(family('齐'),'姜贷','田和').length,0)
 assert.equal(chain(family('赵'),'赵雍','赵丹').length,3)
 assert.equal(chain(family('秦'),'嬴稷','嬴政').length,4)
 assert.equal(chain(family('晋'),'重耳','姬夷吾')[1].role,'兄弟')
 console.log('列国年表、两支齐国、诸侯世系、事件与嬴政档案通过')
}
for(const scope of ['tang','ming','qing']){
 const graph=family(scope)
 for(const p of archive.roster.filter((r:Emperor)=>r.scope===scope)){
  assert(graph.has(p.name),p.name)
  for(const name of graph.keys())assert(chain(graph,p.name,name).length)
 }
}
assert.deepEqual(chain(family('ming'),'朱元璋','朱允炆').map(v=>v.name),['朱元璋','朱标','朱允炆'])
assert.deepEqual(chain(family('qing'),'溥仪','载湉').map(v=>v.role),['','父亲','兄弟'])
assert.equal(family('tang').get('李旦')?.find(p=>p.name==='武曌')?.role,'母亲')
assert.deepEqual(atYear(globalRuns,1450).filter(r=>r.scope==='ming').map(r=>r.name),['朱祁钰'])
assert(globalRuns.some(r=>r.name==='朱祁镇'&&r.restored&&r.year===1457))
console.log('唐明清亲属路径、明英宗复位分段通过')
import {melody,soundscape,colors} from '../src/score.ts'
assert.equal(soundscape('tang','smoke'),'battle')
assert.equal(soundscape('tang','rain'),'rain')
assert.equal(soundscape('tang','market'),'market')
assert.equal(soundscape('song',''),'river')
for(const color of Object.keys(colors) as (keyof typeof colors)[]){
 for(let beat=0;beat<64;beat++){
  const {period,frequency}=melody('tang',color,beat)
  assert(period>0&&frequency>=0&&frequency<1800)
 }
}
console.log('环境音场景优先级及乐句范围通过')
import {requestBody} from './mimo.ts'
import {track,validVoice} from '../src/voices.ts'
const body=requestBody('唐玄宗即位。','soda')
assert.equal(body.model,'mimo-v2.5-tts')
assert.equal(body.audio.voice,'苏打')
assert.equal(body.messages[1].content,'唐玄宗即位。')
assert.equal(body.messages[1].role,'assistant')
assert(!validVoice('__proto__'))
assert.notEqual(track('soda','abc'),track('birch','abc'))
import {films as narratedFilms} from '../src/films.ts'
const voiceCatalog=JSON.parse(readFileSync('src/voiceLines.json','utf8'))
for(const id of [
 ...archive.roster.map((r:Emperor)=>r.id),
 ...view.events.filter((r:Entity)=>r.year!=null).map((r:Entity)=>r.id),
 ...narratedFilms.flatMap(f=>f.chapters.map(([year])=>f.title+year))
]){
 const clip=voiceCatalog[id]
 assert(clip?.text&&/^[a-f0-9]{16}$/.test(clip.file),id)
 assert(clip.text.length>0,id)
}
console.log('帝王、事件及剧场讲解清单与 MiMo 请求格式通过')
import {statSync as voiceStat} from 'node:fs'
for(const line of Object.values(voiceCatalog) as {file:string,speaker?:string}[]){
 assert(voiceStat('public/'+(line.speaker==='huihui'?'huihui/'+line.file+'.mp3':track('soda',line.file))).size>512,line.file)
}
console.log('苏打与慧慧音频文件覆盖全部讲解条目')
import {dynastyProgress} from '../src/centuries.ts'
const tangRange={year:618,endYear:907}
assert.equal(dynastyProgress(618,tangRange),0)
assert.equal(dynastyProgress(907,tangRange),1)
assert.equal(dynastyProgress(755,tangRange),137/289)
assert.equal(dynastyProgress(0,{year:-2,endYear:1}),.5)
assert.equal(dynastyProgress(-245,{year:-246,endYear:-207}),0)
assert.equal(dynastyProgress(706.5,{year:706,endYear:706}),.5)
console.log('朝代进度映射、跨纪元及单年政权边界通过')

{
 const base='https://example.test/history/?from=share#scroll'
 const record={id:'event:tang-event-anshi',year:755,scope:'tang',dynastyId:'dynasty:tang'} as Entity
 const link=new URL(timelineURL(base,712,false,undefined,record))
 assert.equal(link.searchParams.get('record'),record.id)
 assert.equal(link.searchParams.get('year'),'755')
 assert.equal(link.searchParams.get('view'),'tang')
 assert.equal(link.searchParams.get('from'),'share')
 assert.equal(link.hash,'#scroll')
 const back=new URL(timelineURL(link.href,-221,true,'dynasty:qin'))
 assert.equal(back.searchParams.get('year'),'-221')
 assert.equal(back.searchParams.get('polity'),'dynasty:qin')
 assert.equal(back.searchParams.has('record'),false)
 const reign={...record,year:712,endYear:756}
 assert.equal(new URL(timelineURL(base,744,false,undefined,reign)).searchParams.get('year'),'744')
 console.log('分享定位、跨年份搜索、在位年份及关闭档案后地址恢复通过')
}

{
 const events=[...view.events,...datedEvents]
 assert.equal(new Set(events.map(e=>e.id)).size,events.length)
 assert(topics.length>=32)
 assert(topics.filter(t=>t.notes).length>=16)
 const chaptersById=new Map<string,Entity>()
 assert.equal(linkedTopic('#quiz-v2-2026-12-18'),undefined)
 assert.equal(new Set(topics.map(t=>t.title)).size,topics.length)
 for(const topic of topics){
  const rows=chapters(topic,events,view.biographies)
  for(const row of rows)chaptersById.set(row.id,row)
  if(topic.notes){
   assert(new Set(rows.map(r=>r.scope)).size>=2,topic.title)
   assert.equal(topic.notes.length,rows.length)
   assert(topic.notes.every(n=>n.title&&n.text.length>=25))
  }
  rows.forEach((_,step)=>{
   const url=new URL(topicURL('https://example.org/app/?year=618&card=1#quiz',topic,step))
   assert.equal(url.search,'')
   assert.equal(url.pathname,'/app/')
   assert.deepEqual(linkedTopic(url.hash),{topic,step})
  })
  assert(rows.length>=4&&rows.length===topic.keys.length,topic.title)
  assert.equal(new Set(topic.keys).size,rows.length,topic.title)
  assert(rows.every((r,i)=>r.year&&(!i||rows[i-1].year!<=r.year)),topic.title)
  assert(readFileSync('public/'+topic.art+'.png').length>0,topic.art)
 }
 const reviewed=(id:string)=>{
  const row=chaptersById.get(id)
  assert(row?.description,id)
  return row
 }
 assert.equal(reviewed('event:xin-event-liuguan').year,10)
 assert.match(reviewed('event:xihan-event-huhanye').description!,/前51.*前60/)
 assert.match(reviewed('event:song-event-shaoxing-heyi').description!,/银二十五万两、绢二十五万匹/)
 assert.match(reviewed('event:qing-ev-1636').description!,/1635.*满洲.*次年/)
 assert.match(reviewed('event:ming-event-zhenghe-xixia').description!,/第七次.*明宣宗/)
 assert.match(reviewed('bio:jin-emp-simayi:3').description!,/东海王.*次年.*海西公/)
 assert.match(String(reviewed('event:yuan-ev-1276').raw.impact),/1279年.*覆亡/)
 for(const [id,name] of [['event:qing-ev-1636','林丹汗'],['event:yuan-ev-1276','贾似道'],['event:xin-event-qibing','樊崇']]){
  assert(!(reviewed(id).raw.participants as string[]).includes(name),id)
 }
 console.log('历史专题 '+topics.length+' 篇，'+topics.flatMap(t=>t.keys).length+' 章，'+chaptersById.size+' 份关联档案校验通过')
 const day=dayKey(new Date(2026,11,18))
 const pick=dailyPick(view.roster,events,day)
 assert.equal(pick.event.rawDate,'1911-12-18')
 assert(pick.today)
 assert.notEqual(pick.ruler,dailyPick(view.roster,events,day+1).ruler)
 assert.equal(dailyPick(view.roster,events,day+1).today,false)
 assert.equal(dailyPick(view.roster,events,day+1).event.rawDate,'1911-12-21')
 assert.equal(dailyPick(view.roster,events,day+13).event.rawDate,'1911-01-30')
 const calendar=calendarEvents(view.roster)
 const expanded=[...events,...calendar]
 assert.equal(new Set(expanded.map(e=>e.id)).size,expanded.length)
 for(const e of calendar){
  assert(e.title&&e.description&&Array.isArray(e.raw.references)&&e.raw.references[0]?.url,e.id)
  const [y,m,d]=e.rawDate!.split('-').map(Number)
  assert.equal(y,e.year)
  assert(m>=1&&m<=12&&d>=1&&d<=[31,y%4===0?29:28,31,30,31,30,31,31,30,31,30,31][m-1],e.id)
 }
 const dates=new Set(dailyPick(view.roster,expanded,day).dated.map(e=>e.rawDate!.slice(5)))
 assert.equal(dates.size,366)
 for(let i=0;i<366;i++){
  const key=dayKey(new Date(2024,0,1))+i
  const result=dailyPick(view.roster,expanded,key)
  const date=new Date(key*86400000).toISOString().slice(5,10)
  assert(result.today,date)
  assert.equal(result.event.rawDate!.slice(5),date)
 }
 console.log('纪念日覆盖',dates.size,'天')
 const share=timelineURL('https://example.org/',755,false,undefined,pick.event,true)
 assert.equal(new URL(share).searchParams.get('card'),'1')
 assert.equal(new URL(timelineURL(share,755,false)).searchParams.has('card'),false)
 console.log('每日选读、跨年纪念日、专题档案与卡片独立链接通过')
}
import {questionBank,questions,quizDay,quizDate} from '../src/quiz.ts'
{
 const bank=questionBank(view.roster,view.events)
 assert(bank.length>=30)
 for(const q of bank){
  assert(!q.event.approx&&q.event.description)
  assert(q.ruler.year<=q.year&&q.ruler.endYear>=q.year)
  assert.equal(q.ruler.scope,q.event.scope)
 }
 assert(!bank.some(q=>q.year===1449||q.year===626))
 for(let day=20454;day<20819;day++){
  const set=questions(bank,day)
  assert.equal(quizDay('#quiz-'+quizDate(day),0),day)
  assert.deepEqual(set,questions(bank,day))
  assert.equal(new Set(set.map(q=>q.event.id)).size,5)
  assert.equal(new Set(set.map(q=>q.event.scope)).size,3)
  for(const q of set){
   assert.equal(q.choices.length,4)
   assert.equal(new Set(q.choices).size,4)
   assert(q.choices.includes(q.answer))
  }
 }
 assert.equal(quizDay('#quiz-2026-02-31',123),123)
 console.log('历史挑战全年题组、选项唯一性、分享复现及无效日期回退通过')
}
import {dailyQuestions,practiceRows,type Pack} from '../src/question.ts'
{
 const pack:Pack=JSON.parse(readFileSync('public/quiz-v2.json','utf8'))
 const {bank,schedule}=pack
 assert.equal(bank.filter(q=>q.kind==="史料辨析").length,24)
 const records:Entity[]=[...view.roster,...view.events,...view.biographies]
 const sources=new Map(records.map(row=>[row.id,row]))
 for(const [id,year] of Object.entries({
  'bio:song-emp-gaozong:4':1129,'bio:song-emp-xiaozong:2':1162,
  'bio:ming-emperor-chengzu:8':1410,'bio:ming-emperor-chengzu:9':1411,
  'event:ming-event-nuergan':1409,'person:qing-emp-shizu':1643
 }))assert.equal(sources.get(id)?.year,year,id)
 assert(!(sources.get('event:ming-event-lanyu-an')!.raw.participants as string[]).includes('朱标'))
 const gaps=['张重华','慕容宝','萧绎','也孙铁木儿','图帖睦尔']
 const uncertain=['event:qing-ev-1729','bio:qing-emp-shizong:5','event:tang-event-huangchao-changan','bio:tang-emp-xuizong:5','bio:song-emp-huizong:6']
 assert(bank.length>=2000)
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length)
 assert.equal(new Set(bank.map(q=>q.prompt)).size,bank.length)
 assert(new Set(bank.map(q=>q.kind)).size>=10)
 for(const q of bank){
  const record=sources.get(q.source)
  assert(![q.source,...q.related??[]].some(id=>uncertain.includes(id)),q.id)
  if(q.kind==='继位顺序')assert(!gaps.includes((record as Emperor).name),q.id)
  if(q.kind==='时间排序')assert.equal(new Set(q.related!.map(id=>sources.get(id)!.year)).size,4,q.id)
  assert(record&&(!record.approx||q.kind==="史料辨析")&&record.origin,q.id)
  assert(q.year!==0&&q.year>=-2080&&q.year<=1912)
  assert(q.related?.every(id=>sources.has(id))??true,q.id)
  assert.equal(q.choices.length,4)
  assert.equal(new Set(q.choices).size,4)
  assert(q.choices.includes(q.answer)&&q.explanation.length>=5)
  assert(!/undefined|null/.test(JSON.stringify(q)))
  if(q.kind==='事件年份'||q.kind==='生平纪年')assert.equal(q.answer,dateText(record.year)+' 年')
  if(q.kind==='朝代归属')assert.equal(q.answer,(record as Emperor).polityName)
  assert(!q.prompt.includes(q.answer),q.id)
  if(q.kind==='人物关系'||q.kind==='事件人物'){
   const candidates=q.kind==='人物关系'?(record.raw.people as {name:string}[]).map(p=>p.name):record.raw.participants as string[]
   assert.deepEqual(q.choices.filter(n=>candidates.includes(n)),[q.answer])
  }
  if(q.kind==='同时代人物'){
   const living=(view.roster as Emperor[]).filter(r=>q.choices.includes(r.name)&&r.birthYear!<=q.year&&r.deathYear!>=q.year)
   assert.deepEqual(living.map(r=>r.name),[q.answer])
  }
  if(q.kind==='在位君主'){
   const active=globalRuns.filter(r=>r.scope===q.scope&&r.year<=q.year&&q.year<=r.endYear)
   assert.equal(active.length,1)
   assert(q.answer.endsWith(' · '+active[0].name))
  }
  if(q.kind==='继位顺序'){
   const line=globalRuns.filter(r=>r.polityId===(record as Emperor).polityId)
   const next=line[line.findIndex(r=>r.id===record.id)+1]
   assert.equal(next.name,q.answer)
   assert.equal(next.id,q.related![0])
  }
  if(q.kind==='时间排序'){
   const earlier=q.related!.map(id=>sources.get(id)!).filter(r=>r.year!<q.year)
   assert.deepEqual(earlier.map(r=>r.title),[q.answer])
  }
  if(q.kind==='在位比较'){
   function length(id:string){return globalRuns.filter(r=>r.id===id).reduce((n,r)=>n+ordinal(r.endYear)-ordinal(r.year),0)}
   const longer=q.related!.filter(id=>length(id)>length(q.source))
   assert.equal(longer.length,1)
   assert(q.answer.endsWith(' · '+(sources.get(longer[0]) as Emperor).name))
  }
  if(q.kind==='年号辨识'){
   const era=q.id.slice('era:'.length)
   const rulers=(view.roster as Emperor[]).filter(r=>(r.raw.eraName as string[]).includes(era))
   assert.deepEqual(rulers.map(r=>r.name),[q.answer])
   assert(q.year>=-141)
  }
 }
 const last=new Map<string,number>(),seen=new Map<string,number>()
 for(let day=0;day<schedule.length+90;day++){
  const rows=dailyQuestions(pack,day)
  assert.deepEqual(rows.map(q=>q.level),[1,2,3,4,5])
  assert.equal(new Set(rows.map(q=>q.kind)).size,5)
  assert.equal(new Set(rows.map(q=>q.source)).size,5)
  assert(new Set(rows.map(q=>q.scope)).size>=3)
  for(const q of rows){
   assert(day-(last.get(q.group)??-Infinity)>=90,q.group)
   if(day<schedule.length)assert(day-(seen.get(q.id)??-Infinity)>=365,q.id)
   last.set(q.group,day);seen.set(q.id,day)
  }
 }
 assert.equal(seen.size,bank.length)
 const yearSet=Array.from({length:365},(_,i)=>dailyQuestions(pack,dayKey(new Date(2026,11,18))+i)).flat()
 assert.equal(new Set(yearSet.map(q=>q.id)).size,1825)
 const practice=practiceRows(bank,10)
 assert.equal(new Set(practice.map(q=>q.group)).size,10)
 console.log('新版题库 '+bank.length+' 道，'+last.size+' 组考点，'+schedule.length+' 天排期与跨周期 90 天去重通过')
}
import {dateText} from '../src/centuries.ts'

for(let year=-770;year<=-222;year++){
 const map=stateMap(year)!
 assert.equal(map.year,year)
 const shown=new Set([...map.regions.map(([name])=>name),...map.sites.map(s=>s.name)])
 for(const [state,last] of Object.entries({吴:-473,宋:-286,郑:-375,韩:-230,魏:-225,楚:-223,赵:-222,燕:-222})){
  if(year>last)assert(!shown.has(state),state+year)
 }
 assert(shown.has('秦')&&shown.has('齐'))
 assert(map.changes.every(c=>c.year<year))
}
assert.equal(stateMap(-230)?.regions.some(([s])=>s==='韩'),true)
assert.equal(stateMap(-229)?.changes.find(c=>c.place==='新郑')?.owner,'秦')
console.log('春秋战国 549 个年份的疆域、易手城邑与末年检查通过')

{
 const roster=(archive.roster as Emperor[]).filter(r=>r.raw.state)
 const slots=new Map<number,string>()
 for(const r of roster){
  const slot=inkIndex[r.name]
  assert(Number.isInteger(slot)&&slot>=0&&slot<468,r.name)
  assert.equal(slots.get(slot)??r.name,r.name)
  slots.set(slot,r.name)
  if(!r.raw.attested&&!r.raw.people)assert(kinEvidence(r.name),r.name)
  if(r.raw.attested){
   assert.equal(r.year,r.endYear)
   assert(r.eventIds.length)
   assert(stateMap(r.year!)?.sites.some(s=>s.name===r.raw.state))
  }
 }
 for(let i=1;i<=13;i++)assert.equal(readFileSync('public/ink/'+i+'.webp').toString('ascii',8,12),'WEBP')
 assert.equal(chain(family('滕'),'姬宏','姬虞毋').length,5)
 assert.equal(chain(family('薛'),'任比','任定')[1].role,'父亲')
 assert.equal(chain(family('卫'),'般师','姬恶')[1].role,'祖父')
 assert.equal(chain(family('中山'),'中山桓公','中山王厝').length,3)
 assert.equal(chain(family('燕'),'燕桓公','燕宣公').length,0)
 for(const [place,y,owner] of [['临淄',-280,'燕'],['临淄',-278,'齐'],['邯郸',-352,'魏'],['邯郸',-350,'赵']] as const){
  assert.equal(stateMap(y)?.changes.find(t=>t.place===place)?.owner,owner)
 }
 console.log(slots.size,'幅列国画像、失考说明、见载年与收复纪年检查通过')
}
