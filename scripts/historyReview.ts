import {reviewTopics} from './topicReview.ts'
import type {Biography,Emperor,Entity,HistoricalEvent} from '../src/history.ts'

// Patch the projected records, before indexing and question generation.
// Keep upstream snapshots unchanged. Fail if a numbered biography is remapped.
type Edit=[id:string,original:string,year:number,title:string,text:string,source:string]
const edits:Edit[]=[
 ['qing-emp-shizu:4','下江南、灭南明',1645,'清军攻占南京，弘光政权覆亡','清军攻占南京，南明弘光政权覆亡。此后还有隆武、永历等南明政权。','https://dfz.nanjing.gov.cn/ztzl/gcjy/202102/t20210202_2813399.html'],
 ['donghan-emp-huandi:3','党锢之祸',166,'第一次党锢之祸','延熹九年，李膺等二百余人被指结党而遭逮捕。次年获释后，他们仍被禁止出仕。','https://www.xclz.gov.cn/sitesources/xclz/page_pc/jysj/w/xdll/article145b1bb3dbd94aedacb82fd5e8c3d355.html'],
 ['tang-emp-xuanzong:7','纳杨贵妃',745,'册封杨氏为贵妃','天宝四载八月，唐玄宗册封杨氏为贵妃。这里以正式册封为准。','https://zh.wikisource.org/zh-hans/舊唐書_(維基文庫點校本)/卷9'],
 ['song-emp-yingzong:3','亲政',1064,'曹太后还政','治平元年五月，曹太后还政，宋英宗亲政。','https://zh.wikisource.org/zh-hans/宋史/卷013'],
 ['song-emp-gaozong:4','苗刘兵变',1129,'苗刘兵变','建炎三年，苗傅、刘正彦发动兵变，迫使赵构让位于幼子赵旉。兵变平息后赵构复位。','https://www.hzzx.gov.cn/cshz/content/2022-12/13/content_8424621.htm'],
 ['song-emp-xiaozong:2','立为太子',1162,'立为皇太子','绍兴三十年（1160），宋高宗立其为皇子。绍兴三十二年五月才立为皇太子，改名昚。','https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷033'],
 ['ming-emperor-huidi:4','开始削藩',1398,'废周王，开始削藩','洪武三十一年，朱允炆即位后先废周王朱橚。建文元年（1399）削藩继续，燕王朱棣起兵。','https://zh.wikisource.org/zh-hans/明史_(維基文庫點校本)/卷5'],
 ['ming-emperor-chengzu:4','即位，改元永乐',1402,'朱棣即位','朱棣即位后仍以洪武纪当年，次年（1403）才是永乐元年。','https://zh.wikisource.org/zh-hant/明會要/卷001'],
 ['ming-emperor-chengzu:7','疏浚大运河',1411,'命宋礼疏浚会通河','永乐九年，朱棣命宋礼主持疏浚会通河，改善南北漕运。','https://mzj.sh.gov.cn/lnb-wsws/20231107/18959628c8044aeba4a67ead3703a1b5.html'],
 ['ming-emperor-chengzu:8','第一次亲征漠北',1410,'第一次亲征漠北','永乐八年，朱棣首次亲率大军北征。','https://wwj.beijing.gov.cn/bjww/wwjzzcslm/1737418/1738090/wwgs/326000060/index.html'],
 ['ming-emperor-chengzu:9','设奴儿干都司',1411,'亦失哈等赴奴儿干开设都司','永乐七年（1409）朝廷决定设都司，永乐九年（1411）亦失哈、康旺等到当地开设。','https://dfz.jl.gov.cn/zsjl/201104/t20110413_5216368.html'],
 ['ming-emperor-xianzong:1','父亲被俘，被立又废',1449,'土木之变后初立为太子','朱祁镇被俘后，朱见深被立为皇太子。景泰三年（1452）他才被改封为沂王。','https://www.bjft.gov.cn/fengtaibao/resfile/2019-06-14/08/08.pdf'],
 ['ming-emperor-shizong:6','戚继光扫平东南倭寇',1561,'戚继光台州抗倭大捷','嘉靖四十年，戚继光在台州抗倭连战告捷，此后仍在福建、广东等地作战。','https://www.zjtzzx.gov.cn/art/2023/7/17/art_1229057093_58920102.html'],
 ['ming-emperor-shizong:7','徐阶扳倒严嵩',1562,'严嵩罢职','嘉靖四十一年五月，严嵩罢职。','https://zh.wikisource.org/zh-hans/明史/卷18'],
 ['ming-emperor-muzong:2','隆庆和议',1571,'隆庆和议·封俺答为顺义王','隆庆四年（1570）把汉那吉降明，次年明廷封俺答汗为顺义王，双方达成封贡互市协议。','https://www.nopss.gov.cn/n1/2021/1122/c219544-32288731.html'],
 ['ming-emperor-shenzong:2','张居正改革',1573,'张居正推行考成法','万历初年张居正以考成法督促官员办事。其改革中的一条鞭法与清代摊丁入亩应区分。','https://tzsz.zjtz.gov.cn/art/2018/12/14/art_1229209663_54438074.html'],
 ['qing-emp-taizu:3','创立八旗',1601,'整编四旗','努尔哈赤先编黄、白、红、蓝四旗，至 1615 年才扩编为八旗。','https://mzt.ln.gov.cn/mzt/jcxx/2025082015242415403/index.shtml'],
 ['qing-emp-shizu:5','多尔衮死，亲政',1650,'多尔衮去世','多尔衮于顺治七年去世，福临在次年（1651）亲政。','https://www.dpm.org.cn/court/lineage/226262.html'],
 ['qing-emp-muzong:4','大婚亲政',1872,'同治帝大婚','同治十一年大婚，同治十二年（1873）亲政。这是两个不同的时间节点。','https://www.dpm.org.cn/court/lineage/226248.html']
]
function cite(row:Entity,url:string){
 row.raw.references=[...(Array.isArray(row.raw.references)?row.raw.references:[]),{title:'校订依据 · '+(row.title??row.id),url}]
}
export function reviewHistory(roster:Emperor[],events:HistoricalEvent[],bios:Biography[]){
 const lookup=new Map([...events,...bios,...roster].map(row=>[row.id,row]))
 function get(id:string){
  const row=lookup.get(id)
  if(!row)throw Error('校订记录不存在 '+id)
  return row
 }
 for(const [key,original,year,title,description,url] of edits){
  const row=get('bio:'+key)
  if(row.title!==original)throw Error('校订记录需复核 '+row.id+' '+row.title)
  Object.assign(row,{year,rawDate:String(year),title,description})
  cite(row,url)
 }
 const shizu=get('person:qing-emp-shizu')
 Object.assign(shizu,{year:1643,reignStart:1643,rawDate:'1643—1661'})
 shizu.raw.intro='福临于 1643 年在盛京即位，1644 年改元顺治，入关后在北京举行登极大典。'
 cite(shizu,'https://www.dpm.org.cn/court/lineage/226262.html')
 const sun=get('person:sanguo-emp-sunliang')
 const people=sun.raw.people as {name:string,role:string,note:string}[]
 Object.assign(people.find(p=>p.name==='孙和')!,{role:'兄长·废太子',note:'孙权之子，孙亮的兄长。曾被立为太子，后遭废黜。'})
 people.find(p=>p.name==='诸葛恪')!.note='孙权托孤大臣。建兴元年冬在东兴击败魏军，次年围攻合肥新城失利，回朝后被孙峻所杀。'
 cite(sun,'https://zh.wikisource.org/zh-hant/三國志/卷48')
 const plan=get('event:ming-event-nuergan')
 plan.title='明廷决定设置奴儿干都司'
 plan.description=edits.find(e=>e[0]==='ming-emperor-chengzu:9')![4]
 plan.raw.narrative=plan.description
 cite(plan,'https://dfz.jl.gov.cn/zsjl/201104/t20110413_5216368.html')
 const cut=get('event:ming-event-jianwen-xiaofan')
 cut.title='建文元年继续削藩'
 cut.description='朱允炆已在 1398 年废周王，次年继续削藩，燕王朱棣起兵。'
 cut.raw.narrative=cut.description
 cite(get('bio:ming-emperor-shenzong:2'),'https://m.ccdi.gov.cn/content/e1/59/44975.html')
 const capital=get('event:ming-event-qian-du')
 capital.description='永乐十九年（1421），明朝正式迁都北京，以南京为留都。'
 capital.raw.narrative=String(capital.raw.narrative).replace('正式下诏迁都','正式迁都')
 capital.raw.impact='此次迁都确立了明代北京、南京两京的格局。'
 for(const id of ['event:donghan-event-zaozhi','bio:donghan-emp-hedi:6']){
  const row=get(id)
  row.title='蔡伦向汉和帝呈报改进的造纸方法'
  row.description='元兴元年（105），蔡伦将用树皮、麻头、破布和旧渔网等造纸的方法奏报汉和帝。这里记录的是奏报的年份。'
  cite(row,'https://wlt.hubei.gov.cn/bmdt/ztzl/zshb/201912/t20191226_1799602.shtml')
 }
 for(const id of ['event:tang-event-huangchao-changan','bio:tang-emp-xuizong:5']){
  const row=get(id)
  row.description='黄巢攻入长安时为唐僖宗广明元年十二月，折合公历已是 881 年 1 月。年表按广明元年归在 880 年。'
  cite(row,'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/wns_16202/201405/P020240923622131799669.pdf#page=23')
 }
 cite(cut,'https://zh.wikisource.org/zh-hans/明史_(維基文庫點校本)/卷5')
 for(const id of ['event:qing-ev-1729','bio:qing-emp-shizong:5']){
  const row=get(id)
  row.title='军机处的设立与沿革'
  row.description='设立时间有多种说法。常见说法是雍正七年（1729）因西北军务设置军机房，此后逐步发展为军机处。'
  row.approx=true
  cite(row,'https://www.dpm.org.cn/court/system/236360.html')
 }
 for(const [key,remove] of [
  ['ming-event-lanyu-an',['朱标']],['ming-event-qian-du',['姚广孝','陈珪']],['yuan-ev-1287',['刘秉忠','许衡']]
 ] as const){
  const row=get('event:'+key) as HistoricalEvent
  const excluded=new Set<string>(remove)
  row.raw.participants=(row.raw.participants as string[]).filter(name=>!excluded.has(name))
  row.personIds=row.personIds.filter(id=>!['person:ming-person-zhu-biao','person:ming-person-yao-guangxiao','person:yuan-p-liubingzhong'].includes(id))
 }
 reviewTopics(get,cite)
}
