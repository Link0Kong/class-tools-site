"""Editorial selection rules for the existing workbench channel."""

import re
from collections import Counter
from difflib import SequenceMatcher
from urllib.parse import quote

TARGETS = {"FUN": 35, "POETRY": 25, "ENGLISH_SENTENCE": 20,
           "ENGLISH_QUOTE": 10, "INTERACTION": 5, "NEWS": 5}
REVIEW_VERSION = "editorial-20261130-v1"
# Remove an entry from the catalog to withdraw it. In-flight batches are checked
# against the catalog at read time, so removal also affects prepared batches.
CATALOG = r"""
FUN|文件名多一个“最终”，离真正的最终可能还差一版。|版本命名的反差
FUN|自动铅笔最短的那一截芯，通常写得最倔强。|文具细节
FUN|同一段路，踩着歌的节拍走，会走出另一个速度。|音乐与步伐
FUN|抽屉里有三把尺，画直线时最近的还是纸边。|工具使用的反差
FUN|翻到借书卡背面，读者的笔迹比出版年份更显年代。|旧书的痕迹
FUN|课桌上的橡皮屑，聚起来像一张缩小的岛屿地图。|校园物件的形状
FUN|拍黑板时，反光总有本事占住最想拍的那一角。|拍照的具体困难
FUN|宿舍楼的门牌只差一个数字，门后的歌单可以差十年。|空间相邻与品味差异
FUN|一张便签贴歪了，旁边那张也很容易跟着歪。|排列中的视觉参照
FUN|拉链咬住书包布边时，单手操作就成了双人项目。|日常小故障
FUN|最像真实纸张的电子笔记，往往也最舍不得涂改。|数字工具中的纸笔习惯
FUN|校园广播试音时的那声“喂”，通常比节目更准时。|校园声音的轻幽默
FUN|相册搜索能找到一张试卷，却未必找得到当初要拍的那道题。|检索与细节
FUN|借完书才发现，书脊上的编号比书名更容易忘。|图书馆现场
INTERACTION|如果图书馆有一排只凭封面猜书名的书，你想抽哪一本？|具体的想象题
INTERACTION|哪样不起眼的文具，做成放大十倍的雕塑会最好看？|换尺度观察
INTERACTION|如果一条校内小路可以换个名字，你会用什么来命名？|熟悉场景的想象
POETRY|行到水穷处，坐看云起时。|王维《终南别业》|終南別業|山行转为静观
POETRY|山随平野尽，江入大荒流。|李白《渡荆门送别》|渡荊門送別|视野随舟打开
POETRY|随风潜入夜，润物细无声。|杜甫《春夜喜雨》|春夜喜雨|细雨的动作和声音
POETRY|日出江花红胜火，春来江水绿如蓝。|白居易《忆江南》|憶江南_(白居易)|两种色彩并置
POETRY|潮平两岸阔，风正一帆悬。|王湾《次北固山下》|次北固山下|江面与船帆构成一景
POETRY|绿树村边合，青山郭外斜。|孟浩然《过故人庄》|過故人莊|村边与城外有层次
POETRY|荷风送香气，竹露滴清响。|孟浩然《夏日南亭怀辛大》|夏日南亭懷辛大|嗅觉与听觉并置
POETRY|天街小雨润如酥，草色遥看近却无。|韩愈《早春呈水部张十八员外》|早春呈水部張十八員外|远近观察的变化
POETRY|接天莲叶无穷碧，映日荷花别样红。|杨万里《晓出净慈寺送林子方》|曉出淨慈寺送林子方|开阔水面与明亮花色
POETRY|青箬笠，绿蓑衣，斜风细雨不须归。|张志和《渔歌子》|漁歌子_(張志和)|完整的人物场景
ENGLISH_SENTENCE|A lake is the landscape’s most beautiful and expressive feature.|湖是风景中最美、也最富表现力的一笔。|梭罗《瓦尔登湖·湖》|henry-david-thoreau/walden/text/the-ponds|湖在风景里的位置
ENGLISH_SENTENCE|Books are the treasured wealth of the world and the fit inheritance of generations and nations.|书籍是世间珍贵的财富，是适合留给世世代代、各个民族的遗产。|梭罗《瓦尔登湖·阅读》|henry-david-thoreau/walden/text/reading|写阅读与传承
ENGLISH_SENTENCE|The Mole had been working very hard all the morning, spring-cleaning his little home.|鼹鼠忙了整整一个上午，给自己的小家做春季大扫除。|肯尼斯·格雷厄姆《柳林风声》|kenneth-grahame/the-wind-in-the-willows/text/chapter-1|完整的叙事开场
ENGLISH_QUOTE|A foolish consistency is the hobgoblin of little minds, adored by little statesmen and philosophers and divines.|愚蠢地事事求一致，是狭隘头脑的心魔，见识浅薄的政客、哲学家和神学家对此奉若圭臬。|爱默生《自立》|ralph-waldo-emerson/essays/text/self-reliance|批评为一致而一致
ENGLISH_QUOTE|The only way to get rid of a temptation is to yield to it.|摆脱诱惑的唯一办法，就是向它屈服。|奥斯卡·王尔德《道林·格雷的画像》|oscar-wilde/the-picture-of-dorian-gray/text/chapter-2|小说人物的悖论式俏皮话
ENGLISH_QUOTE|There is nothing either good or bad, but thinking makes it so.|事物本无好坏，是人的想法让它有了好坏。|莎士比亚《哈姆雷特》|william-shakespeare/hamlet/text/act-2|保留原文否定与转折
ENGLISH_QUOTE|If music be the food of love, play on.|如果音乐是爱情的食粮，那就继续演奏吧。|莎士比亚《第十二夜》|william-shakespeare/twelfth-night/text/act-1|保留条件与祈使语气
ENGLISH_QUOTE|The course of true love never did run smooth.|真爱之路从来都不平坦。|莎士比亚《仲夏夜之梦》|william-shakespeare/a-midsummer-nights-dream/text/act-1|含否定的完整判断
ENGLISH_SENTENCE|There was no possibility of taking a walk that day.|那一天根本没法出去散步。|夏洛蒂·勃朗特《简·爱》|charlotte-bronte/jane-eyre/text/chapter-1|明确的否定语气
ENGLISH_SENTENCE|All children, except one, grow up.|除了一个孩子，所有孩子都会长大。|詹姆斯·巴里《彼得·潘》|j-m-barrie/peter-and-wendy/text/chapter-1|一句交代童话的例外
""".strip()

