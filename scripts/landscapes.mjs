// Original seeded relief paintings. Run with node scripts/landscapes.mjs.
import {deflateSync,crc32} from 'node:zlib'
import {writeFileSync,mkdirSync} from 'node:fs'
const W=1536,H=360
const styles={
 // sky, haze, stone, forest, ground, sun, relief height, spacing
 qin:['89745f','ffdb92','675446','302f2b','ab8551','ffd676',169,185],
 han:['9dbdc6','fff0c0','a18058','755337','dfb567','ffbe73',105,275],
 sanguo:['686779','ffcc99','705354','403744','6c7d87','f17d49',137,202],
 jin:['92b9aa','ffffe1','60857b','244c47','83a48d','ffdf9a',160,128],
 sui:['8cb8cf','ffedc9','9b9a74','4d6653','649497','ffdb83',81,260],
 wudai:['a9989f','fce1c3','866567','59433e','bd9575','f68749',137,148],
 song:['b1c5c3','fff9dd','728883','304c50','9fbdb6','e49169',138,145],
 yuan:['559ac0','f6f3d1','6e8294','53704b','adc467','ffeca3',86,320],
 ming:['89b1c6','ffe0ad','718479','405048','61989f','ffb25a',98,206],
 qing:['889aac','fff2e4','708499','3c5265','dce4e6','f4aa91',145,215]
}
const rgb=h=>h.match(/../g).map(s=>parseInt(s,16))
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)))
function word(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,bytes){
 const data=Buffer.concat([Buffer.from(name),bytes])
 return Buffer.concat([word(bytes.length),data,word(crc32(data))])
}
mkdirSync('public/ranges',{recursive:true})
for(const [kind,style] of Object.entries(styles)){
 const [sky,mist,rock,ink,land,sun]=style.slice(0,6).map(rgb)
 const [height,span]=style.slice(6)
 let seed=[...kind].reduce((a,b)=>a*31+b.charCodeAt(0),0)>>>0
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const snow=kind==='qing'||kind==='yuan'
 const water=['song','sui','sanguo','ming','jin'].includes(kind)
 const step=W*3+1,buf=Buffer.alloc(step*H)
 function paint(x,y,c,alpha=1){
  if(x<0||x>=W||y<0||y>=H)return
  const j=y*step+1+x*3
  for(let i=0;i<3;i++)buf[j+i]=Math.round(buf[j+i]*(1-alpha)+c[i]*alpha)
 }
 const sx=490+Math.floor(random()*550),sy=77+Math.floor(random()*42)
 for(let y=0;y<H;y++){
  const base=blend(sky,mist,y/175)
  for(let x=0;x<W;x++){
   const r=Math.hypot(x-sx,y-sy)
   paint(x,y,blend(base,sun,r<22?.95:.46*Math.exp(-r/72)))
  }
 }
 for(let i=0;i<105;i++){
  const cx=random()*W,cy=random()*164,wide=10+random()*130
  for(let j=0;j<18;j++){
   const start=Math.round(cx+random()*wide),y=Math.round(cy+random()*9)
   for(let x=start;x<start+wide*.5;x++)paint(x,y,mist,.13)
  }
 }
 for(let layer=0;layer<4;layer++){
  const knots=Array.from({length:1600},random)
  const noise=t=>{
   const i=Math.floor(t),u=t-i
   return knots[i]*(1-u)+knots[i+1]*u
  }
  const base=200+layer*17
  const stone=blend(rock,ink,layer/3)
  const peaks=Array.from({length:W},(_,x)=>{
   const k=x+18
   const rise=.31+.61*noise(k/span)+.22*noise(k/49+88)+.09*noise(k/11+376)+.035*noise(k/2+571)
   return Math.round(base-height*(1-layer*.19)*rise)
  })
  for(let x=0;x<W;x++){
   const top=peaks[x]
   for(let y=top;y<=base;y++){
    const d=y-top
    const k=Math.min(W-1,Math.max(0,Math.round(x+d*.42+6*Math.sin(y*.06))))
    const slope=peaks[Math.min(W-1,k+7)]-peaks[Math.max(0,k-7)]
    const light=.24-.022*slope+.12*noise(k/4)+random()*.085
    const color=snow&&layer<2&&y<base-height*.72+light*18?mist:blend(stone,mist,light)
    paint(x,y,blend(color,mist,.53-layer*.135+.47*(d/(base-top))))
   }
  }
  if(layer>=2&&kind!=='yuan')for(let i=0;i<490;i++){
   const x=Math.floor(random()*W),y=peaks[x]+Math.floor(random()*15),h=4+Math.floor(random()*16)
   for(let j=0;j<h;j++){
    const w=Math.floor(j*.26*(.45+random()))
    for(let a=-w;a<=w;a++)paint(x+a,y-h+j,snow&&j%5===0?mist:ink,.23+layer*.09)
   }
  }
 }
 for(let y=252;y<H;y++){
  const base=blend(mist,land,.38+.62*(y-252)/85)
  for(let x=0;x<W;x++){
   const u=y-252
   if(water){
    const k=(252-u)*step+1+3*Math.max(0,Math.min(W-1,x+Math.floor(12*random()-6)))
    paint(x,y,blend(base,buf.subarray(k,k+3),.48-u*.003))
   }else{
    const t=kind==='yuan'?Math.sin(u*.16+x*.009)*.16:0
    paint(x,y,blend(base,ink,.11+t+random()*.06))
   }
  }
 }
 for(let i=0;i<1300;i++){
  const x=Math.floor(random()*W),y=253+Math.floor(random()*100)
  const n=water?random()*32:random()*6
  for(let j=0;j<n;j++)paint(x+j,y,i%3?mist:ink,random()*.45)
 }
 const ihdr=Buffer.concat([word(W),word(H),Buffer.from([8,2,0,0,0])])
 writeFileSync('public/ranges/'+kind+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]))
}
