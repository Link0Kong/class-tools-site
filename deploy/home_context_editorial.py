"""Editorial selection rules for the existing workbench channel."""

import re
from collections import Counter
from difflib import SequenceMatcher
from urllib.parse import quote

TARGETS = {"FUN": 35, "POETRY": 25, "ENGLISH_SENTENCE": 20,
           "ENGLISH_QUOTE": 10, "INTERACTION": 5, "NEWS": 5}
REVIEW_VERSION = "editorial-20261201-v2"
EDITORIAL_LIMITS = {"english_words": 14, "english_text": 80, "english_caption": 24, "chinese_work": 30}
WINDOW_MINUTES = 240
WINDOW_TARGET = 20
CHINESE_TARGET = 16
COOLDOWN_HOURS = 24
WINDOW_SHARES = {"work": 20, "poetry": 22, "fun": 25, "english_sentence": 15,
                 "english_quote": 9, "interaction": 9}
ENGLISH_WORD = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)*|[0-9]+")
# Remove an entry from the catalog to withdraw it. The live batch is
# checked against the reviewed catalog after a deployment.
# kind | text | [translation or original] | [credit | source] | topic | semantic key | review note
# URLs identify the source edition. The quote locates the passage in that edition.
CATALOG = r"""
FUN|文件名多一个“最终”，离真正的最终可能还差一版。|记录|版本命名的反差|版本命名的反差
FUN|自动铅笔最短的那一截芯，通常写得最倔强。|器物|文具细节|文具细节
FUN|同一段路，踩着歌的节拍走，会走出另一个速度。|音乐|音乐与步伐|音乐与步伐
FUN|抽屉里有三把尺，画直线时最近的还是纸边。|器物|工具使用的反差|工具使用的反差
FUN|翻到借书卡背面，读者的笔迹比出版年份更显年代。|阅读|旧书的痕迹|旧书的痕迹
FUN|课桌上的橡皮屑，聚起来像一张缩小的岛屿地图。|手作|校园物件的形状|校园物件的形状
FUN|拍黑板时，反光总有本事占住最想拍的那一角。|光影|拍照的具体困难|拍照的具体困难
FUN|宿舍楼的门牌只差一个数字，门后的歌单可以差十年。|音乐|空间相邻与品味差异|空间相邻与品味差异
FUN|一张便签贴歪了，旁边那张也很容易跟着歪。|绘画|排列中的视觉参照|排列中的视觉参照
FUN|拉链咬住书包布边时，单手操作就成了双人项目。|器物|日常小故障|日常小故障
FUN|最像真实纸张的电子笔记，往往也最舍不得涂改。|记录|数字工具中的纸笔习惯|数字工具中的纸笔习惯
FUN|校园广播试音时的那声“喂”，通常比节目更准时。|听觉|校园声音的轻幽默|校园声音的轻幽默
FUN|相册搜索能找到一张试卷，却未必找得到当初要拍的那道题。|记录|检索与细节|检索与细节
FUN|借完书才发现，书脊上的编号比书名更容易忘。|阅读|图书馆现场|图书馆现场
INTERACTION|如果图书馆有一排只凭封面猜书名的书，你想抽哪一本？|阅读|具体的想象题|具体的想象题
INTERACTION|哪样不起眼的文具，做成放大十倍的雕塑会最好看？|器物|换尺度观察|换尺度观察
INTERACTION|如果一条校内小路可以换个名字，你会用什么来命名？|城市|熟悉场景的想象|熟悉场景的想象
POETRY|行到水穷处，坐看云起时。|王维《终南别业》|終南別業|山水|山行转为静观|山行转为静观
POETRY|山随平野尽，江入大荒流。|李白《渡荆门送别》|渡荊門送別|山水|视野随舟打开|视野随舟打开
POETRY|随风潜入夜，润物细无声。|杜甫《春夜喜雨》|春夜喜雨|夜声|细雨的动作和声音|细雨的动作和声音
POETRY|日出江花红胜火，春来江水绿如蓝。|白居易《忆江南》|憶江南_(白居易)|色彩|两种色彩并置|两种色彩并置
POETRY|潮平两岸阔，风正一帆悬。|王湾《次北固山下》|次北固山下|水面|江面与船帆构成一景|江面与船帆构成一景
POETRY|绿树村边合，青山郭外斜。|孟浩然《过故人庄》|過故人莊|山水|村边与城外有层次|村边与城外有层次
POETRY|荷风送香气，竹露滴清响。|孟浩然《夏日南亭怀辛大》|夏日南亭懷辛大|感官|嗅觉与听觉并置|嗅觉与听觉并置
POETRY|天街小雨润如酥，草色遥看近却无。|韩愈《早春呈水部张十八员外》|早春呈水部張十八員外|观察|远近观察的变化|远近观察的变化
POETRY|接天莲叶无穷碧，映日荷花别样红。|杨万里《晓出净慈寺送林子方》|曉出淨慈寺送林子方|色彩|开阔水面与明亮花色|开阔水面与明亮花色
POETRY|青箬笠，绿蓑衣，斜风细雨不须归。|张志和《渔歌子》|漁歌子_(張志和)|夜泊|完整的人物场景|完整的人物场景
FUN|地铁报到站名时，车窗恰好把站名倒着念了一遍。|通勤|车窗映字|玻璃里的反字
FUN|楼道里的声控灯，比屋里的人先听见钥匙响。|居住|钥匙亮灯|由声音写归家
FUN|火锅里最安静的那块豆腐，夹起来最考验手艺。|餐桌|豆腐难夹|具体食物和动作
FUN|一张纸要叠到塞不进信封，才暴露出它也有厚度。|手作|纸厚叠加|薄与厚的尺度变化
FUN|雨伞在店门口站成一排，滴水的速度各不相同。|街道|伞排滴水|雨后共同场景
FUN|地图上最短的线，到了石板路上要多算几个台阶。|出行|地图忽略高差|纸面距离与脚下差别
FUN|电风扇关掉以后，叶片还把最后一点风分了几次送完。|器物|风扇余转|观察惯性
FUN|烤面包机弹起时，厨房里总有东西比人先吃一惊。|厨房|吐司弹跳|轻微的惊讶
FUN|倒过来的空杯子，在水盆里还藏着一口空气。|科学|反杯困气|易懂的桌边实验
FUN|拼图缺掉的一小块，往往是整幅画里最显眼的一块。|手作|拼图留白|缺失反而变显眼
FUN|把桌子挪开，地板上就多了一块从没晒过太阳的地方。|居住|家具日晒印|房间有可见的时间痕迹
FUN|车一拐弯，十几位乘客一起把肩膀朝同一边借了一下。|通勤|转弯倾身|公共空间的短暂同步
FUN|一串风铃挂得太靠墙，响声里就掺了一下敲门。|听觉|风铃碰墙|把两个声音联在一起
FUN|水果摊熄灯以后，电子秤还举着两个绿色的零。|街道|秤的零|具体夜市收摊画面
FUN|撕胶带的时候，图书馆会突然显得比平时安静。|听觉|静处胶带声|安静放大动静
FUN|揉过的纸再摊平，折痕比原来的字还抢眼。|手作|折痕压字|使用造成的新纹理
FUN|玻璃瓶灌进不同高度的水，厨房就有了几根不一样的音符。|科学|水瓶音高|声响可被辨认
FUN|长得最规整的一块冰，往往最先在杯口卡住。|餐桌|方冰卡杯|形状与器具不合拍
FUN|往空盒里塞一张纸，快递箱就从鼓变成了闷鼓。|听觉|纸箱消音|材料改变声音
FUN|窗帘留一条细缝，光也会在地板上画一条很长的线。|居住|窗帘投光|室内光影
FUN|刻度到头的卷尺，收回去时比伸出来时有主意。|器物|卷尺回弹|工具手感的反差
FUN|橘子皮留在手上的气味，比橘子本身留得久。|感官|橘皮余香|味觉之外的记忆
FUN|泡沫破掉以后，洗碗水一下子显出了整池深浅。|感官|泡沫遮水|遮蔽消失的瞬间
FUN|电梯里没有人说话，楼层数字就成了大家一起看的东西。|公共空间|电梯屏幕|陌生人的共同注意
FUN|笔记里画给别人看的箭头，隔一个月也能把自己指迷路。|记录|笔记箭头|旧记录的上下文流失
FUN|杯垫拿开后，桌上常留着一个没跟杯子走的圆。|器物|杯垫水环|物件离开后的痕迹
FUN|扫地机器人过门槛的动静，听起来比门槛本身高。|居住|机器越坎|声音和尺度反差
INTERACTION|如果能给一条街留下一种声音，你会选哪一种？|城市|街道声音档案|给声音做选择
INTERACTION|哪一种颜色最难用食物拼出来？|色彩|食物拼色|从实际材料想象色彩
INTERACTION|只用三样东西让陌生人认出一座城，你会挑什么？|城市|城市三件物|具体物件与地方
INTERACTION|同一段旋律用什么乐器弹，最像在讲悄悄话？|音乐|悄悄话乐器|音乐音色联想
INTERACTION|如果只能给一件器物写说明书，你想写哪一件？|器物|说明书选物|观察物件的用法
INTERACTION|把楼梯改成一幅画，第一阶适合放什么颜色？|色彩|楼梯首阶配色|公共空间小想象
INTERACTION|如果书签可以带一点气味，哪本书适合木头香？|阅读|书签木香|气味与书的联想
INTERACTION|给一把空椅子画影子，你会让影子指向哪里？|绘画|椅影方向|光源与构图
INTERACTION|同一个故事用地图来讲，起点会画在哪里？|叙事|地图讲故事|空间与叙事开头
INTERACTION|哪一种常见物件，画成剪影还最容易认出来？|绘画|剪影识物|辨认轮廓
INTERACTION|给一条河做一本图鉴，第一页应该放什么？|自然|河流图鉴首页|从地点选择具体事物
WORK|落霞与孤鹜齐飞，秋水共长天一色。|王勃《滕王阁序》|滕王閣序|天水|秋水长天|飞鸟把远处天水连接起来
WORK|清风徐来，水波不兴。|苏轼《前赤壁赋》|前赤壁賦|水面|轻风静水|风虽来而水仍平
WORK|寄蜉蝣于天地，渺沧海之一粟。|苏轼《前赤壁赋》|前赤壁賦|尺度|沧海一粟|以极小生物和颗粒写人的尺度
WORK|野芳发而幽香，佳木秀而繁阴。|欧阳修《醉翁亭记》|醉翁亭記|草木|野花繁阴|以香气和树荫写季节
WORK|浮光跃金，静影沉璧。|范仲淹《岳阳楼记》|岳陽樓記|光影|湖面双态|金光与月影一动一静
WORK|好读书，不求甚解；每有会意，便欣然忘食。|陶渊明《五柳先生传》|五柳先生傳|阅读|会意忘食|保留真正会意时的喜悦
WORK|山川之美，古来共谈。|陶弘景《答谢中书书》|答謝中書書|谈兴|共谈山川|美景也是人与人共享的话题
WORK|庭下如积水空明，水中藻荇交横，盖竹柏影也。|苏轼《记承天寺夜游》|記承天寺夜遊|光影|竹柏似水藻|保留最后揭示比喻的部分
WORK|青树翠蔓，蒙络摇缀，参差披拂。|柳宗元《小石潭记》|至小丘西小石潭記|草木|藤蔓摇缀|动词写枝叶层次
WORK|潭中鱼可百许头，皆若空游无所依。|柳宗元《小石潭记》|至小丘西小石潭記|水面|游鱼若凌空|由鱼的状态写水清
WORK|菊，花之隐逸者也。|周敦颐《爱莲说》|愛蓮說|草木|菊如隐士|用一种花比拟一种处世方式
WORK|良辰美景奈何天，赏心乐事谁家院。|汤显祖《牡丹亭·惊梦》|牡丹亭/驚夢|戏曲|美景问归属|角色借园景唤起青春感慨
WORK|假作真时真亦假，无为有处有还无。|曹雪芹《红楼梦》第一回|紅樓夢/第001回|幻实|真假互置|太虚幻境入口对联
WORK|人无远虑，必有近忧。|《论语·卫灵公》|論語/衛靈公第十五|思考|远虑近忧|远近相对的判断
WORK|岁寒，然后知松柏之后凋也。|《论语·子罕》|論語/子罕第九|观察|严寒见松柏|保留低温显差别的条件
WORK|君子和而不同，小人同而不和。|《论语·子路》|論語/子路第十三|相处|和同之别|保留两组词义对比
WORK|往者不可谏，来者犹可追。|《论语·微子》|論語/微子第十八|时间|未来可追|接舆歌用过去与未来做对照
WORK|独学而无友，则孤陋而寡闻。|《礼记·学记》|禮記/學記|理解|独学少交流|区分学习与互相切磋
WORK|玉不琢，不成器；人不学，不知道。|《礼记·学记》|禮記/學記|理解|琢玉与学习|保留玉与人的并列
WORK|相濡以沫，不如相忘于江湖。|《庄子·大宗师》|莊子/大宗師|相处|泉涸鱼归江湖|以困境相救对照自在各行
WORK|天地有大美而不言。|《庄子·知北游》|莊子/知北遊|观察|天地之美无言|天地以自身呈现美
WORK|至人之用心若镜，不将不迎，应而不藏。|《庄子·应帝王》|莊子/應帝王|思考|心镜不留|镜照即应而不留
WORK|桃李不言，下自成蹊。|司马迁《史记·李将军列传》|史記/卷109|人事|桃李成蹊|用自然生成的小径比拟感召力
WORK|其实地上本没有路，走的人多了，也便成了路。|鲁迅《故乡》|故鄉|创造|行走成路|用走成的路解释希望如何形成
WORK|微风过处，送来缕缕清香，仿佛远处高楼上渺茫的歌声似的。|朱自清《荷塘月色》|荷塘月色|感官|香气仿佛歌声|嗅觉与远处的听觉相通
POETRY|感时花溅泪，恨别鸟惊心。|杜甫《春望》|春望|离别|花鸟反衬忧思|景物反照战乱别情
POETRY|海内存知己，天涯若比邻。|王勃《送杜少府之任蜀州》|送杜少府之任蜀州|友情|天涯如邻|知己使遥远等同近邻
POETRY|月落乌啼霜满天，江枫渔火对愁眠。|张继《枫桥夜泊》|楓橋夜泊|夜泊|渔火伴愁眠|声音和灯光共同呈现泊船夜色
POETRY|春潮带雨晚来急，野渡无人舟自横。|韦应物《滁州西涧》|滁州西澗|渡口|野渡横舟|急水和闲舟构成反差
POETRY|海上生明月，天涯共此时。|张九龄《望月怀远》|望月懷遠|联结|两地共月时|一轮月把远人置于同一时刻
POETRY|停车坐爱枫林晚，霜叶红于二月花。|杜牧《山行》|山行_(杜牧)|色彩|霜叶胜春花|秋色与春花比色
POETRY|可怜九月初三夜，露似真珠月似弓。|白居易《暮江吟》|暮江吟|形状|露珠与弓月|两种比形写同一晚景
POETRY|最是人间留不住，朱颜辞镜花辞树。|王国维《蝶恋花》|蝶戀花_(王國維)|时间|朱颜与花别|镜中人和树上花同写流逝
POETRY|小楼一夜听春雨，深巷明朝卖杏花。|陆游《临安春雨初霁》|臨安春雨初霽|街巷|春雨杏花叫卖|街巷由夜声接到晨声
POETRY|山重水复疑无路，柳暗花明又一村。|陆游《游山西村》|遊山西村|发现|山路转出村|完整的隐蔽到显现
POETRY|明月别枝惊鹊，清风半夜鸣蝉。|辛弃疾《西江月·夜行黄沙道中》|西江月_(辛棄疾)|夜声|鹊动蝉鸣|清夜里的两种动静
POETRY|有约不来过夜半，闲敲棋子落灯花。|赵师秀《约客》|約客|等待|敲棋候客|一个动作写漫长的等待
POETRY|纸上得来终觉浅，绝知此事要躬行。|陆游《冬夜读书示子聿》|冬夜讀書示子聿|理解|经验补书本|写阅读和实践的差异
POETRY|等闲识得东风面，万紫千红总是春。|朱熹《春日》|春日_(朱熹)|季节|花色辨春|从颜色感知季节
POETRY|问渠那得清如许，为有源头活水来。|朱熹《观书有感》|觀書有感|理解|活水使池清|以意象说明持续更新
POETRY|衣带渐宽终不悔，为伊消得人憔悴。|柳永《蝶恋花》|蝶戀花_(柳永)|思念|思念消瘦无悔|完整呈现执着的代价
POETRY|无可奈何花落去，似曾相识燕归来。|晏殊《浣溪沙》|浣溪沙_(晏殊)|记忆|花去燕回|物候往返与流逝并存
POETRY|两情若是久长时，又岂在朝朝暮暮。|秦观《鹊桥仙》|鵲橋仙_(秦觀)|相逢|长情不必朝夕|保留长久这一前提
POETRY|自在飞花轻似梦，无边丝雨细如愁。|秦观《浣溪沙》|浣溪沙_(秦觀)|感官|飞花梦与丝雨愁|两组轻微感觉相互映照
POETRY|只恐双溪舴艋舟，载不动许多愁。|李清照《武陵春》|武陵春_(李清照)|情绪|舟载不动愁|把无形重量放到小舟上
POETRY|江南无所有，聊赠一枝春。|陆凯《赠范晔诗》|贈范曄詩|相逢|一枝寄春|以可寄的花代替不可寄的季节
POETRY|采菊东篱下，悠然见南山。|陶渊明《饮酒》|飲酒二十首|生活|采菊偶见山|忙于手上的事而偶然远望
POETRY|天苍苍，野茫茫，风吹草低见牛羊。|北朝民歌《敕勒歌》|敕勒歌|自然|草伏见牛羊|风改变视野可见范围
POETRY|朔气传金柝，寒光照铁衣。|北朝民歌《木兰诗》|木蘭詩|夜声|寒夜军营|声响与冷光还原军营
POETRY|儿童散学归来早，忙趁东风放纸鸢。|高鼎《村居》|村居_(高鼎)|游戏|散学放风筝|有因有果的具体动作
ENGLISH_SENTENCE|I dwell in Possibility|我住在可能性之中。|狄金森《我住在可能性之中》|https://poets.org/poem/i-dwell-possibility-30|想象|可能性为居所|首行，保留诗人将抽象事物写成居所的比喻
ENGLISH_SENTENCE|The Poetry of earth is never dead.|大地的诗从未消亡。|济慈《草蜢与蟋蟀》|https://www.poetryfoundation.org/poems/53210/on-the-grasshopper-and-cricket|自然|大地持续作诗|首行及下文以虫声展开
ENGLISH_QUOTE|If music be the food of love, play on.|如果音乐是爱情的食粮，那就继续演奏吧。|莎士比亚《第十二夜》|https://www.folger.edu/explore/shakespeares-works/twelfth-night/read/1/1/|音乐|音乐滋养爱情|第一幕第一场奥西诺首句，保留条件
ENGLISH_QUOTE|The course of true love never did run smooth.|真爱之路从来都不平坦。|莎士比亚《仲夏夜之梦》|https://www.folger.edu/explore/shakespeares-works/a-midsummer-nights-dream/read/1/1/|爱情|真爱有波折|第一幕第一场拉山德
ENGLISH_QUOTE|Brevity is the soul of wit.|简洁是机智的灵魂。|莎士比亚《哈姆雷特》|https://www.folger.edu/explore/shakespeares-works/hamlet/read/2/2/|表达|机智贵简|第二幕第二场波洛涅斯，原场景有反讽
ENGLISH_QUOTE|No legacy is so rich as honesty.|没有什么遗产比诚实更丰厚。|莎士比亚《终成眷属》|https://www.folger.edu/explore/shakespeares-works/alls-well-that-ends-well/read/3/5/|相处|诚实最珍贵遗产|第三幕第五场玛丽安娜
ENGLISH_SENTENCE|Hope is the thing with feathers|希望是长着羽毛的东西。|狄金森《希望是长着羽毛的东西》|https://poets.org/poem/hope-thing-feathers-254|希望|希望如鸟|首行，原比喻可独立体会
ENGLISH_SENTENCE|The Child is father of the Man;|孩童是成人之父。|华兹华斯《我的心跳了起来》|https://poets.org/poem/my-heart-leaps|成长|童年塑造成年|第七行，独立悖论
ENGLISH_QUOTE|The truth is rarely pure and never simple.|真相很少纯粹，从不简单。|王尔德《认真的重要性》|https://standardebooks.org/ebooks/oscar-wilde/the-importance-of-being-earnest/text/act-1|理解|真相难纯难简|第一幕阿尔杰农，保留程度
ENGLISH_QUOTE|I am no bird; and no net ensnares me.|我不是鸟，也没有网能困住我。|夏洛蒂·勃朗特《简·爱》|https://standardebooks.org/ebooks/charlotte-bronte/jane-eyre/text/chapter-23|自由|人非网中鸟|第二十三章简争取自由的表述
ENGLISH_SENTENCE|Sweet is the lore which Nature brings;|自然教给我们的知识是甜美的。|华兹华斯《翻转桌子》|https://www.poetryfoundation.org/poems/45557/the-tables-turned|学习|自然之学的滋味|中段从读书转向自然观察
ENGLISH_SENTENCE|Beauty is truth, truth beauty,|美即真，真即美。|济慈《希腊古瓮颂》|https://poets.org/poem/ode-grecian-urn|美|古瓮美真互释|末节题铭式语句，保留对称
ENGLISH_SENTENCE|I hear America singing, the varied carols I hear,|我听见美国歌唱，歌声各不相同。|惠特曼《我听见美国歌唱》|https://poets.org/poem/i-hear-america-singing|声音|一国有多种劳动歌声|首行，后续以职业歌声展开
ENGLISH_SENTENCE|I sound my barbaric yawp over the roofs of the world.|我在世界的屋顶上粗犷地放声喊叫。|惠特曼《自我之歌》|https://www.poetryfoundation.org/poems/45477/song-of-myself-1892-version|声音|在世界屋顶呼喊|第五十二节，自我表达的收束
TRANSLATED_WORK|谁见过风？|Who has seen the wind?|克里斯蒂娜·罗塞蒂《谁见过风》（自译）|https://poets.org/poem/who-has-seen-wind|自然|风不可见|两节反复的独立设问，本目录自译
ENGLISH_SENTENCE|A thing of beauty is a joy for ever:|美的事物是长久的欢喜。|济慈《恩底弥翁》|https://www.poetryfoundation.org/poems/44469/endymion-56d2239287ca5|美|美带来长久欢喜|第一卷首行，独立完整陈述
ENGLISH_QUOTE|To be great is to be misunderstood.|伟大就意味着被误解。|爱默生《自立》|https://standardebooks.org/ebooks/ralph-waldo-emerson/essays/text/self-reliance|理解|伟大招致误解|在列举被误解的思想者之后
ENGLISH_QUOTE|Our life is frittered away by detail.|我们的生活被琐事一点点耗去。|梭罗《瓦尔登湖》|https://standardebooks.org/ebooks/henry-david-thoreau/walden/text/where-i-lived-and-what-i-lived-for|生活|琐碎消耗生活|生活之地与生活目的章
ENGLISH_SENTENCE|I have measured out my life with coffee spoons;|我用咖啡匙量完了自己的一生。|艾略特《普鲁弗洛克的情歌》|https://poets.org/poem/love-song-j-alfred-prufrock|生活|咖啡匙量人生|度量意象独立，保持回顾语气
ENGLISH_SENTENCE|Nothing gold can stay.|金色之物都留不住。|弗罗斯特《金色难留》|https://poets.org/poem/nothing-gold-can-stay|时间|金色留不住|末行，总括春芽和晨曦的短暂
ENGLISH_SENTENCE|Earth’s the right place for love:|人间是适合爱存在的地方。|弗罗斯特《桦树》|https://poets.org/poem/birches|归返|大地是爱之所|此行在想暂离人间后表达回归
ENGLISH_SENTENCE|The world is charged with the grandeur of God.|世界充盈着上帝的伟大。|霍普金斯《上帝的伟大》|https://poets.org/poem/gods-grandeur|信仰|神性充盈世界|首行保留宗教含义
ENGLISH_SENTENCE|Glory be to God for dappled things—|愿上帝因斑斓之物得荣耀。|霍普金斯《斑斓的美》|https://poets.org/poem/pied-beauty|色彩|为斑纹之物赞颂|首行保留宗教和审美语境
ENGLISH_SENTENCE|My heart is like a singing bird|我的心像一只歌唱的鸟。|克里斯蒂娜·罗塞蒂《生日》|https://poets.org/poem/birthday|喜悦|心如歌鸟|首行的比喻承载喜悦
WORK|风带来故事的种子，时间使之发芽。|《原神》日晷铭文|https://ghost.mwb.moe/zh-CN/genshin/talk/34710|时间|风传故事时间孕育|对话资源 34710 所载刻字，社区游戏文本数据，署为铭文
TRANSLATED_WORK|每个人的一生都牵动许多人的一生。|Each man’s life touches so many other lives.|《生活多美好》克拉伦斯（自译）|https://www.rev.com/transcripts/its-a-wonderful-life-1946|联结|人生彼此牵动|成片约 01:58 墓地段，成片听写，自译
TRANSLATED_WORK|大地在花朵里笑。|Earth laughs in flowers|爱默生《哈马特雷亚》（自译）|https://poets.org/poem/hamatreya|草木|花是大地的笑|Earth-Song 段，同土地占有者的自负对照，自译
ENGLISH_QUOTE|I can resist everything except temptation.|我什么都能抵抗，除了诱惑。|王尔德《温德米尔夫人的扇子》|https://standardebooks.org/ebooks/oscar-wilde/lady-windermeres-fan/text/act-1|幽默|抗拒的例外|第一幕达林顿勋爵，保留例外
ENGLISH_QUOTE|There is no charm equal to tenderness of heart.|没有什么魅力比得上心地温柔。|奥斯汀《爱玛》|https://raw.githubusercontent.com/GITenberg/Emma_158/master/158-0.txt|相处|温柔本身有魅力|爱玛谈及哈丽特，古登堡电子版纯文本转存
ENGLISH_QUOTE|Nothing great was ever achieved without enthusiasm.|伟大的成就从来少不了热忱。|爱默生《圆》|https://standardebooks.org/ebooks/ralph-waldo-emerson/essays/text/circles|创造|成就依靠热忱|篇末对创造与热情的判断
ENGLISH_SENTENCE|Season of mists and mellow fruitfulness,|雾气与果实醇熟的时节。|济慈《致秋天》|https://poets.org/poem/autumn|物候|雾与熟果|首行呼语，自身构成清楚的季节画面
ENGLISH_SENTENCE|Two roads diverged in a yellow wood,|黄色的树林里，两条路分岔。|弗罗斯特《未选择的路》|https://poets.org/poem/road-not-taken|选择|黄林中岔路|首行，独立构成地貌与选择的画面
ENGLISH_SENTENCE|Spring is like a perhaps hand|春天像一只犹疑的手。|卡明斯《春天像一只迟疑的手》|https://poets.org/poem/spring-perhaps-hand|物候|春若迟疑的手|首行，后续写这只手重新排列世界
ENGLISH_SENTENCE|All nature is but art, unknown to thee;|一切自然都是你未识的艺术。|蒲柏《人论》|https://www.poetryfoundation.org/poems/44899/an-essay-on-man-epistle-i|艺术|不识自然之艺|第一书信第十段，保留人认知有限
ENGLISH_SENTENCE|I am a part of all that I have met;|我所遇见的一切，都有我的一部分。|丁尼生《尤利西斯》|https://poets.org/poem/ulysses|经历|参与遭遇的一切|中段经验之拱之前，依原文主宾顺序
ENGLISH_SENTENCE|There will come soft rains and the smell of the ground,|轻雨会落下，泥土会散出气息。|蒂斯代尔《细雨将至》|https://poets.org/poem/there-will-come-soft-rains|自然|雨将释放泥土气息|首行，未来时保留，标题标明诗作
ENGLISH_SENTENCE|They also serve who only stand and wait.|只是站着等待的人，也在尽自己的职责。|弥尔顿《当我想到我的光如何耗尽》|https://poets.org/poem/when-i-consider-how-my-light-spent|等待|等待也可尽责|末行，保留回应前文的 also
ENGLISH_QUOTE|There is nothing like staying at home for real comfort.|真要舒服，哪儿也比不上家里。|奥斯汀《爱玛》|https://raw.githubusercontent.com/GITenberg/Emma_158/master/158-0.txt|生活|家中舒适|伍德豪斯先生谈居家的完整判断
ENGLISH_QUOTE|It is well to have as many holds upon happiness as possible.|能多一些获得快乐的凭借，总是好的。|奥斯汀《诺桑觉寺》|https://raw.githubusercontent.com/GITenberg/Northanger-Abbey_121/master/121-0.txt|生活|快乐有多种凭借|亨利·蒂尔尼谈喜爱大自然等不同乐趣
""".strip()


