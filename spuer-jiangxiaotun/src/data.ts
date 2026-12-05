// 框架无关数据层：事实、线路、四层坐标、政策。每条事实带来源与抓取日。
export type Lang = "zh" | "en";

export interface Fact {
  id: string;
  zh: string;
  en: string;
  source: string;
  page?: string;
  fetched: string;
  keywords: string[];
}

export const FACTS: Fact[] = [
  { id: "wh.geo", zh: "武汉位于长江与汉水交汇处，俗称江城，是湖北省省会、国家历史文化名城。", en: "Wuhan sits at the confluence of the Yangtze and Han rivers, capital of Hubei, a national historic city.", source: "武汉概览", page: "自然地理", fetched: "2026-12-05", keywords: ["武汉", "江城", "地理", "wuhan", "location"] },
  { id: "wh.lake", zh: "武汉有湖泊 166 个，其中城区内 43 个；水域总面积 2217.6 平方千米，占全市 26.1%。", en: "Wuhan has 166 lakes (43 in urban areas); water covers 2,217.6 km², 26.1% of the city.", source: "武汉概览", page: "自然资源", fetched: "2026-12-05", keywords: ["湖泊", "水", "东湖", "lake"] },
  { id: "wh.5a", zh: "国家 5A 级景区：黄鹤楼公园、东湖风景名胜区、黄陂木兰文化生态旅游区；另有 21 个 4A 级景区。", en: "Five 5A sites: Yellow Crane Tower, East Lake, Mulan Eco-tourism Zone; plus 21 4A sites.", source: "武汉概览", page: "风景名胜", fetched: "2026-12-05", keywords: ["5a", "景区", "黄鹤楼", "东湖", "木兰"] },
  { id: "wh.symbol", zh: "武汉市树为水杉，市花为梅花。", en: "Wuhan's city tree is the dawn redwood; its city flower is the plum blossom.", source: "武汉概览", page: "城市标识", fetched: "2026-12-05", keywords: ["市树", "市花", "水杉", "梅花"] },
  { id: "wh.food", zh: "过早与宵夜是武汉的日常：热干面、三鲜豆皮、糊汤粉、小龙虾，兰陵路与万松园是代表街巷。", en: "Wuhan lives on breakfast and late-night snacks: hot-dry noodles, doupi, shrimp; Lanling Rd and Wansongyuan.", source: "2026武汉旅游产品手册", page: "汉派美食 162–165", fetched: "2026-12-05", keywords: ["美食", "过早", "热干面", "宵夜", "food"] },
  { id: "wh.research", zh: "武汉在全球科研城市排名中位列第 9。", en: "Wuhan ranks 9th among global research cities.", source: "2026武汉旅游产品手册", page: "序言 001", fetched: "2026-12-05", keywords: ["科研", "大学", "research"] },
  { id: "spu.def", zh: "SPU（Super Person Unit）是 AI 时代最小价值创造单元：一个人加 AI，就是一个完整的生产单元。", en: "SPU (Super Person Unit) is the smallest value-creating unit in the AI era: one person plus AI.", source: "数命SPU说明", fetched: "2026-12-05", keywords: ["spu", "超级个体", "单元"] },
  { id: "spu.formula", zh: "数命用 U = P^S 表达：U 是价值，P 是人的决断力，S 是 AI 的外部能力；P 大于 1 时 S 才放大价值。", en: "Digital Life writes U = P^S: value U, human judgment P, AI leverage S; S only multiplies when P > 1.", source: "元生代SPU创业营报道", fetched: "2026-12-05", keywords: ["公式", "U=P", "决断力"] },
  { id: "spu.five", zh: "SPU 五项能力：独立判断、调用 AI、组织任务、完成交付、承担责任。", en: "Five abilities: judge independently, use AI, organize tasks, deliver, take responsibility.", source: "数命SPU说明", fetched: "2026-12-05", keywords: ["五项能力", "判断", "担责"] },
  { id: "bds.def", zh: "BDS 是基础认知层：知道自己能用 AI 做什么。它不是组织，也不是职位，而是一种认知状态。", en: "BDS is the foundation layer of awareness: knowing what you can hand to AI. Not a role, not an organization.", source: "screen-data.js · SPU_LAYERS", fetched: "2026-12-05", keywords: ["bds", "基础认知", "认知"] },
  { id: "opx.five", zh: "OPX 五级：OPE 一人经营体、OPT 一人团队、OPD 一人部门、OPC 一人公司、OPG 一人集团。判级只看责任半径。", en: "OPX has five levels: OPE, OPT, OPD, OPC, OPG. Grade by radius of responsibility.", source: "智能个体进化全景 07 册", fetched: "2026-12-05", keywords: ["opx", "ope", "opc", "opg", "级别"] },
  { id: "opx.line", zh: "法人主体是分水岭：决定你能申请什么，不决定你能交付什么。OPD 与 OPG 目前无公开可核案例。", en: "Incorporation is a watershed: it changes what you can apply for, not what you can deliver.", source: "智能个体进化全景 07 册", fetched: "2026-12-05", keywords: ["法人", "分水岭", "政策"] },
  { id: "fde.four", zh: "FDE 四条件：供应方雇佣、嵌入客户现场、亲手写生产代码、对业务指标负责并回流产品。缺一条就变成别的生意。", en: "FDE needs four conditions: supplier-employed, embedded on site, writing production code, accountable for metrics.", source: "智能个体进化全景 08 册", fetched: "2026-12-05", keywords: ["fde", "交付", "驻场", "四条件"] },
  { id: "fde.loop", zh: "交付成本不降，FDE 就只是更贵的外包；回路上第 4 步要求第二单同行业，而不是更大。", en: "If delivery cost does not fall, FDE is just pricier outsourcing; the second deal should be same-industry.", source: "智能个体进化全景 08 册", fetched: "2026-12-05", keywords: ["回路", "外包", "复用"] },
  { id: "community.def", zh: "数命SPU社区由数命科技建设运营，在江岸智民里与光谷创新天地布局，两处合计近 8000 平方米，以真实订单为教材。", en: "The SPU Community runs in Zhiminli and Optics Valley Innovation World, nearly 8,000 m² total, with real orders as curriculum.", source: "数命SPU社区说明", fetched: "2026-12-05", keywords: ["社区", "智民里", "光谷", "8000"] },
  { id: "community.mode", zh: "创居一体：无固定工位，需要见客户或组队时使用共享展厅与共享工坊；AI 工坊负责真实订单的组织与交付。", en: "Live-work model: no fixed desks; shared showroom and workshop for client meetings and delivery.", source: "极目新闻 2026-10", fetched: "2026-12-05", keywords: ["创居", "共享工坊", "工位"] },
  { id: "zhiminli.geom", zh: "智民里是江岸百年老里份，6 栋文物建筑，红砖墙配石材窗套；街区从智民里到保元里约 3.7 公里。", en: "Zhiminli is a century-old lane with six heritage buildings; the historic street runs about 3.7 km.", source: "极目新闻 / 36氪 2026-11", fetched: "2026-12-05", keywords: ["智民里", "文物", "3.7", "街区"] },
  { id: "guanggu.role", zh: "光谷创新天地是数命科技的智能体托管社区总部所在地，产业底色是光电子信息与人工智能。", en: "Optics Valley Innovation World hosts Digital Life's agent-hosting community HQ, grounded in optoelectronics and AI.", source: "湖北日报 2026 / 官网", fetched: "2026-12-05", keywords: ["光谷", "创新天地", "托管", "产业"] },
  { id: "saig.basic", zh: "SAIG 2026 于 12 月 18–20 日在武汉江岸举办；108 位选手，两天共 16 小时（每天 10:00–18:00）；总奖池 US$100 万（50 万现金＋50 万算力额度）。", en: "SAIG 2026 runs Dec 18–20 in Jiang'an, Wuhan: 108 participants, 16 hours, US$1M prize pool.", source: "SAIG 官网", fetched: "2026-12-05", keywords: ["saig", "大赛", "奖池", "108", "比赛"] },
  { id: "saig.score", zh: "线下赛按订单金额累加总分；最终成绩现场 40%、市场检验 60%（至 2027-03-31），2027 年 4 月左右发奖。", en: "Final score: 40% on-site, 60% market validation through 2027-03-31.", source: "SAIG 官网", fetched: "2026-12-05", keywords: ["评分", "市场验证", "40", "60"] },
  { id: "saig.venue", zh: "主会场在数命SPU社区（智民里）；地铁江汉路站（2、6 号线）、大智路站（1、6 号线）可达；室内展馆碰卡进入，不做人脸识别。", en: "Main venue at Zhiminli; metro Jianghan Road or Dazhi Road; card entry, no face recognition.", source: "SAIG 官网", fetched: "2026-12-05", keywords: ["签到", "场地", "地铁", "智民里", "报名"] },
  { id: "dl.co", zh: "数命科技（武汉）有限公司总部在武汉，创始人罗弼文；自研 BIWEN 组织交付智能体、Mark 印、超脑引擎。", en: "Digital Life (Wuhan) Co., founded by Luo Biwen; products include BIWEN, Mark Print and the super-brain engine.", source: "数命SPU说明 / 官网", fetched: "2026-12-05", keywords: ["数命科技", "biwen", "罗弼文", "公司"] },
  { id: "dl.mark", zh: "Mark 印：手机碰一下唤起文物数字人，约 230 万张、约 90 万用户，95% 销往北美，单张 30 美元，服务全球 300 多家博物馆。", en: "Mark Print: tap a card to wake a digital guide; ~2.3M cards, ~900k users, 95% North America, 300+ museums.", source: "环球人物 2026-10 / 人民网", fetched: "2026-12-05", keywords: ["mark", "卡片", "文物", "博物馆"] },
  { id: "dl.biw", zh: "BIWEN 的组织交付智能体已为 32 个主体完成 400 多次生产力组织与交付；AIWIN 平台注册企业 3111 家。", en: "BIWEN has organized 400+ deliveries for 32 entities; the AIWIN platform registers 3,111 companies.", source: "数命SPU说明 / 湖北日报", fetched: "2026-12-05", keywords: ["biwen", "弼马温", "太白金星", "3111"] },
  { id: "dl.engine", zh: "超脑引擎是面向合法合规大模型的算力工厂，聚合多模型算力供 BIWEN 与 SPU 使用。", en: "The super-brain engine aggregates compliant model compute for BIWEN and SPU.", source: "湖北日报 2026", fetched: "2026-12-05", keywords: ["超脑引擎", "算力", "模型"] },
];

