import type {Entity,HistoricalEvent} from '../src/history.ts'

// Topic chapters, archive drawers and cards all read the same projected records.
// Keep the source snapshots intact. Only replace long-form fields when they
// repeat the disputed account or conflict with the revised summary.
type Revision=[key:string,summary:string,title?:string]
const revisions:Revision[]=[
 ['qin-event-dazexiang','陈胜、吴广等人在大泽乡起兵。《史记》记载，戍卒因大雨误期，担心被处死。秦代不同徭役、戍役的误期处罚不能一概而论。'],
 ['qin-event-qinwang','刘邦率军进入关中，秦王子婴在轵道旁向刘邦投降，秦朝灭亡。刘邦此时尚未受封为汉王。','秦亡·子婴向刘邦出降'],
 ['xihan-event-baideng','汉高祖刘邦亲征，被匈奴军围困于白登。汉廷此后采取和亲等措施缓和边境冲突。'],
 ['xihan-event-huhanye','汉宣帝甘露三年（前51），匈奴呼韩邪单于入朝，在甘泉宫拜见汉宣帝。西域都护早在前60年就已设置。','呼韩邪单于入朝'],
 ['xin-event-bizhi','王莽多次改币。始建国二年（10），新朝推行宝货制，将不同材质的货币分为二十八品。大泉五十在新朝建立前就已发行。','王莽推行宝货制'],
 ['xin-event-qibing','17年，王匡、王凤等率饥民在绿林山起兵。次年，樊崇在莒县起兵，其部后来称为赤眉军。','绿林军起兵'],
 ['donghan-event-kunyang','更始军坚守昆阳，刘秀出城调集援兵，与城内守军内外夹击，击败新朝大军。此战削弱了王莽政权的军事力量。'],
 ['donghan-event-huangjin','张角等以太平道组织起义。原定计划泄露后，起义提前发动，各地相继响应，起义者以黄巾为标志。'],
 ['donghan-event-guandu','曹操在官渡与袁绍相持，袭击乌巢粮屯，击败袁绍主力。此后又经过数年征战，曹操才逐步平定北方。'],
 ['tang-event-kaiyuan','唐玄宗于713年末改元开元。开元年间，他先后任用姚崇、宋璟等人整顿吏治，社会经济发展，长安商旅云集。','开元盛世的开端'],
 ['tang-event-anshi-baofa','天宝十四载（755），安禄山在范阳起兵。叛军先后攻陷洛阳和长安，长安失守已是次年。'],
 ['tang-event-maweiyi','唐玄宗离开长安西行，禁军在马嵬驿杀死杨国忠，迫使玄宗赐死杨贵妃。太子李亨随后北上，在灵武即位。'],
 ['tang-event-anshi-pingding','史朝义兵败自缢，始于755年的安史之乱告终。唐廷任命部分降将为节度使，河北藩镇此后长期保持较强的独立性。'],
 ['tang-event-xuanwu','武德九年六月初四，李世民在玄武门设伏，射杀太子李建成，尉迟敬德杀死齐王李元吉。李世民随后被立为太子。'],
 ['tang-event-suiyang','张巡、许远等坚守睢阳，牵制南下的叛军。城破后，张巡、许远先后被杀。'],
 ['sanguo-event-jingzhou','建安二十四年，关羽北攻襄樊，吕蒙袭取江陵等地。关羽退走麦城，随后被俘遇害。刘备失去了此前控制的荆州地区。'],
 ['sanguo-event-chushibiao','诸葛亮北驻汉中前，向刘禅呈上《出师表》，劝他广开言路、亲近贤臣，并说明北伐志向。次年，诸葛亮首次出祁山。','诸葛亮上《出师表》、进驻汉中'],
 ['sanguo-event-wuzhangyuan','诸葛亮率军出斜谷，在五丈原一带与司马懿相持百余日。诸葛亮病逝于军中，蜀军随后撤退。'],
 ['sanguo-event-mieshu','魏军分路攻蜀，姜维在剑阁阻挡钟会。邓艾从阴平进军，在绵竹击败诸葛瞻，进逼成都。刘禅出降，蜀汉灭亡。'],
 ['jin-event-jiashi','贾皇后联合楚王司马玮等人诛杀辅政的杨骏。此后汝南王司马亮、卫瓘和司马玮相继被杀，西晋朝廷陷入权力争夺。'],
 ['jin-event-liuyuan','刘渊在左国城称汉王，建立国号为汉的政权。后来刘曜改国号为赵，史家常将这一政权称为汉赵或前赵。'],
 ['jin-event-yongjia','汉赵军攻陷洛阳，晋怀帝被俘，史称永嘉之乱。西晋仍在长安延续，直至316年晋愍帝出降。'],
 ['jin-event-dujiang','西晋覆亡后，司马睿于317年在建康称晋王，次年称帝，史称晋元帝。','司马睿在建康称晋王'],
 ['jin-event-huanyuan','桓玄迫使晋安帝禅位，在建康称帝，国号楚。次年刘裕等起兵讨伐桓玄，东晋政权得以恢复。'],
 ['sui-ev-581','杨坚接受北周静帝禅让，在长安称帝，国号隋，改元开皇。此时南方仍由陈朝统治。'],
 ['sui-ev-589','隋军分路渡江，攻入建康，俘获陈后主。陈朝灭亡，南北长期分裂的局面结束。'],
 ['sui-ev-canal','605年，隋炀帝下令开通通济渠、整修邗沟。此后又开凿永济渠、江南河等，逐步把南北水道连成运河体系。','隋炀帝开通通济渠'],
 ['sui-event-wagang','翟让在瓦岗一带聚众起兵。李密后来加入，617年瓦岗军攻取兴洛仓，开仓放粮，队伍迅速壮大。'],
 ['sui-ev-goguryeo','612年至614年，隋炀帝连续三年出兵高句丽。大规模征兵和转运粮草加重了民众负担，此前已经出现的各地反抗进一步扩大。','隋炀帝三征高句丽的开端'],
 ['wudai-event-houtang','李存勖在魏州称帝，国号唐，史称后唐。同年后唐军攻入汴州，后梁灭亡。'],
 ['wudai-ev-yanyun','石敬瑭为争取契丹援助，答应割让燕云十六州，并每年输送绢帛。得到契丹支持后，他于936年建立后晋。','石敬瑭承诺割让燕云十六州'],
 ['wudai-event-houzhou','950年，后汉隐帝诛杀重臣，郭威起兵。次年，郭威在开封称帝，国号周，史称后周。'],
 ['wudai-ev-chenqiao','赵匡胤率后周禁军出征，在陈桥驿被部下拥立。大军回师开封，后周恭帝退位，北宋建立。五代至此结束，其他割据政权仍然存在。'],
 ['song-event-chenqiao','后周将领赵匡胤在陈桥驿被部下拥立，随即回师开封。后周恭帝退位，赵匡胤建立宋朝。'],
 ['song-event-yongxi','宋太宗派兵分三路北伐，试图收复燕云地区。东路军在岐沟关战败，西路军随后撤退，杨业被俘后身亡。'],
 ['song-event-chanyuan','宋景德元年十二月（公历1005年初），宋辽达成澶渊之盟。双方约为兄弟之国，宋每年向辽交付白银十万两、绢二十万匹。'],
 ['song-event-qingli','1043年，范仲淹向宋仁宗上《答手诏条陈十事》，主张整顿吏治、改革选官。到1045年，范仲淹等相继离开朝廷，多项措施被撤销。'],
 ['song-event-wanganshi','1069年，宋神宗任用王安石主持变法，青苗法等开始推行。保甲法、募役法等在随后几年陆续实施。','王安石开始变法'],
 ['song-event-nandu','康王赵构在南京应天府（今河南商丘一带）即位，改元建炎，南宋开始。此后朝廷几经迁徙，才在临安（今杭州）安定下来。','赵构在应天府即位'],
 ['song-event-yuefei','1140年，岳飞率军北伐，岳家军在郾城、颍昌等地击败金军。此后，岳飞奉命班师。','岳家军在郾城、颍昌获胜'],
 ['song-event-shaoxing-heyi','1141年宋金达成和议，次年完成誓书等手续。宋向金称臣，双方以淮水中流至大散关一线为界，宋每年向金缴纳银二十五万两、绢二十五万匹。'],
 ['song-event-longxing','1163年，宋孝宗任命张浚主持北伐，宋军先胜后在符离溃败。宋金于次年达成隆兴和议。'],
 ['song-event-kaixi','1206年，韩侂胄主持北伐，宋军多路受挫。1207年韩侂胄被杀，次年宋金达成嘉定和议。'],
 ['yuan-ev-1273','1267年，蒙古军开始在襄阳外围筑堡，逐步切断援路。1273年，元军攻破樊城，襄阳守将吕文焕出降。','襄樊之战·蒙古军开始围困襄阳'],
 ['yuan-ev-1271','忽必烈颁布建国号诏，取《易经》“大哉乾元”之意，定国号为大元。此时南宋仍控制江南大片地区。'],
 ['yuan-ev-1276','元军逼近临安，谢太皇太后代表宋恭帝向元军请降。部分南宋大臣护送皇子南下，继续抵抗。'],
 ['yuan-ev-1279','元军在崖山击败宋军，陆秀夫背负幼帝赵昺投海，南宋灭亡。'],
 ['song-event-wentianxiang','文天祥于1278年被元军俘获，后押往大都。南宋覆亡后，他仍拒绝降元，于1283年初在大都就义。'],
 ['yuan-event-diaoyu','蒙古大汗蒙哥率军围攻合州钓鱼城，王坚、张珏等率军固守。蒙哥在围城期间去世，蒙古军撤围。'],
 ['ming-event-jingnan','1399年，燕王朱棣以“靖难”为名在北平起兵。1402年，燕军进入南京，朱棣即位。'],
 ['ming-event-tumu','明英宗朱祁镇亲征瓦剌，回师途中明军在土木堡溃败，英宗被俘。明廷随即面临北京防务和皇位继承两重危机。'],
 ['ming-event-duomen','景泰帝病重时，石亨、徐有贞等迎太上皇朱祁镇复位。朱祁镇改元天顺，史称夺门之变。'],
 ['ming-event-zhenghe-xixia','1405年，明成祖派郑和等率船队首次下西洋。前六次远航在永乐年间，第七次由明宣宗下令，船队于1433年返航。','郑和首次下西洋'],
 ['ming-event-zhenggong','日本大内氏、细川氏分别派遣的使团在宁波因朝贡资格和接待次序发生冲突，暴力冲突随后波及绍兴等地。'],
 ['ming-event-taizhou','戚继光率军在浙江台州一带接连取胜。此后他又转战福建等地，东南沿海的抗倭战争仍在继续。'],
 ['ming-event-longqing-kaiguan','明廷放宽海禁，准许民间商船从福建月港领引出海，与指定地区贸易。对日贸易等仍受限制。'],
 ['ming-event-zhangjuzheng','万历元年（1573），张居正推行考成法，督促各级官员按期办事。清丈田亩、推广一条鞭法等措施在此后陆续展开。'],
 ['ming-event-hu-weiyong','朱元璋以谋反罪诛杀胡惟庸，废中书省和丞相，由皇帝直接统辖六部。案件此后又牵连多人。'],
 ['ming-event-fengyang-qibing','1352年，朱元璋到濠州投奔郭子兴，加入红巾军。此时他尚未独立领兵。','朱元璋在濠州投军'],
 ['qing-ev-1619','明军分四路进攻后金。努尔哈赤集中兵力，先后击败杜松、马林、刘綎所部，李如柏一路撤回。'],
 ['qing-event-ningyuan','袁崇焕等率军据守宁远，击退后金军。努尔哈赤同年病逝，不能据此断定其死因是宁远之战中的炮伤。'],
 ['qing-ev-1636','皇太极于1635年下令统一使用“满洲”这一族称。次年，他在盛京称帝，改国号为大清，改元崇德。'],
 ['qing-ev-1644','多尔衮率清军入关，与吴三桂合兵击败李自成军。顺治帝随后从盛京移驻北京，清廷以北京为都，南方战事仍在继续。'],
 ['qing-ev-1669','康熙帝于1667年亲政，1669年拘捕辅政大臣鳌拜，进一步掌握朝政。','康熙帝拘捕鳌拜'],
 ['qing-ev-1839','林则徐奉命赴广东禁烟，在虎门组织销毁收缴的鸦片。销烟采用海水浸化等方法，历时二十余天。'],
 ['qing-event-yapian','1840年，英国派远征军侵华，鸦片战争爆发。战争延续至1842年，清政府战败，被迫签订《南京条约》。','鸦片战争爆发'],
 ['qing-ev-1895','1894年，中日甲午战争爆发。次年，北洋舰队在威海卫之战中覆没，清政府被迫签订《马关条约》，割地赔款。','甲午战争爆发'],
 ['qing-ev-1898','光绪帝颁布诏书推行变法。约百日后，慈禧太后发动政变，光绪帝被囚，谭嗣同等六人遇害，大部分新政被废除。'],
 ['bio:jin-emp-simayi:3','371年，桓温以皇嗣血统等问题为由推动废立。司马奕被废后先降为东海王，次年又降为海西公。','司马奕被废为东海王'],
 ['bio:tang-emp-ruizong:2','唐中宗去世后，李隆基与太平公主联手发动政变，韦后等人被杀。少帝李重茂让位，唐睿宗李旦复位。','唐隆政变后复位'],
 ['bio:song-emp-huizong:6','宣和七年十二月，金军南下，宋徽宗传位给太子赵桓，即宋钦宗。年表按宣和七年标为1125年，传位时公历已进入1126年。','宋徽宗传位给赵桓'],
 ['bio:song-emp-renzong:2','刘太后去世，宋仁宗亲政。仁宗得知生母为已故的李宸妃，追尊她为皇太后。'],
 ['xin-event-liuguan','始建国二年（10），王莽推行六筦，涉及盐、铁、酒、铸钱、山泽物产征税以及平抑物价和赊贷等事务。','新朝推行六筦']
]