def editorial_rows():
    for line in CATALOG.splitlines():
        kind, text, *fields, topic, meaning, reason = line.split("|")
        subtype = kind.lower()
        row = {"kind": "FUN" if kind in ("WORK", "TRANSLATED_WORK") else kind,
               "text": text, "topic": topic, "reviewVersion": REVIEW_VERSION,
               "subtype": subtype, "meaning": meaning}
        if kind in ("FUN", "INTERACTION"):
            row.update(sourceTitle="AI 辅助创作", generated=True)
        else:
            if kind.startswith("ENGLISH_"):
                row["translation"], *fields = fields
            if kind == "TRANSLATED_WORK":
                row["original"], *fields = fields
            credit, page = fields
            row.update(sourceTitle=credit, sourceUrl=page if page.startswith("https://") else
                       "https://zh.wikisource.org/wiki/" + quote(page))
        yield row, reason


def editorial_length(row):
    text = row["text"]
    if row["kind"].startswith("ENGLISH_"):
        # Apostrophes inside words stay together. Hyphenated components count
        # separately. Character limits include spaces and punctuation.
        return (len(ENGLISH_WORD.findall(text)) <= EDITORIAL_LIMITS["english_words"]
                and len(text) <= EDITORIAL_LIMITS["english_text"]
                and 0 < len(row.get("translation", "")) <= EDITORIAL_LIMITS["english_caption"])
    if row.get("subtype") in ("work", "translated_work"):
        return len(text) <= EDITORIAL_LIMITS["chinese_work"]
    return True