export interface Stop { name: string; time: string; cost: string; note?: string }
export interface TripRoute {
  id: string; name: string; en: string; season: string; page: string;
  tags: string[]; stops: Stop[]; tips: string[];
}
export const ROUTES: TripRoute[] = [
  { id: "r1", name: "江汉揽胜", en: "River & Crane Panorama", season: "四季", page: "168", tags: ["历史人文", "经典"],
    stops: [{ name: "龟山公园", time: "1.5–2 小时", cost: "免费" }, { name: "晴川阁", time: "20 分钟", cost: "免费·扫码预约" }, { name: "武汉长江大桥", time: "约 1 小时", cost: "免费" }, { name: "黄鹤楼公园", time: "2 小时", cost: "¥70" }, { name: "户部巷 / 斗级营", time: "晚餐", cost: "自理" }],
    tips: ["黄鹤楼建议提前预约购票", "全天步行约 8–10 公里，穿舒适鞋"] },
  { id: "r2", name: "浪漫赏花", en: "Cherry Blossom Route", season: "春", page: "170", tags: ["赏花", "春季"],
    stops: [{ name: "东湖樱花园", time: "2 小时", cost: "需购票" }, { name: "东湖游船至凌波门", time: "2 小时", cost: "单程 ¥40" }, { name: "武汉大学樱花大道", time: "2–3 小时", cost: "预约入校" }, { name: "昙华林", time: "2 小时", cost: "免费" }],
    tips: ["武大樱花季严格预约", "樱花园停车难，优先地铁"] },
  { id: "r3", name: "荆楚文脉", en: "Chu Culture Trail", season: "四季", page: "176", tags: ["文博", "历史人文"],
    stops: [{ name: "湖北省博物馆", time: "3–3.5 小时", cost: "免费·预约" }, { name: "东湖听涛景区", time: "2–2.5 小时", cost: "免费" }, { name: "凌波门栈道", time: "1 小时", cost: "免费" }, { name: "武汉大学", time: "2 小时", cost: "按政策" }, { name: "楚河汉街", time: "1.5 小时", cost: "自理" }],
    tips: ["省博提前 3–7 天预约", "编钟演出需另购票"] },
  { id: "r4", name: "都市漫游", en: "Old Hankow Walk", season: "四季", page: "178", tags: ["Citywalk", "历史人文"],
    stops: [{ name: "江汉关大楼", time: "1–1.5 小时", cost: "免费·预约" }, { name: "平和打包厂", time: "1.5 小时", cost: "免费" }, { name: "黎黄陂路 · 巴公房子", time: "1.5–2 小时", cost: "免费" }, { name: "古德寺", time: "1 小时", cost: "¥13" }, { name: "知音号夜游", time: "3–3.5 小时", cost: "需购票" }],
    tips: ["里份多为石板路，穿舒适鞋", "八七会议会址免费登记"] },
  { id: "r5", name: "红色印迹", en: "Revolutionary Sites", season: "四季", page: "182", tags: ["红色", "文博"],
    stops: [{ name: "武汉革命博物馆", time: "2 小时", cost: "免费" }, { name: "昙华林", time: "1.5 小时", cost: "免费" }, { name: "楚望台遗址公园", time: "1 小时", cost: "免费" }, { name: "八路军武汉办事处旧址", time: "1 小时", cost: "免费" }],
    tips: ["多为室内场馆，雨天友好"] },
  { id: "r6", name: "湖光山色", en: "East Lake Nature", season: "四季", page: "188", tags: ["自然", "骑行"],
    stops: [{ name: "听涛景区", time: "2 小时", cost: "免费" }, { name: "磨山风景区", time: "4 小时", cost: "部分收费" }, { name: "东湖之眼摩天轮", time: "1 小时", cost: "需购票" }, { name: "东湖绿道", time: "2 小时", cost: "免费" }],
    tips: ["绿道适合骑行与漫步", "节假日优先公共交通"] },
  { id: "r7", name: "乡村休闲", en: "Mulan Countryside", season: "春秋", page: "190", tags: ["亲子", "自然"],
    stops: [{ name: "木兰山", time: "半天", cost: "¥70" }, { name: "木兰草原", time: "半天–1 天", cost: "¥70" }, { name: "木兰天池", time: "半天", cost: "¥70" }, { name: "木兰云雾山", time: "半天", cost: "¥65" }],
    tips: ["适合 2–3 天微度假", "草原夜间常有篝火晚会"] },
  { id: "r8", name: "科技研学", en: "Tech & Science", season: "四季", page: "192", tags: ["科技", "亲子"],
    stops: [{ name: "湖北省科技馆", time: "3 小时", cost: "免费·预约" }, { name: "中国建筑科技馆", time: "2 小时", cost: "按公告" }, { name: "光谷空轨", time: "1 小时", cost: "需购票" }, { name: "光谷步行街", time: "晚餐", cost: "自理" }],
    tips: ["科技馆影院票需现场预约，名额紧张", "空轨为国内首条商业运营线路"] },
  { id: "r9", name: "潮玩乐园", en: "Fun & Play", season: "四季", page: "194", tags: ["亲子", "娱乐"],
    stops: [{ name: "武汉欢乐谷", time: "半天–1 天", cost: "需购票" }, { name: "武商梦时代", time: "3 小时", cost: "自理" }, { name: "武汉动物园", time: "3 小时", cost: "需购票" }],
    tips: ["周末排队较长，建议早到"] },
  { id: "r10", name: "地铁阅城", en: "Metro City Tour", season: "四季", page: "196", tags: ["地铁", "经典"],
    stops: [{ name: "琴台站 · 古琴台 / 龟山", time: "2 小时", cost: "免费" }, { name: "司门口黄鹤楼站", time: "3 小时", cost: "黄鹤楼 ¥70" }, { name: "江汉路站", time: "2 小时", cost: "自理" }, { name: "楚河汉街站", time: "2 小时", cost: "自理" }],
    tips: ["三日版：江湖全景 → 汉口漫游 → 赛博潮流", "一张地铁票串起三镇"] },
];

