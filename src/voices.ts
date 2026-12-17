export const voices={
 soda:'苏打',birch:'白桦',jasmine:'茉莉',sugar:'冰糖',standard:'mimo_default',
 mia:'Mia',chloe:'Chloe',milo:'Milo',dean:'Dean'
} as const
export type Voice=keyof typeof voices
export function validVoice(value:string):value is Voice{return Object.hasOwn(voices,value)}
export const track=(voice:Voice,file:string)=>'mimo/v1/'+voice+'/'+file+'.mp3'
