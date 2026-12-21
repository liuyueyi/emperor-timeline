// Artistic choices only. Widths and ribbon length are native canvas pixels.
type Cut=[robe:number,width:number,cuff:number,swing:number,ribbon:number,motif:'diamond'|'cloud'|'bars'|'pearl']
export const tangDesign:Record<string,Cut>={
 李渊:[0,16,6,3,16,'cloud'],李世民:[1,17,5,6,19,'diamond'],
 李治:[3,14,6,3,21,'pearl'],武曌:[0,15,8,3,23,'pearl'],
 李显:[4,16,7,4,17,'bars'],李旦:[2,13,6,3,20,'cloud'],
 李隆基:[1,15,7,5,22,'cloud'],李亨:[7,14,5,4,16,'diamond'],
 李豫:[0,14,6,4,17,'bars'],李适:[5,15,5,5,21,'diamond'],
 李纯:[2,16,5,6,22,'bars'],李炎:[4,13,5,6,18,'cloud'],
 李忱:[3,15,7,3,19,'bars'],李儇:[5,12,5,5,15,'pearl'],
 李重茂:[6,11,5,4,13,'bars'],李诵:[5,14,7,2,18,'cloud'],
 李恒:[6,16,6,5,18,'diamond'],李湛:[0,12,5,6,20,'pearl'],
 李昂:[3,13,6,4,22,'diamond'],李漼:[4,15,6,3,17,'pearl'],
 李晔:[7,13,5,5,21,'cloud'],李柷:[2,11,5,3,14,'pearl']
}
export function cutFor(name:string,scope:string){
 if(scope==='xia')return {width:12,cuff:4,swing:6,ribbon:9,motif:'diamond'}
 if(scope==='shang')return {width:15,cuff:6,swing:4,ribbon:13,motif:'bars'}
 if(scope==='zhou')return {width:16,cuff:7,swing:3,ribbon:19,motif:'diamond'}
 const cut=scope==='tang'?tangDesign[name]:undefined
 if(!cut)return {width:12+name.codePointAt(0)!%4,cuff:5,swing:4,ribbon:0,motif:'bars'}
 const [,width,cuff,swing,ribbon,motif]=cut
 return {width,cuff,swing,ribbon,motif}
}
