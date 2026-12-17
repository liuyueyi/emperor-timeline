export const snapshots:[number,number,string,string][]=[
 [-221,-207,'qin','秦统一时期'],[-202,-1,'han','西汉中后期'],[220,280,'sanguo','三国 · 约262年'],
 [581,617,'sui','隋 · 大业年间'],[640,668,'tang-640','唐 · 640年'],[669,712,'tang-669','唐 · 669年'],
 [618,907,'tang','唐前期'],[951,960,'wudai','后周局部'],[960,1126,'song','北宋'],
 [1127,1279,'nansong','南宋'],[1280,1367,'yuan','元中期'],[1407,1407,'ming-1407','明 · 1407年'],
 [1368,1643,'ming','明代两京十三省'],[1644,1912,'qing','清 · 乾隆后期']
]
export function boundaryAt(year:number){
 return snapshots.find(([start,end])=>start<=year&&year<=end)
}
export type Outline={key:string,source:string,rings:[number,number][][]}
