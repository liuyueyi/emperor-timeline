import type {Entity,Emperor} from './history.ts'
import {collections,type Topic} from './collections.ts'
import {reignDates,reignSource} from './reignDates.ts'
import {historicalDays} from './historicalDays.ts'
import {rulerTitle} from './centuries.ts'

const source={title:'辛亥革命博物院 · 辛亥革命年表',url:'https://1911museum.cn/list_30.html'}
const museum={title:'中国国家博物馆 · 纪念孙中山诞辰150周年大型馆藏文物展',url:'https://www.chnmuseum.cn/Portals/0/web/zt/20161108sun-yat-sen/index.html'}
const entries=[
 ['1894-11-24','兴中会成立','兴中会在檀香山成立。'],
 ['1895-02-21','兴中会设立香港总部','孙中山、杨衢云等人在香港组织兴中会总部。'],
 ['1895-10-26','广州起义计划失败','兴中会原定重阳节在广州举事，计划在发动前失败。'],
 ['1896-10-11','孙中山伦敦蒙难','孙中山在伦敦被清政府驻英公使馆拘禁，十二天后获释。'],
 ['1900-10-06','惠州起义','兴中会在惠州发动起义。'],
 ['1901-09-07','签订《辛丑条约》','清政府与包括德国、英国、法国和俄国在内的十一国签约。'],
 ['1902-04-27','中国教育会成立','蔡元培等人发起的中国教育会在上海成立。'],
 ['1903-04-29','留日学生集会拒俄','中国留学生在东京锦辉馆召开大会，要求清廷对俄宣战。'],
 ['1903-05-02','拒俄义勇队更名','留日学生组织的拒俄义勇队改用“学生军”这一名称。'],
 ['1904-07-03','科学补习所成立','武昌的革命者组建科学补习所，借研习科学联络同志。'],
 ['1905-04-03','邹容去世','《革命军》的作者邹容在狱中病逝。'],
 ['1905-07-30','东京筹建同盟会','孙中山、黄兴等人在东京召集留学生和华侨，商议筹建中国同盟会。'],
 ['1905-08-20','中国同盟会成立','在东京举行的成立大会上，与会者通过了同盟会章程。'],
 ['1905-09-23','大通师范学堂创办','徐锡麟和陶成章等人在绍兴开办大通师范学堂。'],
 ['1905-09-24','吴樾行刺五大臣','清廷派遣的考察团准备出洋之际，吴樾在北京火车站行刺，自己也在爆炸中身亡。'],
 ['1905-11-26','《民报》问世','同盟会在东京出版机关刊物《民报》，孙中山为创刊号撰写发刊词。'],
 ['1905-12-08','陈天华去世','革命宣传家陈天华在日本东京大森海湾投海。'],
 ['1907-05-22','黄冈起义','潮州黄冈爆发反清起义，起义军五天后解散。'],
 ['1907-06-11','刘思复行刺未遂','刘思复在广州刺杀广东水师提督李准的行动失败。'],
 ['1908-11-19','群治学社成立','湖北革命团体群治学社在武昌组建。'],
 ['1910-03-21','再议广州起义','孙中山向黄兴提出再度在广州举事的主张。'],
 ['1910-06-16','振武学社得名','湖北的群治学社改用振武学社之名，次年又更名为文学社。'],
 ['1910-11-04','槟榔屿会议','孙中山与黄兴、赵声、胡汉民等在槟榔屿商讨广州起义计划。'],
 ['1910-10-03','《民立报》创刊','《民立报》在上海出版创刊号。'],
 ['1911-01-30','文学社成立','振武学社改名为文学社，蒋翊武出任社长。'],
 ['1911-04-27','黄花岗起义','黄兴等人在广州发动起义，史称黄花岗起义。'],
 ['1911-05-08','皇族内阁成立','清政府组建皇族内阁，庆亲王奕劻任总理大臣。'],
 ['1911-10-09','汉口宝善里爆炸','革命党人在汉口俄租界意外引发爆炸，起义准备工作面临暴露。'],
 ['1911-10-10','武昌起义','彭楚藩、刘复基、杨洪胜于凌晨就义。当晚，新军在武昌起义。'],
 ['1911-10-12','清廷调兵赴鄂','清廷命荫昌和萨镇冰调动陆军、海军，前往湖北镇压起义。'],
 ['1911-10-22','长沙与西安起义','长沙、西安同日举事。湖南军政府推举焦达峰为都督。'],
 ['1911-10-28','黄兴抵达武昌','黄兴与宋教仁乘船从上海到达武昌，随后黄兴赶赴汉口前线。'],
 ['1911-10-29','太原起义','起义后组建的山西军政府推举阎锡山为都督。'],
 ['1911-10-30','昆明重九起义','昆明爆发重九起义。'],
 ['1911-11-09','广东宣布独立','广东宣布独立，组建军政府。'],
 ['1911-11-13','袁世凯就任内阁总理','袁世凯在北京就任清廷内阁总理大臣。'],
 ['1911-11-22','重庆宣布独立','重庆建立蜀军政府，张培爵出任都督。'],
 ['1911-11-27','成都宣布独立','成都以和平方式宣布独立，组建大汉四川军政府。'],
 ['1911-12-01','湖北停战协议','湖北军政府与袁世凯方面达成停战协议。'],
 ['1911-12-04','各省推举议和代表','各省代表会议推举伍廷芳为代表，与袁世凯方面议和。'],
 ['1911-12-05','清廷任命议和大臣','清廷任命袁世凯为议和全权大臣，次日袁世凯派唐绍仪南下。'],
 ['1911-12-07','海军推举总司令','海军代表开会，推选程壁光为总司令。'],
 ['1911-12-12','十四省代表齐聚南京','来自十四个省的代表在南京召开会议。'],
 ['1911-12-17','各省代表改选大元帅','各省代表推举黎元洪为大元帅，黄兴为副元帅。'],
 ['1911-12-18','南北和谈在上海开始','南北双方的代表在上海南京路的议事厅开始和谈。'],
 ['1911-12-21','孙中山归国途经香港','孙中山在归国途中与山田纯三郎在船上合影。中国国家博物馆的专题展览收录了这张照片。'],
 ['1911-12-25','孙中山抵达上海','孙中山从海外回国，抵达上海。'],
 ['1911-12-29','临时大总统选举','各省代表在南京投票，选举孙中山为中华民国临时大总统。']
]
export const datedEvents:Entity[]=entries.map(([rawDate,title,description])=>({
 id:'event:calendar-'+rawDate,rawDate,year:Number(rawDate.slice(0,4)),scope:'qing',dynastyId:'dynasty:qing',
 title,description,origin:(rawDate==='1911-12-21'?museum:source).title,sourceIds:[],raw:{references:[rawDate==='1911-12-21'?museum:source]}
}))

