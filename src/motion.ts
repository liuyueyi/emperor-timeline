// Named editorial selections, keyed to upstream IDs. Never infer a location from the year.
export const moments:Record<string,'gold'|'cinnabar'|'jade'>={
 'tang-event-jianguo':'gold','tang-event-xuanwu':'cinnabar',
 'tang-event-zhenguan':'gold','tang-event-wuwei':'gold',
 'tang-event-tanglong':'cinnabar','tang-event-kaiyuan':'gold',
 'tang-event-anshi-baofa':'cinnabar','tang-event-maweiyi':'cinnabar',
 'tang-event-shoufu':'jade','tang-event-anshi-pingding':'jade',
 'tang-event-yuanhe':'gold','tang-event-ganlu':'cinnabar',
 'tang-event-huangchao':'cinnabar','tang-event-mietang':'cinnabar'
}

// 55% stance gives two short double-support intervals. The swing
// meets the ground at the same horizontal speed as the moving road.
export function foot(cycles:number){
 const u=cycles-Math.floor(cycles)
 if(u<=.55)return {x:64*(.275-u),lift:0,tilt:0}
 const t=(u-.55)/.45
 const x=-17.6-28.8*t+64*t*t*(3-2*t)
 const arch=Math.sin(Math.PI*t)**2
 // Toe off, swing past the supporting leg, then present the heel.
 const tilt=arch*(40-72*t)
 const clearance=Math.max(21*Math.sin(tilt*Math.PI/180),-6*Math.sin(tilt*Math.PI/180))
 return {x,lift:clearance+7.8*arch,tilt}
}
export function hipRise(cycle:number){
 return 1.65*Math.cos(4*Math.PI*(cycle-.025))
}
// Solve two equal length segments, keeping the knee on the forward side.
export function leg(cycle:number,weight=1,restX=6){
 const step=foot(cycle)
 const x=restX+(step.x-restX)*weight
 const lift=step.lift*weight,tilt=step.tilt*weight
 const hip=106+hipRise(cycle)*weight,ankle=168-lift
 const dy=ankle-hip
 const bend=Math.sqrt(Math.max(0,33*33/(x*x+dy*dy)-.25))
 return {x,lift,tilt,hip,ankle,kneeX:x/2+dy*bend,kneeY:(hip+ankle)/2-x*bend}
}
// Ease into the first step. Pausing retains this value and the phase.
export function startStride(weight:number,seconds:number){
 return Math.min(1,weight+seconds/.24)
}
// Event overlays observe time and never change playback.
export function advance(time:number,dt:number,rate:number,end=907){
 return Math.min(end,time+Math.max(0,dt)*rate/1000)
}

// Illustration parameters, independent of historical attributes.
const gait:Record<string,[number,number,number]>={
 李渊:[.88,.83,.82],李治:[.91,.79,.9],李显:[1.03,.83,.86],李旦:[.9,.85,.92],
 李亨:[.94,.9,.8],李豫:[.98,.9,1.04],李适:[1.07,.98,.91],李诵:[.8,.68,.7],
 李纯:[1.09,1.07,1.15],李恒:[1.06,1.03,1.12],李湛:[1.14,1.16,1.2],李昂:[.95,.92,.89],
 李炎:[1.12,1.09,1.15],李忱:[.93,.85,.98],李漼:[1.02,1.14,1.03],李儇:[1.13,1.1,1.08],
 李晔:[.96,.96,.87],李柷:[1.04,.9,.9],李重茂:[1.08,1.1,.96],
 嬴政:[.84,.65,.7],刘彻:[1.08,1.2,1.1],李世民:[1.04,1.15,1.18],武曌:[.85,.6,.64],
 李隆基:[1,1,.95],赵佶:[.96,.8,.72],朱元璋:[.92,.8,1.14],玄烨:[1,.9,.92],溥仪:[1.18,1.1,.7]
}
export function gaitFor(name:string,age?:number){
 const [pace,rise,arms]=gait[name]??[1,1,1]
 const elder=age===undefined?0:Math.max(0,Math.min(1,(age-48)/24))
 const youth=age!==undefined&&age<18
 return {pace:pace*(1-elder*.18),rise:rise*(1-elder*.45),arms:arms*(1-elder*.4),stride:(youth?.76:1)*(1-elder*.25)}
}
export function eventMood(titles:string[]){
 const rules:[RegExp,string][]=[
  [/之战|之役|战争|起义|叛乱|靖康之变|之乱|陷落|火烧圆明园|土木堡之变/,'smoke'],
  [/退位|灭亡|秦亡|晋亡|崇祯自缢/,'sunset'],
  [/变法|改革|新政|摊丁入亩|书同文/,'reform'],
  [/之治|盛世|中兴|休养生息/,'light'],
  [/称帝|建立晋朝|建隋|建唐|陈桥兵变|立国江左/,'dawn']
 ]
 return rules.find(([pattern,mood])=>titles.some(title=>
  pattern.test(title) && !(mood==='smoke' && /平定|平息|结束|停战|议和/.test(title))
 ))?.[1]??''
}
