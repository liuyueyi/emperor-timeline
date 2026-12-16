// Illustration choices only, never used as historical attributes.
const tang:Record<string,[number,number,number,number]>={
 // palette, cap, beard, ornament
 李渊:[0,2,3,1],李治:[1,0,1,2],李显:[2,1,2,0],李旦:[3,2,1,1],
 李亨:[4,1,3,2],李豫:[5,2,2,0],李适:[0,0,2,2],李纯:[6,1,1,1],
 李炎:[1,2,1,0],李忱:[4,0,2,1],李儇:[3,1,0,2],李重茂:[5,0,0,1],
 李诵:[7,2,3,2],李恒:[6,0,1,2],李湛:[2,0,0,2],李昂:[7,1,1,0],
 李漼:[0,1,2,1],李晔:[1,1,1,2],李柷:[4,2,0,0]
}
const tones=[
 ['#621e14','#ab3921','#f2964c'],['#594016','#d18c20','#ffe799'],
 ['#40243b','#843f69','#d6a4af'],['#0c3e3e','#237a72','#9fcf9c'],
 ['#182e48','#34567a','#84b5bd'],['#6e3823','#c09965','#fff2cf'],
 ['#481427','#932747','#ef9478'],['#29243f','#564474','#bba3d6']
]
export function look(name:string){
 const seed=Array.from(name).reduce((a,c)=>(a*131+c.charCodeAt(0))>>>0,0)
 const [tone,cap,beard,ornament]=tang[name]??[seed%8,(seed>>4&7)%3,seed>>8&3,(seed>>12&7)%3]
 return {colors:tones[tone],cap,beard,ornament}
}