// Keep calendar dates separate from the timeline's event selection and playback.
export function reignAnniversaries(roster:Emperor[]):Entity[]{
 const people=new Map(roster.map(r=>[r.id,r]))
 return reignDates.flatMap(([id,start,first,end,last])=>{
  const r=people.get(id)
  if(!r||r.approx||r.raw.attested||r.year!==start||r.endYear!==end)return []
  const name=rulerTitle(r)
  return [false,true].flatMap(finish=>{
   const year=finish?end:start
   const md=finish?last:first
   const rawDate=String(year).padStart(4,'0')+'-'+md
   if(rawDate==='1912-02-12'&&r.name==='溥仪')return []
   const calendar=rawDate<'1582-10-15'?'儒略历':'公历'
   const date=year+'年'+Number(md.slice(0,2))+'月'+Number(md.slice(3))+'日'
   return [{id:'event:reign-'+id+'-'+(finish?'end':'start'),year,rawDate,scope:r.scope,dynastyId:r.dynastyId,
    title:name+(finish?'在位结束':'开始在位'),
    description:r.name+'的在位期'+(finish?'止于':'始于')+date+'（'+calendar+'）。'+String(r.raw.intro||r.description||''),
    origin:reignSource.title,sourceIds:[id],raw:{calendar,references:[reignSource]}}]
  })
 })
}
export function calendarEvents(roster:Emperor[]){
 return [...historicalDays,...reignAnniversaries(roster)]
}
export function dayKey(date:Date){
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
}
export function dailyPick(roster:Emperor[],events:Entity[],key:number){
 const mmdd=new Date(key*86400000).toISOString().slice(5,10)
 const dated=events.filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.rawDate??'')&&!e.approx)
 const order=(e:Entity)=>e.rawDate!.slice(5)
 dated.sort((a,b)=>order(a).localeCompare(order(b)))
 const event=dated.find(e=>order(e)>=mmdd)??dated[0]
 return {dated,ruler:roster[((key%roster.length)+roster.length)%roster.length],event,today:!!event&&order(event)===mmdd}
}

