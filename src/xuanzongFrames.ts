// Source pixels. The width of the trailing silk changes independently of the torso.
// The torso axis and contact sole are the origin of each frame, not its bounding box.
export const walkFrames=[
 // left, right, top, bottom, torso, sole
 [27,410,16,490,248,472],
 [425,724,16,490,631,473],
 [815,1080,16,490,982,473],
 [1180,1508,16,490,1357,473],
 [27,410,520,994,248,976],
 [425,724,520,994,625,976],
 [815,1080,520,994,975,976],
 [1170,1508,520,994,1353,976]
] as const

export function strideFrame(cycle:number){
 return Math.floor((cycle-Math.floor(cycle))*walkFrames.length)%walkFrames.length
}

function grid(x:number[],y:number[],axis:number[],sole:number[]){
 return sole.map((foot,i)=>{
  const col=i%4,row=i<4?0:2
  return [x[col],x[col+1],y[row],y[row+1],axis[col],foot] as const
 })
}
export const paintings={
 李隆基:{src:(import.meta.env?.BASE_URL??'/')+'xuanzong-walk.png',frames:walkFrames},
 李世民:{src:(import.meta.env?.BASE_URL??'/')+'taizong-walk.png',frames:grid([26,404,755,1120,1510],[16,498,520,995],[246,598,950,1334],[474,475,475,474,980,980,980,980])},
 武曌:{src:(import.meta.env?.BASE_URL??'/')+'wu-walk.png',frames:grid([2,386,768,1140,1532],[3,498,516,1004],[205,589,973,1357],[476,476,477,474,991,991,991,991])}
}
export function painted(name?:string):name is keyof typeof paintings{
 return !!name&&Object.hasOwn(paintings,name)
}