const details:Record<string,[string,string]>={
 'jin-event-yongjia':['晋怀帝在位时，洛阳陷入粮食短缺和兵力不足的困境。汉赵军攻入洛阳，焚毁宫室，俘获晋怀帝。','洛阳陷落加速了人口南迁。晋室后来又在长安拥立晋愍帝。'],
 'jin-event-dujiang':['司马睿早在西晋末年就已镇守江东。在王导等人协助下，他争取江东士族支持，接纳南来的北方人士。','317年称晋王和318年称帝是先后两个节点。建康成为东晋的政治中心。'],
 'song-event-nandu':['金军俘获徽、钦二帝后，康王赵构在应天府即位。朝廷先后辗转扬州、杭州、越州等地，一度避至海上。','南宋朝廷在临安逐渐稳定下来。金宋边界此后又经历多年战争与谈判才得以划定。'],
 'song-event-chanyuan':['1004年，辽军深入宋境。寇准等力主亲征，宋真宗抵达澶州。两国遣使议和，订立盟约。','盟约规定了每年交付的银两与绢匹数量。此后宋辽边境长期保持相对稳定，互市往来发展。'],
 'yuan-ev-1279':['元将张弘范率军进攻崖山，张世杰以船阵护卫南宋朝廷。元军封锁水道，宋军补给困难，船阵最终被攻破。','南宋最后的海上朝廷覆亡。史籍有大量军民溺亡的记载，具体人数难以核定。'],
 'qing-event-ningyuan':['后金军进攻宁远时，守军凭借城墙、火炮和其他守城器械抵御进攻。后金撤军，宁远得以保全。','努尔哈赤数月后去世。关于他是否在攻城期间受伤，史料说法不一。'],
 'qing-ev-1669':['鳌拜是顺治帝留下的四位辅政大臣之一。康熙亲政后，鳌拜仍掌握相当大的权力，最终被拘捕、议罪。','康熙帝保留了鳌拜的性命，将其拘禁。此事强化了皇帝对朝政的控制。'],
 'qing-ev-1644':['清军入关后进占北京。顺治帝从盛京移驻北京，并在北京举行登极大典。他早在1643年就已在盛京即位。','北京成为清朝都城。清军此后仍与大顺军、南明各政权等长期作战。'],
 'ming-event-longqing-kaiguan':['福建巡抚涂泽民奏请准许民间出海贸易。商人须按规定领引，从月港出发，前往获准通商的地区。','月港对外贸易发展，丝绸、瓷器等商品外销，海外白银经海路流入。开放贸易仍有地域与航线限制。'],
 'xin-event-bizhi':['宝货制按金、银、龟、贝、钱等划分品级，并规定不同的兑换比价。新朝此前已废止五铢钱，改用新币。','币制频繁变更，品级和比价繁复，给民间交易带来困难。'],
 'xihan-event-huhanye':['匈奴内部发生单于争位。呼韩邪单于在与郅支单于的斗争中失利，转而寻求汉朝支持。汉宣帝在甘泉宫接见他，给予赏赐。','汉匈双方通过朝见、赏赐等方式重建关系。郑吉出任西域都护是更早的另一件事。'],
 'xin-event-liuguan':['《汉书·王莽传》将“初设六筦之令”记在始建国二年。由官府经营盐、铁、酒等业务，并对采集山泽物产者征税，市官还负责平抑物价和贷款。','六筦扩大了官府对生产和流通的干预。'],
 'yuan-ev-1276':['元军抵达临安城外后，宋廷派人奉表请降。伯颜接收府库、图籍，宋恭帝和部分宗室、官员随后被送往北方。','赵昰和赵昺先后在南方被拥立。直到1279年崖山海战，南宋才最终覆亡。'],
 'yuan-event-diaoyu':['王坚、张珏等依托山城地势坚守合州钓鱼城。蒙哥去世的具体原因有不同记载，不能仅凭围城期间去世断定死因。','蒙古军撤围。此后忽必烈与阿里不哥展开汗位之争。'],
 'song-event-yuefei':['岳飞自德安府出师，分兵进取中原。郾城之战后，岳家军又在颍昌迎击金军。史籍对北伐最远抵达的地点、催促班师的细节有不同记载。','宋军随后撤回，宋金战局再度转向议和。'],
 'song-event-shaoxing-heyi':['绍兴十一年，宋金谈判涉及边界、君臣名分和每年支付的财物。东段以淮水中流为界，西段至大散关。银以两计，绢以匹计。','和议暂时稳定了宋金之间的边界。后来两国又发生战争，相关条款也随之调整。'],
 'qing-ev-1636':['天聪九年，皇太极下令使用满洲族称。天聪十年四月，皇太极在盛京举行称帝仪式，改国号为大清，改元崇德。','族称和国号的变更分属两个年份。清廷此后仍以盛京为都，直至1644年迁都北京。'],
 'ming-event-taizhou':['戚继光在台州各地调动军队，采取伏击、追击等战术，对付分散登陆的倭寇，取得多次胜利。','浙江沿海局势有所缓解，福建、广东等地仍有倭患。'],
 'ming-event-zhenghe-xixia':['郑和、王景弘等奉命率船队出海。明仁宗即位后远航一度暂停，至宣德年间，明宣宗下令再次派遣船队。','多次航行加强了明朝与东南亚、印度洋沿岸的往来，部分船队远至东非。']
}
const sources:Record<string,string>={
 'xin-event-liuguan':'https://zh.wikisource.org/zh-hans/漢書/卷099中',
 'xin-event-qibing':'https://www.neixiang.gov.cn/rwnx/jxqy/2015-03-16/7042.html',
 'xihan-event-huhanye':'https://www.zytzb.gov.cn/zytzb/2026-03/18/article_2026031814300364111.shtml',
 'bio:jin-emp-simayi:3':'https://zh.wikisource.org/zh-hans/晉書/卷008',
 'bio:song-emp-renzong:2':'https://www.chinese-classics.org/read/history/song-shi/song-shi-242',
 'song-event-chanyuan':'https://www.neac.gov.cn/seac/c103391/202306/1165624.shtml',
 'song-event-shaoxing-heyi':'https://www.hzzx.gov.cn/hzzx/content/2010-10/26/content_5139785.htm',
 'song-event-yuefei':'https://mzj.xuchang.gov.cn/decqgdmpc/20190617/70fd7c2f-c95d-46dc-a2f8-9055396befd4.html',
 'yuan-event-diaoyu':'https://dfz.cq.gov.cn/zqlswh/rwby_417819/202311/t20231102_12510535.html',
 'ming-event-longqing-kaiguan':'https://jtyst.fj.gov.cn/zwgk/jtyw/mtsy/202601/t20260113_7074297.htm',
 'ming-event-zhenghe-xixia':'https://dfz.nanjing.gov.cn/gzdt/202505/t20250515_5562847.html',
 'qing-ev-1636':'https://zrzyj.shenyang.gov.cn/files/ueditor/GTZYJ/jsp/upload/file/20190103/1546504257947058044.pdf#page=42'
}
const exclude:Record<string,string[]>={
 'xihan-event-huhanye':['郑吉'],'xin-event-qibing':['樊崇'],'qing-ev-1636':['林丹汗'],
 'yuan-ev-1276':['贾似道'],'yuan-event-diaoyu':['忽必烈','余玠'],'ming-event-zhenghe-xixia':['朱高炽'],
 'wudai-ev-907':['唐昭宗','蒋玄晖'],'wudai-event-houzhou':['刘承祐','史弘肇']
}
export function reviewTopics(get:(id:string)=>Entity,cite:(r:Entity,url:string)=>void){
 for(const [key,description,title] of revisions){
  const row=get(key.startsWith('bio:')?key:'event:'+key)
  row.description=description
  if(title)row.title=title
  if(details[key])[row.raw.narrative,row.raw.impact]=details[key]
  if(sources[key])cite(row,sources[key])
 }
 Object.assign(get('event:xin-event-liuguan'),{year:10,rawDate:'10'})
 // Keep the reign-year index but do not offer it as an exact Gregorian quiz answer.
 get('bio:song-emp-huizong:6').rawDate='宣和七年十二月（公历1126年初）'
 for(const [key,names] of Object.entries(exclude)){
  const row=get('event:'+key) as HistoricalEvent
  row.raw.participants=(row.raw.participants as string[]).filter(n=>!names.includes(n))
  row.personIds=row.personIds.filter(id=>!['person:xin-p-fanchong','person:yuan-emp-shizu','person:ming-emperor-renzong'].includes(id))
 }
}