function route(period:string,title:string,intro:string,art:string,ids:string){
 return {period,title,intro,art:art==='tang'?'panorama':'ranges/'+art,keys:ids.split(' ').map(id=>'event:'+id)}
}
export const topics:Topic[]=[
 ...collections,
 route('先秦','从治水到商汤','从治水传说读到鸣条之战，了解传世文献中的夏代。年份均为推定。','xia',
  'xia-event-zhishui xia-event-jiatianxia xia-event-taikang xia-event-shaokang xia-event-mingtiao'),
 route('先秦','商王与殷都','迁都、征伐与王位传承如何改变商王朝？年份均为推定。','shang',
  'shang-event-mingtiao shang-event-yiyinfang shang-event-pangengqianyin shang-event-wudingzhongxing shang-event-muye'),
 route('先秦','从宗周到洛邑','西周从分封诸侯走到王室东迁，前841年以前的年份为推定。','xizhou',
  'zhou-event-muye zhou-event-fengjian zhou-event-luoyi zhou-event-gonghe zhou-event-quanrong zhou-event-dongqian'),
 route('先秦','诸侯争霸与变法','从春秋会盟到战国变法，追踪诸侯国之间的力量变化。','chunqiu',
  'zhou-event-kuqiu zhou-event-chengpu zhou-event-mibing zhou-event-sanwei zhou-event-shangyang zhou-event-changping zhou-event-miezhou'),
 route('秦汉','秦朝的建立与覆亡','从书同文到巨鹿之战，秦朝为何迅速走向终局？','qin',
  'qin-event-junxian qin-event-shutongwen qin-event-shaqiu qin-event-dazexiang qin-event-julu qin-event-qinwang'),
 route('秦汉','汉匈之间','从白登被围到呼韩邪单于入朝，汉匈关系经历了哪些转折？','han',
  'xihan-event-baideng xihan-event-mayi xihan-event-henan xihan-event-mobei xihan-event-huhanye'),
 route('秦汉','从新莽到东汉','王莽推行了哪些新政？昆阳之战后，刘秀如何走上帝位？','han',
  'xin-event-wangtian xin-event-bizhi xin-event-liuguan xin-event-qibing donghan-event-kunyang donghan-event-chengdi'),
 route('秦汉','汉末群雄','从黄巾起义到曹丕代汉，朝廷的权力如何落入地方强人手中？','donghan',
  'donghan-event-huangjin donghan-event-dongzhuo donghan-event-guandu donghan-event-chibi donghan-event-shanwei'),
 route('魏晋隋唐','大唐由盛转衰','从开元盛世到两京失而复得，安史之乱怎样改变了唐朝？','tang',
  'tang-event-tanglong tang-event-kaiyuan tang-event-anshi-baofa tang-event-maweiyi tang-event-shoufu tang-event-anshi-pingding'),
 route('魏晋隋唐','蜀汉的进退','失去荆州后，蜀汉为何先向东用兵，又转向北伐？','sanguo',
  'sanguo-event-jingzhou sanguo-event-chengdu sanguo-event-yiling sanguo-event-chushibiao sanguo-event-wuzhangyuan sanguo-event-mieshu'),
 route('魏晋隋唐','晋室南渡','从灭吴统一到立足江左，晋朝的政治中心为何南移？','jin',
  'jin-event-miewu jin-event-jiashi jin-event-liuyuan jin-event-yongjia jin-event-changan jin-event-dujiang'),
 route('魏晋隋唐','大隋兴亡','从统一南北到江都兵变，隋朝的局势如何一步步逆转？','sui',
  'sui-ev-581 sui-ev-589 sui-ev-canal sui-event-wagang sui-ev-goguryeo sui-ev-jiangdu'),
 route('五代宋元','五代更迭','从后梁到后周，谁在军事冲突中取得帝位？陈桥兵变又如何结束五代？','wudai',
  'wudai-ev-907 wudai-event-houtang wudai-ev-yanyun wudai-event-houhan wudai-event-houzhou wudai-ev-chenqiao'),
 route('五代宋元','北宋的内外之策','从北伐到议和，再到变法，北宋如何应对边防与财政压力？','song',
  'song-event-yongxi song-event-chanyuan song-event-qingli song-event-wanganshi'),
 route('五代宋元','南宋的战与和','靖康之变后，南宋为何在北伐与议和之间反复抉择？','song',
  'song-event-jiakang song-event-nandu song-event-yuefei song-event-shaoxing-heyi song-event-longxing song-event-kaixi'),
 route('五代宋元','从襄阳到崖山','襄阳、临安、崖山，三地如何串起宋元易代的最后十余年？','yuan',
  'yuan-ev-1273 yuan-ev-1271 yuan-ev-1276 yuan-ev-1279 song-event-wentianxiang'),
 route('明清','大明与北京','从燕王起兵到北京保卫战，北平如何成为明朝必须守住的京师？','ming',
  'ming-event-jingnan ming-event-qian-du ming-event-tumu ming-event-beijing-fangwei ming-event-duomen'),
 route('明清','海上大明','从郑和远航到月港开关，明朝如何处理海上贸易与沿海防务？','ming',
  'ming-event-zhenghe-xixia ming-event-zhenggong ming-event-taizhou ming-event-longqing-kaiguan'),
 route('明清','从后金到清','从赫图阿拉到北京，后金如何在辽东立足、改国号为清并进入关内？','qing',
  'qing-ev-1616 qing-ev-1619 qing-event-shenyang qing-event-ningyuan qing-ev-1636 qing-ev-1644'),
 route('明清','晚清变局','从虎门销烟到宣统退位，战争与变法如何交织？','qing',
  'qing-ev-1839 qing-event-yapian qing-ev-1842 qing-ev-1895 qing-ev-1898 qing-ev-1912')
]
export const periods=[...new Set(topics.map(t=>t.period))]
export function chapters(topic:Topic,events:Entity[],bios:Entity[]=[]){
 return topic.keys.map(id=>(id.startsWith('bio:')?bios:events).find(e=>e.id===id)).filter((e):e is Entity=>!!e)
}
export function topicURL(href:string,topic:Topic,step:number){
 const url=new URL(href)
 url.search=''
 url.hash=new URLSearchParams({topic:topic.slug??topic.keys[0],chapter:String(step+1)}).toString()
 return url.href
}
export function linkedTopic(hash:string){
 const params=new URLSearchParams(hash.slice(1))
 const topic=topics.find(t=>(t.slug??t.keys[0])===params.get('topic'))
 if(!topic)return
 const step=Number(params.get('chapter'))-1
 return {topic,step:Number.isInteger(step)&&step>=0&&step<topic.keys.length?step:0}
}
