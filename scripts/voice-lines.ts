import {films} from '../src/films.ts'
import {rulerTitle} from '../src/centuries.ts'
import type {Emperor,Entity} from '../src/history.ts'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const data=JSON.parse(readFileSync('public/scroll.json','utf8'))
const lines:Record<string,{text:string,file:string,speaker?:string}>=JSON.parse(readFileSync('src/voiceLines.json','utf8'))
function add(id:string,text:string){
 text=text.replace(/\s+/g,'').replace(/·/g,'，').replace(/(\d+)—(\d+)年/g,'$1年至$2年')
 const file=createHash('sha256').update(text).digest('hex').slice(0,16)
 if(!lines[id]||lines[id].speaker==='huihui'||process.argv.includes('--refresh'))lines[id]={text,file,...(/^(夏商周|person:(xia-|shang-|zhou-|polity:[^a-z])|event:(xia-|shang-|zhou-|tang-event-xiaobolu$))/.test(id)?{speaker:'huihui'}:{})}
}
function summary(text:string){
 const sentences:string[]=text.match(/[^。！？]+[。！？]?/g)??[]
 let value=sentences.shift()??''
 if(value.length<32&&sentences.length&&value.length+sentences[0].length<=86)value+=sentences[0]
 return value.replace(/[。，；]+$/,'')+'。'
}
const date=(year:number)=>(year<0?'公元前':'公元')+Math.abs(year)+'年'
for(const f of films)for(const [y,title,body] of f.chapters)
 add(f.title+y,(y< -841?"约":"")+date(y)+'，'+title+'。'+body)
for(const r of data.roster as Emperor[]){
 const bio=summary(String(r.raw.intro))
 add(r.id,rulerTitle(r)+(rulerTitle(r).endsWith(r.name)?'':'，'+r.name)+'。'+bio)
}
for(const e of data.events as Entity[]){
 if(e.year==null)continue
 const body=e.sourceId==='tang-event-anshi-baofa'?'安禄山从范阳起兵，战火沿河北向中原蔓延。':summary(e.description??'').replace(new RegExp('^'+e.year+'年[，、]?'),'')
 add(e.id,(e.approx?"约":"")+date(e.year)+'，'+e.title+'。'+body)
}

writeFileSync('src/voiceLines.json',JSON.stringify(lines))
console.log(Object.keys(lines).length,'voice lines')


