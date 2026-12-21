import {costume} from './stateDesign.ts'
import {tangDesign} from './tangDesign.ts'
import type {Emperor} from './history.ts'

const silk=[
 ['561b25','ab3025','ed6433'],['713418','d67a16','ffcb46'],
 ['102232','233f50','436671'],['213434','22635e','49a387'],
 ['411d36','823454','c76364'],['25203b','504877','8583aa'],
 ['50322a','9b6042','dba86a'],['311e22','422e35','72504b']
]
const robes:Record<string,number>={禹:3,启:1,少康:2,桀:4,成汤:6,盘庚:3,武丁:0,帝辛:7,姬发:0,姬诵:3,姬宜臼:2,姜小白:1,重耳:6,赵雍:2,萧道成:5,嬴政:7,刘邦:0,刘彻:2,李世民:1,武曌:0,李隆基:1,赵匡胤:1,朱元璋:0,朱棣:1,弘历:1,溥仪:1,忽必烈:6}
export function pixels({name,scope,birthYear,endYear,raw}:Pick<Emperor,'scope'|'name'|'birthYear'|'endYear'>&Partial<Pick<Emperor,'raw'>>,age?:number,role?:string){
 const seed=Array.from(name).reduce((v,c)=>Math.imul(v^c.codePointAt(0)!,16777619)>>>0,2166136261)
 const pick=(bit:number,n:number)=>(seed>>>bit)%n
 const courtLady=role!==undefined&&/皇后|贵妃|选侍|太后|客氏|贾南风|李清照/.test(role+name)
 const queen=name==='武曌'||courtLady, child=age!==undefined?age<18:!!(birthYear&&endYear&&endYear-birthYear<18)||'溥仪 刘婴 刘隆 赵昺 郭宗训'.split(' ').includes(name)
 const court=costume(String(raw?.state),name)
 const [dark,cloth,shine]=court?[court.ink,court.silk,court.light]:silk[(scope==='tang'?tangDesign[name]?.[0]:undefined)??robes[name]??pick(2,8)]
 const ink='211820',hair='36252a',slate='50404a',gold='e69a35',lit='ffdf81',bronze='99512a'
 const jade=['53ccaf','ef4533','60adce','faf0bb'][pick(6,4)]
 const skin=['ffca8e','efad73','ffbc83'][pick(8,3)],shade='cc774c'
 const a=Array<string>(40*44).fill('')
 function box(x:number,y:number,w:number,h:number,c:string){
  for(let j=y;j<y+h;j++)a.fill(c,j*40+x,j*40+x+w)
 }
 function band(y:number,w:number,h:number,c:string){box(20-w,y,w*2,h,c)}
 function pair(x:number,y:number,w:number,h:number,c:string){box(x,y,w,h,c);box(40-x-w,y,w,h,c)}
 // Rounded shoulders and folded silk
 for(let i=0;i<14;i++){
  const w=Math.min(20,8+Math.floor(i*1.6))
  band(30+i,w,1,ink);band(30+i,w-1,1,dark)
  box(21-w,30+i,w+3,1,cloth);box(21-w,30+i,3,1,shine)
 }
 for(let i=0;i<12;i++){
  const x=9+i
  pair(x,31+i,3,1,ink);pair(x+1,31+i,1,1,i<5?'ffe2ae':gold)
 }
 for(let i=0;i<3;i++){
  const x=4+pick(12,3)+i
  pair(x,39-i,2,2,gold);pair(x,40+i,2,1,lit)
 }
 pair(7,39,2,2,jade)
 // Hair, ears and jaw
 const w=child?8:8+pick(14,3)
 band(12,w+2,15,ink);band(26,w+1,3,hair)
 pair(9-(w-8),21,3,5,shade)
 for(let y=14;y<=31;y++){
  const r=w-Math.max(0,y-26)
  band(y,r,1,shade);box(20-r,y,2*r-2,1,skin)
 }
 box(13,17,3,1,'ffdc9e');box(19,23,2,2,shade);box(20,22,1,2,'ffe1a3')
 const eye=child?22:21, gap=13+pick(17,2)
 pair(gap-1,eye-3,5,1,hair);pair(gap+pick(19,2),eye-2,3,1,hair)
 pair(gap,eye,3,child?3:2,ink);pair(gap,eye,1,1,'fff4d6')
 pair(13,24,2,1,queen?'f57a60':shade)
 band(27,2,1,queen?'b02c32':'92412e')
 const beard=child||queen?0:name==='嬴政'?4:1+pick(22,4)
 if(beard){
  const b=(age===undefined?pick(25,6)===0:age>=55)?'b6a899':hair
  pair(16,26,4,1,b);pair(15,27,3,1,b);pair(14,28,2,beard,b)
  for(let i=0;i<beard*2;i++)band(29+i,beard+1-Math.floor(i/2),1,b)
  box(18,29,1,beard,slate)
 }
 const early=['xia','shang','zhou','qin','chu','hanwang','gengshi','donghan','xihan','xin','sanguo','jin','liusong','nanqi','liang','chen'].includes(scope)
 const fur=['yuan','liao','jurchen','xixia'].includes(scope)
 const height=pick(10,3)
 band(6+height,8,7,ink);band(8,10,6,ink);box(12,8,4,4,slate)
 if(role!==undefined){
  // Portrait accessories are illustrative, never used as evidence of rank.
  if(queen){
   band(5,7,8,hair);band(2,4,5,ink);band(5,6,1,gold)
   pair(9,6,4,4,jade);pair(10,7,2,2,lit);pair(7,12,1,13,gold);pair(6,24,3,3,lit)
  }else if(name==='玄奘'||name==='慧能'){
   band(6,8,9,shade);band(5,6,9,skin);band(8,9,6,skin)
   return a
  }else if(/将|节度|都督|军事|郭子仪|李光弼/.test(role+name)){
   band(4,5,3,slate);band(6,8,5,slate);band(3,1,9,bronze)
   pair(7,11,3,9,slate);pair(8,13,1,6,bronze)
  }else{
   const scholar=/诗人|文士|文学/.test(role)
   band(4,6,6,scholar?dark:ink);band(3,4,2,scholar?cloth:hair)
   if(scholar){pair(10,10,2,8,dark);band(12,10,2,cloth)}
   else{pair(5,10,6,2,ink);band(12,10,2,slate)}
   return a
  }
 }else if(queen){
  for(let i=0;i<4;i++){
   pair(4+i*4,5-i,3,8+i,gold);pair(3+i*4,4-i,5,3,lit);pair(4+i*4,5-i,3,2,jade)
  }
  pair(5,12,1,11,gold);pair(4,21,3,3,lit);band(16,1,2,'ca3625')
 }else if(court){
  const h=court.hat
  for(let j=0;j<7;j++){
   const radius=[7,4+j,8,5+j,3+j,6,8-Math.floor(j/2)][h]
   band(j+2,radius,1,j===6?gold:ink)
   pair(20-radius,j+2,1,1,j%2?cloth:shine)
  }
  if(h===0||h===5){band(2,13,2,ink);band(2,12,1,gold)}
  if(h===1||h===4)for(let j=0;j<7;j++)pair(9+j,j+1,2,2,j%2?gold:cloth)
  if(h===3)band(8,11,3,shine)
  for(let i=0;i<7;i++)pair(6+i*2,37+i%3,1,2,pick(i+4,2)?jade:gold)
  box(8,7+height,24,1,gold);band(5,2,3,jade)
  if(court.crest===0)band(1,3,2,shine)
  if(court.crest===1)for(let j=0;j<4;j++)band(j,1+j,1,j%2?gold:cloth)
  if(court.crest===2)pair(14,1,2,5,bronze)
  if(court.crest===3)pair(11,3,4,2,jade)
  for(let i=0;i<court.pendants;i++)pair(9+2*i,9,1,2+i%2,i%2?shine:gold)
  for(let i=0;i<4;i++)pair(5+i,39+((i+court.trim)%3),1,2,i%2?jade:lit)
 }else if(scope==='xia'){
  band(3+height,4,5,ink);band(4+height,3,2,hair)
  box(10,6+height,20,1,'d2b681');box(27,5+height,3,3,jade)
  band(10,10,2,'966038');band(11,9,1,'efd59e')
 }else if(scope==='shang'){
  for(let i=0;i<5;i++)pair(10+i*2,3+i%2*3,2,7,'35645a')
  pair(10,2,2,2,lit);band(8,10,3,'ae6833')
  for(let i=0;i<4;i++)pair(10+i*2,8,1,2,jade)
 }else if(scope==='zhou'&&!name.startsWith('姬')&&name!=='嬴政'){
  band(3+height,6,6,ink);pair(14,4+height,2,5,slate)
  box(8,7,24,1,gold);pair(9,6,2,3,jade)
 }else if(early){
  if(["xia","shang","zhou"].includes(scope)&&name!=="嬴政")for(let i=0;i<5;i++)pair(9+i*2,3+height,1,1,pick(10+i,2)?jade:gold)
  band(4+height,14,3,ink);band(5+height,14,1,gold)
  for(let x=6;x<=9;x+=3)for(let y=7+height;y<20;y+=2)pair(x,y,1,2,y%4<2?lit:bronze)
 }else if(scope==='qing'||fur){
  band(3,1,4,gold);band(2,2,3,jade)
  for(let i=0;i<6;i++)band(5+i,3+2*i,1,fur?cloth:'b42d24')
  band(10,14,4,ink);band(10,13,2,fur?'e9c59d':hair)
  if(fur)pair(7,13,2,13,bronze)
 }else if(scope==='ming'){
  pair(10,3,3,7,ink);pair(11,4,1,4,gold);band(5,7,3,hair)
 }else{
  const song=scope==='song'
  const cut=scope==='tang'?tangDesign[name]:undefined
  pair(song?0:3,11,song?10:8,2,ink)
  if(!song)pair(3,13,3,3,ink)
  if(cut){
   const style=cut[5]
   if(style==='diamond'){
    band(3,6,5,ink);band(2,4,2,ink);band(4,1,5,bronze)
    pair(12,6,2,3,slate)
   }else if(style==='cloud'){
    pair(12,3,6,5,ink);pair(13,2,4,2,ink);pair(13,4,3,2,slate)
   }else if(style==='bars'){
    band(4,8,5,ink);band(5,7,1,slate);pair(10,8,2,4,bronze)
   }else{
    band(3,3,5,ink);band(2,1,2,gold);band(4,1,1,jade)
   }
  }
  band(5+height,6,2,hair);box(14,6+height,4,1,slate)
 }
 band(12,10,2,bronze);band(12,10,1,gold)
 band(10,3,4,gold);band(11,2,2,jade);box(18,10,2,1,lit)
 return a
}
