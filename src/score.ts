export type Levels={music:number,nature:number,action:number}
export const defaults:Levels={music:36,nature:32,action:28}
export const colors={
 battle:'烽火 · 战鼓',rain:'风雨 · 雨幕',market:'市集 · 檐铃',river:'江南 · 流水',
 field:'草原 · 长风',snow:'雪庭 · 风铃',dusk:'暮色 · 余钟',court:'宫阙 · 钟磬',woods:'山林 · 鸟鸣'
}
export type Color=keyof typeof colors
export function soundscape(kind:string,mood:string):Color{
 if(mood==='rain')return 'rain'
 if(mood==='smoke'||mood==='embers')return 'battle'
 if(mood==='market')return 'market'
 if(mood==='dusk'||mood==='sunset')return 'dusk'
 if(mood==='light'||mood==='dawn')return 'woods'
 if(['sui','song','ming','sanguo'].includes(kind))return 'river'
 if(kind==='xia')return 'river'
 if(kind==='shang'||kind==='zhou')return 'court'
 if(kind==='yuan')return 'field'
 if(kind==='qing')return 'snow'
 if(['tang','qin','wudai'].includes(kind))return 'court'
 return 'woods'
}
// Scale degrees in a five-note scale. A dash leaves space for the echo.
const phrases=[
 [0,-1,2,3,5,-1,3,-1,2,1,0,-1,2,-1,-1,-1],
 [2,3,5,-1,6,5,3,-1,2,-1,1,0,1,-1,-1,-1],
 [5,-1,6,7,8,-1,7,5,3,-1,5,3,2,-1,-1,-1],
 [3,2,0,-1,1,2,3,-1,5,-1,2,-1,0,-1,-1,-1]
]
const keys:Record<string,number>={xia:3,shang:6,zhou:8,qin:0,han:2,sanguo:1,jin:5,sui:4,tang:7,wudai:3,song:9,yuan:2,ming:5,qing:4}
export function melody(kind:string,color:Color,beat:number){
 const dark=['battle','rain','dusk'].includes(color)
 const key=keys[kind]??0
 const scale=dark?[0,3,5,7,10]:[0,2,4,7,9]
 const degree=phrases[(Math.floor(beat/16)+key)%4][beat%16]
 const root=196*2**((key-(dark?5:0))/12)
 const frequency=degree<0?0:root*2**(Math.floor(degree/5)+scale[degree%5]/12)
 return {root,frequency,period:dark?.69:color==='market'?.36:.46+key*.012}
}