export interface Layer {
  id: string; code: string; name: string; en: string; depth: number;
  criteria: string; criteriaEn: string; scale: string; detail: string; source: string;
}
export const LAYERS: Layer[] = [
  { id: "bds", code: "BDS", name: "基础认知", en: "Awareness", depth: 0, criteria: "知道自己能用 AI 做什么", criteriaEn: "Know what you can hand to AI", scale: "认知状态 · 起点", detail: "不是组织，也不是职位，而是一种认知状态：分清哪些任务适合 AI、哪些仍需要人。", source: "screen-data.js · SPU_LAYERS" },
  { id: "spu", code: "SPU", name: "个体单元", en: "Individual unit", depth: 1, criteria: "独立判断／调用 AI／组织任务／完成交付／承担责任", criteriaEn: "Judge / use AI / organize / deliver / own the result", scale: "五项能力 · 六类画像", detail: "一个人加 AI，就是一个完整的生产单元；承担责任是最容易被忽略的一项。", source: "数命SPU说明 / 05 册" },
  { id: "opx", code: "OPX", name: "组织形态", en: "Organization", depth: 2, criteria: "一个人的组织半径能撑到多大", criteriaEn: "How far does your responsibility radius reach", scale: "OPE→OPT→OPD→OPC→OPG", detail: "五级刻度，每级只问一句；法人主体是分水岭，决定能申请什么，不决定能交付什么。", source: "07 册" },
  { id: "fde", code: "FDE", name: "交付形态", en: "Delivery", depth: 3, criteria: "从驻场到对结果负责", criteriaEn: "From being on site to owning outcomes", scale: "四条件 · 金字塔 · 回路", detail: "四条件缺一条就变成另一种生意；交付成本不降，就只是更贵的外包。", source: "08 册" },
];

