// Editorial colours and silhouettes, not reconstructions of court uniforms.
export const courts:Record<string,{key:string,ink:string,silk:string,light:string,hat:number,cuff:number}>={
 秦:{key:'sqin',ink:'201f26',silk:'3e3941',light:'a57a4a',hat:0,cuff:4},
 楚:{key:'schu',ink:'531b23',silk:'b23223',light:'ef8540',hat:1,cuff:8},
 齐:{key:'sqi',ink:'14364e',silk:'1f6a86',light:'78c8ce',hat:2,cuff:7},
 燕:{key:'syan',ink:'28324b',silk:'617894',light:'d4e8e5',hat:3,cuff:6},
 赵:{key:'szhao',ink:'47172b',silk:'88213d',light:'db6945',hat:4,cuff:3},
 魏:{key:'swei',ink:'623611',silk:'b97522',light:'ffce65',hat:5,cuff:7},
 韩:{key:'shan',ink:'123b39',silk:'246860',light:'77b49c',hat:6,cuff:5}
}
export function courtFor(id?:string){
 if(!id?.startsWith('polity:'))return
 return courts[id.slice(7).replace(/^战国|国$/g,'')]
}

// Shared palette for the archive and the walking sprite. Crown profiles and
// trims are artistic choices. The same person keeps them after restoration.
const palettes:Record<string,string>={
 晋:'612f26 983e33 e6ac60',鲁:'454831 717141 dabc76',卫:'773b26 ad5640 ecb477',
 宋:'582d4b 935476 deadba',吴:'164941 307364 90cdac',越:'253e58 40698a a1d7db',
 郑:'432a4b 74487d dcafbd',陈:'824b27 b8783d f0ca80',蔡:'324c4e 52787d 9bc9c1',
 曹:'72343d 9b4755 dea36f',曲沃:'4a2921 88442b cd9d4e',中山:'283f51 496775 bacec4',
 杞:'4c4221 82743c e9c77e',许:'433a4c 726184 bba0ce',邾:'582925 a54432 eea261',
 莒:'273845 43647a 9cd1d5',滕:'225451 38877c b7d99a',薛:'663226 95503c eac087'
}
const crests:Record<string,number>={姜小白:5,重耳:0,赵雍:4,勾践:1,夫差:2,熊侣:1,嬴政:0,姬职:3,魏斯:5,姬寤生:6}
export function costume(state:string,name:string){
 if(name==='姬称'&&state==='曲沃')state='晋'
 if(name==='嬴政')state='秦'
 if(!courts[state]&&!palettes[state])return
 let n=2166136261
 for(const c of state+name)n=Math.imul(n^c.codePointAt(0)!,16777619)>>>0
 const base=courts[state]
 const [ink,silk,light]=base?[base.ink,base.silk,base.light]:palettes[state].split(' ')
 function tint(hex:string,offset:number){
  return [0,2,4].map((i,j)=>Math.min(255,Math.max(0,parseInt(hex.slice(i,i+2),16)+((n>>>(offset+4*j))&15)*2-15)).toString(16).padStart(2,'0')).join('')
 }
 return {ink:tint(ink,3),silk:tint(silk,12),light:tint(light,0),
  hat:crests[name]??(base?.hat??n%7),cuff:Math.max(3,(base?.cuff??5)+(n%3)-1),
  crest:(n>>>9)%4,pendants:1+((n>>>14)%4),trim:(n>>>18)%3,tail:(n>>>22)%5}
}