def editorial_rows():
    for line in CATALOG.splitlines():
        kind, text, *fields = line.split("|")
        row = {"kind": kind, "text": text, "topic": "GENERAL", "reviewVersion": REVIEW_VERSION}
        if kind == "POETRY":
            credit, page, reason = fields
            row.update(sourceTitle=credit, sourceUrl="https://zh.wikisource.org/zh-hans/" + quote(page))
        elif kind.startswith("ENGLISH_"):
            translation, credit, page, reason = fields
            row.update(translation=translation, sourceTitle=credit,
                       sourceUrl="https://standardebooks.org/ebooks/" + page, topic="ENGLISH")
        else:
            reason, = fields
            row.update(sourceTitle="AI 生成", generated=True)
        yield row, reason


NEAR_THEMES = (
    re.compile(r"慢[一]?点|不用急|别着急|自己的节奏|给自己.{0,3}时间"),
    re.compile(r"今天也要|愿你|给自己一点"),
)
NEWS_EVENTS = (
    re.compile(r"航天员.*(?:抵京|抵达北京)"),
    re.compile(r"PMI|采购经理指数"),
)
NEWS_PREFIX = re.compile(r"^(?:权威发布|最新消息|最新|快讯|关注|速看)+")


def similar(row, other, normalize):
    if row["kind"] != other["kind"]:
        return False
    left, right = (normalize(item["text"]) for item in (row, other))
    if row["kind"] == "NEWS":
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
    return SequenceMatcher(None, left, right, autojunk=False).ratio() >= 0.8


def select_rows(candidates, previous, maximum, normalize):
    selected = []
    counts = Counter()
    authors = Counter()
    works = Counter()
    openings = Counter()
    seen = set()
    # Ranking admits the exact same approved evergreen when there is no
    # replacement. It never admits an obvious paraphrase of a recent line.
    candidates = sorted(candidates, key=lambda row: normalize(row["text"]) in previous)
    recent = list(previous.values())
    while candidates and len(selected) < maximum:
        # Choose the group furthest below its cumulative share. A shortage can
        # lower the total, or be covered by unique, qualified rows in other groups.
        kind = max(dict.fromkeys(row["kind"] for row in candidates),
                   key=lambda group: TARGETS[group] * (len(selected) + 1) - counts[group] * 100)
        index = next(i for i, row in enumerate(candidates) if row["kind"] == kind)
        row = candidates.pop(index)
        key = normalize(row["text"])
        work = row.get("sourceTitle", "") if kind == "POETRY" or kind.startswith("ENGLISH_") else ""
        author = work.split("《", 1)[0]
        opening = (kind, key[:5])
        if (key in seen or openings[opening] >= 2 or (work and (works[work] or authors[author] >= 2))
                or (kind == "NEWS" and (key in previous or counts[kind] >= 2))
                or any(similar(row, other, normalize) for other in selected)
                or any(key != normalize(other["text"]) and similar(row, other, normalize) for other in recent)):
            continue
        counts[kind] += 1
        openings[opening] += 1
        seen.add(key)
        if work:
            works[work] += 1
            authors[author] += 1
        selected.append(row)
    return selected