export const OPX_LEVELS = [
  { code: "OPE", name: "一人经营体", q: "停下来两周就没有收入吗？" },
  { code: "OPT", name: "一人团队", q: "能替一个小组交出结果吗？" },
  { code: "OPD", name: "一人部门", q: "有一个必须负责的预算吗？" },
  { code: "OPC", name: "一人公司", q: "合同上盖章的是公司还是你？" },
  { code: "OPG", name: "一人集团", q: "你离开两周业务照转吗？" },
];

export const PRODUCTS = [
  { id: "biwen", name: "BIWEN", role: "组织交付智能体", desc: "模糊需求 → 任务拆解 → 市场比价 → 组织供给 → 验收交付。已为 32 个主体完成 400 多次组织交付。", source: "数命SPU说明 / 湖北日报" },
  { id: "mark", name: "Mark 印", role: "数字生命的身份证", desc: "碰一下唤起文物数字人，全球 300 多家博物馆在用；约 230 万张、90 万用户。", source: "环球人物 / 人民网" },
  { id: "engine", name: "超脑引擎", role: "算力聚合平台", desc: "聚合全球合法合规的大模型算力，供 BIWEN 与 SPU 使用。", source: "湖北日报" },
  { id: "community", name: "SPU 社区", role: "AI 实战社区", desc: "订单即教材，AI 工坊组织交付，以订单养才，培养 FDE 并孵化 OPC。", source: "数命SPU社区说明" },
];

