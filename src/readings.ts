import type {Entity,Emperor} from './history.ts'

const source={title:'辛亥革命博物院 · 辛亥革命年表',url:'https://720.1911museum.cn/list_30.html'}
const entries=[
 ['1894-11-24','兴中会成立','兴中会在檀香山成立。'],
 ['1895-02-21','兴中会设立香港总部','孙中山、杨衢云等人在香港组织兴中会总部。'],
 ['1896-10-11','孙中山伦敦蒙难','孙中山在伦敦被清政府驻英公使馆拘禁，十二天后获释。'],
 ['1900-10-06','惠州起义','兴中会在惠州发动起义。'],
 ['1901-09-07','签订《辛丑条约》','清政府与包括德国、英国、法国和俄国在内的十一国签约。'],
 ['1902-04-27','中国教育会成立','蔡元培等人发起的中国教育会在上海成立。'],
 ['1905-07-30','东京筹建同盟会','孙中山、黄兴等人在东京召集留学生和华侨，商议筹建中国同盟会。'],
 ['1910-10-03','《民立报》创刊','《民立报》在上海出版创刊号。'],
 ['1911-01-30','文学社成立','振武学社改名为文学社，蒋翊武出任社长。'],
 ['1911-04-27','黄花岗起义','黄兴等人在广州发动起义，史称黄花岗起义。'],
 ['1911-05-08','皇族内阁成立','清政府组建皇族内阁，庆亲王奕劻任总理大臣。'],
 ['1911-10-30','昆明重九起义','昆明爆发重九起义。'],
 ['1911-11-09','广东宣布独立','广东宣布独立，组建军政府。'],
 ['1911-12-04','各省推举议和代表','各省代表会议推举伍廷芳为代表，与袁世凯方面议和。'],
 ['1911-12-05','清廷任命议和大臣','清廷任命袁世凯为议和全权大臣，次日袁世凯派唐绍仪南下。'],
 ['1911-12-18','南北和谈在上海开始','南北双方的代表在上海南京路的议事厅开始和谈。']
]
export const datedEvents:Entity[]=entries.map(([rawDate,title,description])=>({
 id:'event:calendar-'+rawDate,rawDate,year:Number(rawDate.slice(0,4)),scope:'qing',dynastyId:'dynasty:qing',
 title,description,origin:source.title,sourceIds:[],raw:{references:[source]}
}))

export function dayKey(date:Date){
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
}
export function dailyPick(roster:Emperor[],events:Entity[],key:number){
 const mmdd=new Date(key*86400000).toISOString().slice(5,10)
 const dated=events.filter(e=>/^\d{4}-\d\d-\d\d$/.test(e.rawDate??'')&&!e.approx)
 const order=(e:Entity)=>e.rawDate!.slice(5)
 dated.sort((a,b)=>order(a).localeCompare(order(b)))
 const event=dated.find(e=>order(e)>=mmdd)??dated[0]
 return {ruler:roster[((key%roster.length)+roster.length)%roster.length],event,today:!!event&&order(event)===mmdd}
}

export const topics=[
 {title:'大唐由盛转衰',intro:'从开元到两京陷落，长安经历了什么？',art:'panorama',scope:'tang',keys:['tanglong','kaiyuan','anshi-baofa','maweiyi','shoufu','anshi-pingding']},
 {title:'秦朝的建立与覆亡',intro:'统一之后，秦朝怎样走到巨鹿之战？',art:'ranges/qin',scope:'qin',keys:['junxian','shutongwen','shaqiu','julu','qinwang']},
 {title:'大明与北京',intro:'从迁都到守城，北京如何改变明朝的命运？',art:'ranges/ming',scope:'ming',keys:['jingnan','qian-du','tumu','beijing-fangwei','duomen']}
]
export function chapters(topic:typeof topics[number],events:Entity[]){
 return topic.keys.map(k=>events.find(e=>e.id==='event:'+topic.scope+'-event-'+k)).filter((e):e is Entity=>!!e)
}
