export type ArtStyle='painted'|'pixel'
const key='scroll-background'

// Horizontal object-position for narrow panels. Each artwork includes its
// architecture and travelers, so the extra scenery layers stay off.
const focalPoints:Record<string,number>={
 muye:21,chengpu:30,changping:73,sqin:72,schu:37,sqi:20,syan:15,szhao:23,swei:68,shan:78,
 xia:30,shang:36,xizhou:24,chunqiu:70,zhanguo:78,
 qin:45,chu:24,hanwang:73,xihan:17,xin:28,gengshi:24,donghan:62,han:33,
 sanguo:46,jin:24,liusong:70,nanqi:59,liang:21,chen:14,beiwei:86,
 dongwei:28,xiwei:70,beiqi:68,beizhou:30,sui:32,houliang:42,houtang:56,
 houjin:12,houhan:37,houzhou:32,wudai:65,song:52,liao:19,jurchen:27,
 xixia:18,yuan:39,ming:84,qing:14
}
export function artPosition(path:string){
 if(!path.startsWith('painted/'))return undefined
 return (focalPoints[path.slice(8,-5)]??50)+'% 52%'
}

export function savedArtStyle():ArtStyle{
 try{return localStorage.getItem(key)==='pixel'?'pixel':'painted'}
 catch{return 'painted'}
}
export function saveArtStyle(style:ArtStyle){
 try{localStorage.setItem(key,style)}catch{/* Session-only when storage is blocked. */}
}

// backdropFor resolves overlapping regimes and Tang periods before styling.
export function artworkPath(base:string,style:ArtStyle){
 return style==='painted'&&base.startsWith('ranges/')&&Object.hasOwn(focalPoints,base.slice(7))
  ?'painted/'+base.slice(7)+'.webp'
  :base+'.png'
}