export const PRODUCT_EN: Record<string, string> = {
  biwen: "Turns a vague request into tasks, finds the cheapest solution, then organizes suppliers and accepts delivery.",
  mark: "Tap a card to wake a cultural-relic guide; 300+ museums, about 2.3M cards and 900k users.",
  engine: "Aggregates compliant model compute for BIWEN and SPU.",
  community: "Real orders are the curriculum: AI workshops, learning by delivery, FDE training and OPC incubation.",
};

export const LAYER_DETAIL_EN: Record<string, string> = {
  bds: "Not an organization or a job title, but a state of mind: telling which tasks suit AI and which still need you.",
  spu: "One person plus AI is a complete production unit. Taking responsibility is the most overlooked ability.",
  opx: "Five levels, each with one question. Incorporation changes what you can apply for, not what you can deliver.",
  fde: "Miss one of the four conditions and it becomes another kind of business; if delivery cost never falls, it is pricier outsourcing.",
};

export const QUICK = ["必吃美食", "黄鹤楼", "3天行程", "SPU是什么", "怎么报名", "武汉历史", "气候"];

export function t(lang: Lang, zh: string, en: string): string {
  return lang === "zh" ? zh : en;
}

/** 英文降级词典：线路名称与常见时长/费用标签。 */
export const STOP_EN: Record<string, string> = {
  "龟山公园":"Guishan Park","晴川阁":"Qingchuan Pavilion","武汉长江大桥":"Wuhan Yangtze River Bridge",
  "黄鹤楼公园":"Yellow Crane Tower Park","户部巷 / 斗级营":"Hubu Alley / Doujiying",
  "东湖樱花园":"East Lake Cherry Blossom Garden","东湖游船至凌波门":"East Lake ferry to Lingbomen",
  "武汉大学樱花大道":"Wuhan University Cherry Blossom Avenue","昙华林":"Tanhualin",
  "湖北省博物馆":"Hubei Provincial Museum","东湖听涛景区":"East Lake Tingtao Area",
  "凌波门栈道":"Lingbomen Boardwalk","武汉大学":"Wuhan University","楚河汉街":"Chu River Han Street",
  "江汉关大楼":"Jianghanguan Customs House","平和打包厂":"Heping Packing Factory",
  "黎黄陂路 · 巴公房子":"Lihuangpi Rd · Bagong House","古德寺":"Gude Temple",
  "知音号夜游":"Zhiyinhao Night Cruise","武汉革命博物馆":"Wuhan Revolutionary Museum",
  "夜上黄鹤楼":"Night at Yellow Crane Tower","楚望台遗址公园":"Chuwangtai Heritage Park",
  "八路军武汉办事处旧址":"Eighth Route Army Wuhan Office","东湖荷园":"East Lake Lotus Garden",
  "沙湖公园":"Shahu Park","木兰山":"Mulan Mountain","木兰草原":"Mulan Grassland",
  "木兰天池":"Mulan Tianchi","木兰云雾山":"Mulan Yunwu Mountain",
  "湖北省科技馆":"Hubei Science & Technology Museum","中国建筑科技馆":"China Architecture Museum",
  "光谷空轨":"Optics Valley Suspended Monorail","光谷步行街":"Optics Valley Pedestrian Street",
  "武汉欢乐谷":"Happy Valley Wuhan","武商梦时代":"Wushang Dream Time","武汉动物园":"Wuhan Zoo",
  "琴台站 · 古琴台 / 龟山":"Qintai Station · Guqin Tai / Guishan",
  "司门口黄鹤楼站":"Simenkou Yellow Crane Tower Station","江汉路站":"Jianghan Road Station",
  "楚河汉街站":"Chuhehanjie Station",
};