def identity(row, normalize):
    return {normalize(value) for key in ("text", "translation", "meaning", "original")
            if (value := row.get(key)) and normalize(value)}


NEAR_THEMES = (
    re.compile(r"慢[一]?点|不用急|别着急|自己的节奏|给自己.{0,3}时间"),
    re.compile(r"今天也要|愿你|给自己一点"),
    re.compile(r"风带来.{1,12}时间(?:使|让).{0,8}(?:发芽|成长|生长|开花)"),
)
NEWS_EVENTS = (
    re.compile(r"航天员.*(?:抵京|抵达北京)"),
    re.compile(r"PMI|采购经理指数"),
)
NEWS_PREFIX = re.compile(r"^(?:权威发布|最新消息|最新|快讯|关注|速看)+")


def similar(row, other, normalize):
    if identity(row, normalize) & identity(other, normalize):
        return True
    left, right = (normalize(item["text"]) for item in (row, other))
    if row["kind"] == other["kind"] == "NEWS":
        if row.get("sourceUrl") and row["sourceUrl"] == other.get("sourceUrl"):
            return True
        if any(pattern.search(row["text"]) and pattern.search(other["text"]) for pattern in NEWS_EVENTS):
            return True
        left, right = NEWS_PREFIX.sub("", left), NEWS_PREFIX.sub("", right)
        if min(len(left), len(right)) >= 10 and (left in right or right in left):
            return True
        a, b = ({word[i:i + 2] for i in range(len(word) - 1)} for word in (left, right))
        if a and b and len(a & b) / min(len(a), len(b)) >= 0.75:
            return True
    if any(pattern.search(left) and pattern.search(right) for pattern in NEAR_THEMES):
        return True
    # Even a perfect match of the shorter string cannot exceed this bound.
    return (2 * min(len(left), len(right)) >= 0.8 * (len(left) + len(right))
            and SequenceMatcher(None, left, right, autojunk=False).ratio() >= 0.8)


