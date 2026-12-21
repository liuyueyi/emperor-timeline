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
// Additional scopes use distinct terrain silhouettes and shorelines.
for(const line of `muye c5866f fff1a9 965436 644238 cd9657 ffee93 111 207 valley
chengpu 9db9a7 ffe8b3 608480 254f32 90a857 ffb45d 132 167 valley
changping 614b67 f5a768 75474a 302334 835533 ff7658 182 165 pass
sqin 896749 fdc17f 574538 28242b b39a6a ffe9ac 177 157 pass
schu bd4240 ffc575 9f3b35 512632 748d7a ffe768 118 180 lake
sqi 679dcc f5f6dc 577f92 25435c 55b6bf ffb982 98 241 beach
syan 748ca5 f4f4ff 707d98 2f384b dddde3 ffcc95 184 172 frost
szhao 9a3d4a ffc990 72373b 4c252f b79351 ffe482 95 260 valley
swei cea951 fff0b8 825733 613a23 b8974f fff3a1 100 214 levee
shan 447b74 f9deaa 31544f 192a2d 807760 ffa660 156 164 gorge
xia 70afb0 fff3cd 467d76 28483c b2ab72 fcc78a 173 148 gorge
shang a45549 ffd990 834835 382e32 bc7941 ffcc66 98 270 mesa
xizhou 77aab2 fff3cb 5f817c 304f50 b69864 ffebad 140 169 valley
chunqiu 9bb4b5 fff3cf a16d42 7c3d21 6f9698 ffb34d 112 235 lake
zhanguo 414e68 ffb678 55414a 302b39 996649 ff7637 182 132 pass
beiwei 719ab4 ffe3b1 a66442 553c36 ca985d ffd377 176 207 mesa
liusong 87b4bf fff7dc 58838b 254e59 71a6ac ffc28a 87 300 islands
xixia 4386af ffe1a2 526988 314158 e5a350 ffe9ad 158 175 dunes
nanqi 9ec6ae fff4bf 7a9966 385c44 87b498 ffce72 91 209 lake
liang 829cb4 ffe1bc 48647c 203847 78a1a4 ffa877 181 118 round
chen 877c98 ffd5b0 675374 392d4b 987e92 ff7846 83 270 crag
dongwei 99b2be fceacc 777f87 595238 cda456 ffc778 71 300 forks
xiwei af9b8d ffe4bd b1704b 76412a c88c59 ffd09c 132 165 ravine
beiqi 626f87 ffc895 465368 233849 61788a ff8167 182 128 gorge
beizhou 596787 f6c295 916048 432e36 bc8255 ffa649 176 211 pass
liao 6daaca fff2c9 69817b 494c30 518eae ffcd70 84 365 shoal
jurchen 8da1b0 fff5df 667985 183a42 d4deda ff9b69 135 216 frost
chu 655865 fda17c 874944 392734 91646a ff512e 84 226 beach
hanwang 779599 ffeccc 48746b 1c433e 938866 ffca7c 182 132 valley
xihan 80b7d3 fff1bd b28348 80512d e5b859 ffb65d 107 320 plain
xin 99a995 ffe8bf 838759 414f38 ba9953 ffd48a 76 225 fields
gengshi 8d8280 fbcab0 815d54 48393d a6887d ff835e 92 245 rain
donghan 83c2c0 fff6cd 529383 215852 86b4a5 ffc870 146 215 basin
houliang 706d71 f0c390 886548 393435 b08a54 ff933e 75 230 levee
houtang 57738c ffb59b 414b60 212639 955e55 ff7356 183 185 twins
houjin 738ba1 ffe4b6 756f69 464140 c09f65 ffac68 118 265 slope
houhan 564f71 d3cce1 716486 2d253d 928ca9 f4cbad 91 320 pools
houzhou 83babe ffeab4 749479 3f6359 a8b97e ffbe54 72 212 rivers`.split('\n')){
 const [id,...args]=line.split(' ')
 styles[id]=[...args.slice(0,6),+args[6],+args[7],args[8]]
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
 if(process.argv.length>2&&!process.argv.slice(2).includes(kind))continue
 const [height,span,terrain]=style.slice(6)
 let seed=[...kind].reduce((a,b)=>a*31+b.charCodeAt(0),0)>>>0
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const snow=terrain==='frost'||kind==='qing'||kind==='yuan'
 const water=['islands','lake','round','crag','gorge','shoal','beach','rain','basin','levee','pools'].includes(terrain)||['song','sui','sanguo','ming','jin'].includes(kind)
 const step=W*3+1,buf=Buffer.alloc(step*H)
 function paint(x,y,c,alpha=1){
  if(x<0||x>=W||y<0||y>=H)return
  const j=y*step+1+x*3
  for(let i=0;i<3;i++)buf[j+i]=Math.round(buf[j+i]*(1-alpha)+c[i]*alpha)
 }
 const sx=terrain?{crag:380,twins:768,gorge:768,pass:768,valley:768}[terrain]??Math.floor(320+random()*880):490+Math.floor(random()*550),sy=77+Math.floor(random()*42)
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
   let rise=.31+.61*noise(k/span)+.22*noise(k/49+88)+.09*noise(k/11+376)+.035*noise(k/2+571)
   const u=x/W,v=Math.abs(2*u-1),fine=noise(k/11+376)*.06
   switch(terrain){
    case 'mesa': case 'ravine': case 'gorge': {
     const ramp=terrain==='gorge'?v*4:noise(k/span+6)
     rise=.14+.16*rise+.76*Math.min(1,Math.max(0,(ramp-.25)*3.8))+fine
     if(terrain==='ravine')rise*=.45+v*.7
     break
    }
    case 'dunes':rise=layer<2?rise*.97:.35+.17*Math.sin(x/83+layer)+fine*.25;break
    case 'lake':case 'round':case 'shoal':
     rise=.31+.26*Math.cos(k/span*4+layer*2)+.49*noise(k/span)+fine
     if(terrain==='round')rise*=.52+v*.65
     break
    case 'crag':rise=rise*.44+1.25*Math.max(0,1-Math.abs(u-.76)*9);break
    case 'forks':case 'slope':rise*=.22+u;break
    case 'twins':rise=.25+.84*Math.exp(-(((v-.32)/.18)**2))+rise*.15;break
    case 'pass':case 'basin':case 'valley':rise*=.2+Math.min(1,v*(terrain==='valley'?1:1.7));break
   }
   if(terrain)rise=rise>0.89 ? .89+.22*(rise-.89):rise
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
  if(layer>=2&&kind!=='yuan'&&!['dunes','mesa','ravine','shoal','slope'].includes(terrain))for(let i=0;i<(terrain==='frost'?1300:490);i++){
   const x=Math.floor(random()*W),y=peaks[x]+Math.floor(random()*15),h=4+Math.floor(random()*(terrain==='frost'?38:16))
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

   if(terrain==='dunes'){
    const ridge=23+14*Math.sin(x/84)+9*Math.sin(x/178)
    const front=64+18*Math.cos(x/115)
    paint(x,y,u<5?rgb('688260'):blend(land,u<ridge||u>front?mist:rock,.15+.21*Math.cos(x/96+u*.019)))
   }else if(['forks','rivers','plain','frost','ravine','basin'].includes(terrain)&&
    (Math.abs(x-720-245*Math.sin(u*.057+sx))<10+u*1.8||
     (['forks','rivers'].includes(terrain)&&Math.abs(x-720-5*u)<u))){
    paint(x,y,blend(sky,mist,.3+.28*Math.cos(u*.3)+random()*.17))
   }else if(water){
    const k=(252-u)*step+1+3*Math.max(0,Math.min(W-1,x+Math.floor(12*random()-6)))
    paint(x,y,blend(base,buf.subarray(k,k+3),.48-u*.003))
   }else{
    const t=terrain==='fields'?((Math.floor((x-768)/(65+u*1.6))+Math.floor(Math.sqrt(u)*.53))&1)*.19:kind==='yuan'?Math.sin(u*.16+x*.009)*.16:0
    paint(x,y,blend(base,ink,.11+t+random()*.06))
   }
  }
 }
 if(water&&terrain){
  const count=terrain==='levee'?1:terrain==='pools'?27:7
  for(let i=0;i<count;i++){
   const cx=random()*W,cy=255+i*45/count,half=terrain==='levee'?W:(80+random()*275)*(count>10?.25:1)
   for(let x=0;x<W;x++){
    const f=1-((x-cx)/half)**2
    if(f<0)continue
    const h=f*(4+random()*2+2*Math.cos(x/28))
    for(let y=0;y<h;y++)paint(x,Math.floor(cy-y),terrain==='shoal'?mist:ink,.57)
   }
  }
 }
 if(terrain==='rain')for(let i=0;i<3800;i++){
  const x=random()*W,y=random()*260
  for(let j=0;j<14;j++)paint(Math.floor(x-j*.3),Math.floor(y+j),mist,.14)
 }
 for(let i=0;i<1300;i++){
  const x=Math.floor(random()*W),y=253+Math.floor(random()*100)
  const n=water?random()*32:random()*6
  for(let j=0;j<n;j++)paint(x+j,y,i%3?mist:ink,random()*.45)
 }
 if(terrain)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dst=y*step+1+3*x,src=(y&~1)*step+1+3*(x&~1)
  for(let c=0;c<3;c++)buf[dst+c]=buf[src+c]&252
 }
 const ihdr=Buffer.concat([word(W),word(H),Buffer.from([8,2,0,0,0])])
 writeFileSync('public/ranges/'+kind+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]))
}