export function enLabel(v: string): string {
  const pairs: [string, string][] = [
    ["免费·扫码预约", "free · QR reservation"], ["免费·预约", "free · reservation"],
    ["需购票", "ticketed"], ["部分收费", "partly charged"], ["按公告", "per notice"],
    ["按政策", "per policy"], ["自理", "self-arranged"], ["小时", "h"], ["分钟", "min"],
    ["半天–1 天", "half–1 day"], ["半天", "half day"], ["晚餐", "dinner"], ["单程", "one way"],
  ];
  let out = v;
  for (const [a, b] of pairs) out = out.split(a).join(b);
  return out;
}

export const TIPS_EN: Record<string, string> = {
  "黄鹤楼建议提前预约购票":"Book Yellow Crane Tower in advance",
  "全天步行约 8–10 公里，穿舒适鞋":"8–10 km on foot; wear comfortable shoes",
  "武大樱花季严格预约":"Wuhan University cherry season requires reservation",
  "樱花园停车难，优先地铁":"Parking is tight; take the metro",
  "省博提前 3–7 天预约":"Reserve the provincial museum 3–7 days ahead",
  "编钟演出需另购票":"The bell concert needs a separate ticket",
  "里份多为石板路，穿舒适鞋":"Stone-paved lanes; wear comfortable shoes",
  "八七会议会址免费登记":"August 7th site: free registration",
  "多为室内场馆，雨天友好":"Mostly indoors; rain-friendly",
  "绿道适合骑行与漫步":"The greenway suits cycling and walking",
  "节假日优先公共交通":"Prefer public transport on holidays",
  "适合 2–3 天微度假":"Good for a 2–3 day short break",
  "草原夜间常有篝火晚会":"Evening bonfire events on the grassland",
  "科技馆影院票需现场预约，名额紧张":"Theater tickets are on-site only and limited",
  "空轨为国内首条商业运营线路":"China's first commercial suspended monorail",
  "周末排队较长，建议早到":"Weekend queues; arrive early",
  "三日版：江湖全景 → 汉口漫游 → 赛博潮流":"3-day: panorama → Hankou → cyber",
  "一张地铁票串起三镇":"One metro ticket links all three towns",
};