def select_rows(candidates, previous, maximum, normalize, *, window=False, initial=()):
    selected = list(initial)
    counts = Counter()
    authors = Counter()
    works = Counter()
    topics = Counter()
    openings = Counter()
    shares = WINDOW_SHARES if window else TARGETS

    def group(row):
        subtype = row.get("subtype", row["kind"].lower())
        return "work" if window and subtype == "translated_work" else subtype if window else row["kind"]

    def keys(row):
        work = row.get("sourceTitle", "").split("》", 1)[0] if not row.get("generated") else ""
        author = work.split("《", 1)[0]
        return work, author, normalize(row["text"])[:5]

    def count(row):
        work, author, opening = keys(row)
        counts[group(row)] += 1
        openings[opening] += 1
        if work and row["kind"] != "NEWS":
            works[work] += 1
            authors[author] += 1
        topics[row.get("topic")] += 1

    for row in selected:
        count(row)
    recent = list(previous.values())
    history_keys = set().union(*(identity(row, normalize) for row in recent))
    buckets = {}
    for row in candidates:
        if identity(row, normalize) & history_keys:
            continue
        if any(similar(row, old, normalize) for old in recent):
            continue
        buckets.setdefault(group(row), []).append(row)

    while buckets and len(selected) < maximum:
        kind = max(buckets, key=lambda key: shares.get(key, 0) * (len(selected) + 1) - counts[key] * 100)
        row = buckets[kind].pop(0)
        if not buckets[kind]:
            del buckets[kind]
        work, author, opening = keys(row)
        topic = row.get("topic")
        if (openings[opening] >= 2 or (work and row["kind"] != "NEWS" and (works[work] or authors[author] >= 2))
                or (window and topic not in (None, "GENERAL") and topics[topic] >= 3)
                or (row["kind"] == "NEWS" and counts[kind] >= 2)
                or any(similar(row, other, normalize) for other in selected)):
            continue
        count(row)
        selected.append(row)
    return selected
