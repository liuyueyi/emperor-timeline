// Succession, hypotheses and explicit relationships are distinct.
const book=(v:number)=>'https://zh.wikisource.org/zh-hans/史記/卷'+String(v).padStart(3,'0')
const annals='https://zh.wikisource.org/zh-hans/春秋左氏傳'
const yue='https://www.fdgwz.org.cn/Web/Show/525'
const tables='https://upload.wikimedia.org/wikipedia/commons/9/9d/NLC892-GBZX0301012181-286927_春秋滕薛杞越莒邨許七國統表_六卷_第1冊.pdf'
const notes:Record<string,[string,string]>={}
function record(names:string,url:string,note:string){
 for(const n of names.split(' '))notes[n]=[note,url]
}
record('燕桓公 燕宣公 燕昭公 燕武公 燕文公',book(34),'《燕召公世家》列襄、桓、宣、昭、武、文各公先后，未逐代指明亲属。这里保留传承顺序。')
record('燕悼公 燕共公 燕平公 燕简公',book(34),'惠公出奔后，《燕召公世家》接记悼、共、平、简诸公，未注明各人父名。')
record('燕孝公 姬戴 燕闵公 姬载 燕桓公（后）',book(34),'《燕召公世家》另列献公，湣、厘等称号也有异文。诸侯年表和世家无法逐代确证父子。')
record('子之',book(34),'《燕召公世家》载子之与苏秦两家结亲，未说明婚配双方。燕王哙让政是政治关系。')
record('子游（宋）','https://www.shidianguji.com/zh/book/SK0409/chapter/1l9uatq76h0rq','《春秋分记》所辑世谱列公子游为湣公之子。《宋微子世家》仅称公子游，另有堂弟说，暂不据此确定父子。')
record('错枝 无余',yue,'《竹书纪年》与《史记》传本对翳死后的人名、次序记载不同。初无余为诸咎之子是一种推断，错枝的身份也有异说。')
record('无颛 无疆',yue,'《越王句践世家》记无疆为王之侯之子。董珊考订王之侯即无颛，另有异说。')
record('魏驹','https://www.shidianguji.com/book/SK0815/chapter/1l9hxlr083wnj','《尚史》系魏驹于魏曼多之下。魏驹与魏斯之间是否另有一代，传本有异。')
record('姬瑕（卫）','https://zh.wikipedia.org/wiki/衛文公','公子瑕与卫成公同为文公之子。元咺扶立公子瑕，二人是君臣关系。')
record('般师',annals+'/哀公','《左传》哀公篇明载般师为卫襄公之孙。此处直接连接祖孙，中间一代不作推定。')
record('中山成公','https://www.thepaper.cn/newsDetail_forward_19631040','中山王厝方壶铭文称桓为祖、成为考。依此列桓公、成公、王厝三代，具体在位年仍从约数。')
record('杞成公 杞德公 姒姑容',tables,'图从《春秋七国统表》卷一，成公、桓公为德公之子，桓公是成公之弟。《陈杞世家》不列成公，称桓公为德公之弟。')
record('姜郑',annals+'/隱公','《左传》隐公十一年记许叔及大夫百里，后世年表另列姜郑。不可将许叔与许庄公的兄弟关系移给姜郑。')
record('季佗',annals+'/文公','《左传》文公十八年记莒纪公生太子仆、季佗，纪公偏爱季佗，引发继承危机。')
record('莒朱',tables,'《春秋七国统表》列渠丘公名朱，又记有把渠丘公与季佗视作一人的说法。此处依异人分列，两人父系不互相套用。')
record('姬宏 姬原 姬宁（滕） 姬结 姬虞毋',tables,'据《春秋七国统表》卷一，成公原为文公之子，悼公宁、顷公结、隐公虞母依次父子相承。此处从后世辑谱，虞母又作虞毋。')
record('任定 任比','https://upload.wikimedia.org/wikipedia/commons/0/02/NLC892-411999020694-25309_春秋左傳類解_第4冊.pdf#page=93','《春秋左传类解》卷七与《春秋七国统表》列薛襄公为献公之子，薛伯比为襄公之子。图依两书所辑。')
record('任夷',tables+'#page=18','《春秋七国统表》并录两说。依《大纪》，惠公是薛伯比之子。依《帝王姓系谱》，他与比同为薛襄公之子。')
export function kinEvidence(name:string){return notes[name]}
