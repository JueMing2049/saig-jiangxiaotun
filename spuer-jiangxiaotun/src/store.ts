import { LayoutAnimation, signal, Storage, UrlScheme } from "nsh";
import { FACTS, ROUTES, QUICK, t, type Fact, type Lang } from "./data";
import { loadSettings, modelReply } from "./model";
import { playTap } from "./sound";
import { type A2UISpec } from "./a2ui";

export type Domain = "wuhan" | "spu" | "tech";
export type DockState = "docked" | "peek" | "full";
export type MsgKind = "wuhan" | "routes" | "itinerary" | "saig" | "coordinate" | "tech" | "community" | "sources";
export interface Msg { id: number; role: "user" | "bot"; text: string; facts?: Fact[]; kind?: MsgKind; spec?: A2UISpec }

export const domain = signal<Domain>("wuhan");
export const pod = signal("wuhan");
export const lang = signal<Lang>("zh");
export const theme = signal<"day" | "night">("day");
export const dockSide = signal<"left" | "right">("right");
export const sourcesOpen = signal(false);
export const settingsOpen = signal(false);
export const activeRail = signal("");
loadSettings();
export const thinking = signal(false);
export const followups = signal<string[]>(["3天行程", "SPU是什么", "怎么报名"]);
export const dockState = signal<DockState>("docked");
export const chatOpen = signal(false);
export const contextPod = signal("wuhan");
export const contextRoute = signal<string | null>(null);
export const messages = signal<Msg[]>([
  { id: 1, role: "bot", text: "你好！我是江小豚，武汉数命 SPU 城市 AI 接待员。想先了解哪一块？" },
]);
export const filters = signal({ days: 3, season: "四季", budget: "适中", interest: "历史人文" });
export const routeSeed = signal(0);
export const answered = signal<boolean[]>([false, false, false, false]);
export const opxLevel = signal(2);

let nextId = 2;

// 本机恢复：最近 40 条对话、当前泊位与坐标卡答案。不上传。
void Storage.getItem("jxt.chat").then((v) => {
  if (!v) return;
  try {
    const saved = JSON.parse(v) as Msg[];
    if (saved.length) {
      messages.set(saved);
      nextId = saved.reduce((m, x) => Math.max(m, x.id), 1) + 1;
    }
  } catch { /* 忽略损坏的本地记录 */ }
});
export function saveCard(): void {
  playTap();
  void Storage.setItem("jxt.card", JSON.stringify({ answered: answered(), opx: opxLevel() }));
}
void Storage.getItem("jxt.card").then((v) => {
  if (!v) return;
  try {
    const c = JSON.parse(v) as { answered: boolean[]; opx: number };
    if (Array.isArray(c.answered) && c.answered.length === 4) answered.set(c.answered);
    if (typeof c.opx === "number") opxLevel.set(c.opx);
  } catch { /* 忽略损坏记录 */ }
});
export function clearLocal(): void {
  void Storage.clear();
  messages.set([{ id: 1, role: "bot", text: t("zh", "已清除本机记录。", "Local records cleared.") }]);
  answered.set([false, false, false, false]);
  opxLevel.set(2);
  goPod("wuhan", false);
}

export const DOMAIN_PODS: Record<Domain, string[]> = {
  wuhan: ["wuhan", "guanggu", "zhiminli", "saig"],
  spu: ["bds", "spu", "opx", "fde"],
  tech: ["biwen", "mark", "engine", "community"],
};

export const POD_NAMES: Record<string, string> = {
  wuhan: "武汉", guanggu: "光谷", zhiminli: "智民里", saig: "SAIG",
  bds: "BDS", spu: "SPU", opx: "OPX", fde: "FDE",
  biwen: "BIWEN", mark: "Mark 印", engine: "超脑引擎", community: "SPU 社区",
};

export const POD_EN: Record<string, string> = {
  wuhan: "Wuhan", guanggu: "Optics Valley", zhiminli: "Zhiminli", saig: "SAIG",
  bds: "BDS", spu: "SPU", opx: "OPX", fde: "FDE",
  biwen: "BIWEN", mark: "Mark Print", engine: "Super-brain", community: "SPU Community",
};

const initialId = (UrlScheme.url() ?? "").split("#/")[1]?.split("?")[0] ?? "";
if (initialId && Object.values(DOMAIN_PODS).some((list) => list.indexOf(initialId) >= 0)) goPod(initialId, false);
void Storage.getItem("jxt.pod").then((v) => {
  if (!initialId && v && Object.values(DOMAIN_PODS).some((list) => list.indexOf(v) >= 0)) goPod(v, false);
});
export function podName(id: string, l: Lang = lang()): string {
  return l === "zh" ? (POD_NAMES[id] ?? id) : (POD_EN[id] ?? id);
}

export function goPod(id: string, push = true): void {
  LayoutAnimation.configureNext(LayoutAnimation.create(220, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity));
  const d = (Object.keys(DOMAIN_PODS) as Domain[]).find((k) => DOMAIN_PODS[k].indexOf(id) >= 0) ?? "wuhan";
  domain.set(d);
  pod.set(id);
  contextPod.set(id);
  contextRoute.set(null);
  if (push) UrlScheme.setUrl("#/" + id, { history: "push" });
  void Storage.setItem("jxt.pod", id);
}

export function goDomain(d: Domain): void {
  goPod(DOMAIN_PODS[d][0]);
}

// 点击「更多介绍／路线」：不是跳页，而是把小豚叫到当前上下文里。
export function summon(text: string, routeId?: string): void {
  contextPod.set(pod());
  contextRoute.set(routeId ?? null);
  dockState.set("full");
  chatOpen.set(true);
  pushBot(t(lang(), "正在看「" + podName(pod()) + "」——你想先从哪里问起？", "Looking at " + podName(pod(), "en") + ". What would you like to ask?"));
}

export function pushBot(text: string, facts?: Fact[], kind?: MsgKind, spec?: A2UISpec): void {
  messages.update((list) => [...list, { id: nextId++, role: "bot", text, facts, kind, spec }]);
}

/** 左侧能力/泊位点击：小豚先“想一下”，再把卡片作为它的回复说出来。 */
export function ask(kind: MsgKind, label: string, intro: string): void {
  playTap();
  messages.update((list) => [...list, { id: nextId++, role: "user", text: label }]);
  thinking.set(true);
  followups.set([]);
  setTimeout(() => {
    pushBot(intro, undefined, kind);
    thinking.set(false);
    followups.set(defaultFollowups());
    void Storage.setItem("jxt.chat", JSON.stringify(messages().slice(-40)));
  }, 360);
}

export function send(text: string): void {
  playTap();
  const q = text.trim();
  if (!q.length) return;
  messages.update((list) => [...list, { id: nextId++, role: "user", text: q }]);
  thinking.set(true);
  followups.set([]);
  setTimeout(async () => {
    const res = answer(q);
    const kind: MsgKind | undefined = /(行程|路线|几天|trip|route|itinerary)/i.test(q) ? "itinerary" : undefined;
    const remote = await modelReply(q);
    pushBot(remote ? remote.text : res.text, res.facts, kind, remote ? remote.spec : res.spec);
    followups.set(res.followups ?? defaultFollowups());
    thinking.set(false);
    void Storage.setItem("jxt.chat", JSON.stringify(messages().slice(-40)));
  }, 420);
}

function defaultFollowups(): string[] {
  const d = domain();
  const p = pod();
  if (p === "saig") return ["比赛哪天", "在哪个场地", "怎么报名"];
  if (d === "wuhan") return ["黄鹤楼怎么去", "3天行程", "必吃美食"];
  if (d === "spu") return ["BDS 是什么", "OPX 五级", "FDE 四条件"];
  if (d === "tech") return ["BIWEN 是什么", "Mark 印怎么用", "社区怎么加入"];
  return ["介绍武汉", "3天行程", "SPU是什么"];
}

export interface Answer { text: string; facts?: Fact[]; followups?: string[]; spec?: A2UISpec }

export function answer(q: string): Answer {
  const lower = q.toLowerCase();
  const l = lang();

  // 线路与行程优先：按筛选条件生成一条可执行路线。
  if (/(行程|路线|几天|3天|三天|游玩|怎么玩|trip|route|itinerary|day)/i.test(q)) {
    const f = filters();
    let pool = ROUTES.filter((r) => f.season === "四季" || r.season === f.season || r.season === "四季");
    if (!pool.length) pool = ROUTES.slice();
    const named = ROUTES.find((r) => q.indexOf(r.name) >= 0 || q.toLowerCase().indexOf(r.en.toLowerCase()) >= 0);
    const idx = named
      ? ROUTES.indexOf(named)
      : /(换一条|换一换|换一个|another)/i.test(q)
        ? (routeSeed() + 1) % ROUTES.length
        : routeSeed() % ROUTES.length;
    const r = ROUTES[idx];
    const stops = r.stops.map((s, i) => `${i + 1}. ${s.name} · ${s.time} · ${s.cost}`).join("\n");
    const tips = r.tips.map((x) => "· " + x).join("\n");
    const head = t(l, `${r.name}（手册线路攻略 P.${r.page}）：${r.tags.join(" / ")}`, `${r.en} (Handbook P.${r.page})`);
    const detailed = /(详细|介绍|怎么玩|tips)/i.test(q);
    return {
      text: `${head}\n${stops}${detailed ? "\n" + t(l, "旅行要点：", "Tips: ") + "\n" + tips : ""}\n${t(l, "来源：手册线路攻略 P." + r.page, "Source: Wuhan Tourism Handbook P." + r.page)}`,
      facts: FACTS.filter((x) => x.id === "wh.5a"),
      followups: [t(l, "换一条路线", "Another route"), t(l, "这条路线多少钱", "How much"), t(l, "怎么去", "How to get there")],
      spec: {
        a2ui: "1.0",
        title: r.name,
        subtitle: t(l, "手册线路攻略 P." + r.page + " · " + r.tags.join(" / "), "Handbook P." + r.page),
        blocks: [
          { type: "route", title: r.name, from: r.stops[0].name, to: r.stops[r.stops.length - 1].name, stops: r.stops.map((x) => x.name + " · " + x.time + " · " + x.cost), note: r.tips.join("；") },
          { type: "source", items: [{ name: "2026武汉旅游产品手册", page: "P." + r.page }] },
        ],
      },
    };
  }

  // SAIG：按用户身份分流，避免所有问题都回同一段介绍。
  if (/(观众|来逛逛|观赛|spectator)/i.test(q)) {
    return {
      text: t(l, "观众：12.18–20 每天 10:00–20:00，江岸百年老街六大主题区按容量分时预约，碰卡进入，不做人脸识别。票价与开售时间尚未公布，官网登记开票提醒。", "Visitors: Dec 18–20, 10:00–20:00, six themed zones, timed entry by tap-card, no face recognition. Ticket price and sale date are not announced yet."),
      facts: FACTS.filter((x) => x.id.startsWith("saig.")),
      followups: [t(l, "票务与人脸", "Tickets"), t(l, "展区在哪", "Venue"), t(l, "Mark 印", "Mark Print")],
      spec: { a2ui: "1.0", title: t(l, "观众 · 来逛逛", "Visitor · come and explore"), subtitle: "12.18–20 · 10:00–20:00", blocks: [
        { type: "timeline", items: [
          { time: "六大主题", title: t(l, "动手做 AI 作品", "Make your own AI work"), desc: t(l, "教育 / 生产力 / 生活 / 文娱 / 民生 / 未来产业", "Education, productivity, life, culture, care, future") },
          { time: "12.19 13:00", title: t(l, "时间胶囊", "Time capsule"), desc: t(l, "给家人或一年后的自己留一段话", "Leave a message for family or your future self") },
          { time: "12.20 09:30", title: t(l, "长者照护课", "Elder care class"), desc: t(l, "长者和家人一起学用 AI", "Learn AI with elders") },
        ] },
        { type: "link", items: [{ label: t(l, "官网登记开票提醒", "Register for ticket alerts"), url: "https://www.dlife.love/saig/", desc: "dlife.love/saig" }] },
      ] },
    };
  }
  if (/(出单|需求方|甲方|提交需求|buyer)/i.test(q)) {
    return {
      text: t(l, "出单方把一件真实的小事交出来当赛题：企业 AI 化与数据治理、AIGC 内容制作、个人智能体定制托管。选手自选、做完再选，按订单金额累加总分；被采用的订单另签合同，费用独立于奖金。", "Buyers submit real tasks in three categories: enterprise AI, AIGC content and personal agents. Makers pick orders, accumulate scores; accepted orders are contracted separately."),
      facts: FACTS.filter((x) => x.id.startsWith("saig.")),
      followups: [t(l, "怎么出单", "How to submit"), t(l, "联系方式", "Contact"), t(l, "比赛规则", "Rules")],
      spec: { a2ui: "1.0", title: t(l, "出单方 · 把需求变成赛题", "Buyer · turn needs into orders"), subtitle: t(l, "不抽订单佣金 · 按结果验收", "No order commission · accepted by outcome"), blocks: [
        { type: "timeline", items: [
          { time: "①", title: t(l, "交需求", "Submit"), desc: t(l, "说清问题、验收标准与预算", "Problem, acceptance and budget") },
          { time: "②", title: t(l, "现场接单", "Pick-up"), desc: t(l, "选手自选，做完再选", "Makers choose and repeat") },
          { time: "③", title: t(l, "签约交付", "Contract"), desc: t(l, "费用独立于奖金", "Payment separate from prizes") },
        ] },
        { type: "link", items: [{ label: t(l, "打开官网 · 来出单", "Official site · submit an order"), url: "https://www.dlife.love/saig/", desc: "dlife.love/saig" }] },
      ] },
    };
  }
  if (/(摆摊|参展|小店|vendor)/i.test(q)) {
    return {
      text: t(l, "摆摊：黎黄陂路 100 多个摊位，一人公司和个体工商户可现场接单、当场交付；小店可接入智能体、加入兑换券；参展可带产品进主题区让观众亲手试。", "Vendors: 100+ booths on Lihuangpi Road; shops can join the agent and coupon network; exhibitors let visitors try products."),
      facts: FACTS.filter((x) => x.id.startsWith("saig.")),
      followups: [t(l, "小店加入", "Join as a shop"), t(l, "来帮忙", "Volunteer"), t(l, "联系方式", "Contact")],
      spec: { a2ui: "1.0", title: t(l, "摆摊 / 参展 · 在老街开张", "Vendor · set up on the old street"), subtitle: t(l, "黎黄陂路 · 主题区 · 招聘会", "Old street, theme zones, hiring fair"), blocks: [
        { type: "timeline", items: [
          { time: "摆摊", title: "黎黄陂路", desc: t(l, "100+ 摊位直接面对客户", "100+ booths facing customers") },
          { time: "小店", title: t(l, "碰一下智能体", "Tap an agent"), desc: t(l, "兑换券换当天指定商品", "Coupons for designated goods") },
          { time: "参展", title: t(l, "主题区首发", "Theme zones"), desc: t(l, "产品试用与招聘会", "Trials and hiring fair") },
        ] },
        { type: "link", items: [{ label: t(l, "官网 · 来摆摊 / 参展", "Official site · vendor"), url: "https://www.dlife.love/saig/", desc: "dlife.love/saig" }] },
      ] },
    };
  }
  if (/(报名|比赛|saig|大赛|赛程|签到|场地|地铁|票)/i.test(lower)) {
    return {
      text: t(l, "SAIG 2026：12 月 18–20 日在武汉江岸举行，线下赛两天共 16 小时；108 位选手，总奖池 US$100 万。主会场在智民里，地铁江汉路站／大智路站可达。", "SAIG 2026 runs Dec 18–20 in Jiang'an, Wuhan: 108 makers, 16 hours, US$1M. Venue: Zhiminli."),
      facts: FACTS.filter((x) => x.id.startsWith("saig.")),
      followups: ["比赛哪天", "在哪个场地", "怎么报名"],
      spec: {
        a2ui: "1.0",
        title: t(l, "SAIG 2026 · 参赛入口", "SAIG 2026 · Entry"),
        subtitle: t(l, "报名与最新公告以官网为准", "Registration and updates on the official site"),
        blocks: [
          { type: "stats", items: [
            { value: "12.18–20", label: t(l, "线下赛", "On-site") },
            { value: "108", label: t(l, "位选手", "makers") },
            { value: "US$1M", label: t(l, "总奖池", "prize pool") },
          ] },
          { type: "link", items: [{ label: t(l, "打开 SAIG 官网报名 / 看公告", "Open SAIG official site"), url: "https://www.dlife.love/saig/", desc: t(l, "报名入口、赛程、票务与 FAQ", "Registration, schedule, tickets and FAQ") }] },
          { type: "source", items: [{ name: "SAIG 官网", page: "dlife.love" }] },
        ],
      },
    };
  }

  if (/(spu|超级个体|个体单元|super person)/i.test(lower)) {
    return {
      text: t(l, "SPU 是 AI 时代最小价值创造单元：一个人加 AI，就是一个完整的生产单元。五项能力缺一不可，其中承担责任最难替代。", "SPU is the smallest value-creating unit: one person plus AI. Five abilities, with responsibility the hardest to replace."),
      facts: FACTS.filter((x) => x.id.startsWith("spu.")),
      followups: [t(l, "BDS 是什么", "What is BDS"), t(l, "OPX 五级", "OPX levels"), t(l, "FDE 四条件", "FDE conditions")],
      spec: { a2ui: "1.0", title: t(l, "SPU · 个体单元", "SPU · individual unit"), subtitle: "U = P^S · " + t(l, "五项能力", "five abilities"), blocks: [
        { type: "stats", items: [{ value: "5", label: t(l, "项核心能力", "core abilities") }, { value: "U=P^S", label: t(l, "价值公式", "value formula") }] },
        { type: "list", items: [t(l, "独立判断", "Judge independently"), t(l, "调用 AI", "Use AI"), t(l, "组织任务", "Organize tasks"), t(l, "完成交付", "Deliver"), t(l, "承担责任", "Own the result")] },
        { type: "quote", text: t(l, "P 大于 1 时，S 才放大价值；P 小于 1 时，S 越大价值越接近零。", "Only when P > 1 does S multiply value.") },
      ] },
    };
  }

  if (/(bds|基础认知|认知层|awareness)/i.test(lower)) {
    return {
      text: t(l, "BDS 是基础认知层，判据只有一句：知道自己能用 AI 做什么。它不是组织，也不是职位，而是一种认知状态。", "BDS is the awareness layer: knowing what you can hand to AI. It is a state of mind, not a job title."),
      facts: FACTS.filter((x) => x.id.startsWith("bds.")),
      followups: [t(l, "SPU 是什么", "What is SPU"), t(l, "怎么开始", "How to start"), t(l, "OPX 五级", "OPX levels")],
      spec: { a2ui: "1.0", title: t(l, "BDS · 基础认知", "BDS · awareness"), subtitle: t(l, "知道自己能用 AI 做什么", "Know what to hand to AI"), blocks: [
        { type: "stats", items: [{ value: "01", label: t(l, "四层起点", "layer one") }, { value: "3", label: t(l, "类任务分拣", "task buckets") }] },
        { type: "list", items: [
          t(l, "可交给 AI：找资料、整理表格、写初稿、润色", "AI can: find, organize, draft, polish"),
          t(l, "必须自己来：定目标、拍板、承担责任", "You must: decide and own"),
          t(l, "不是组织，不是职位，是一种认知状态", "Not a role, not an organization"),
        ] },
        { type: "quote", text: t(l, "不知道什么能交给 AI，后面三层都无从谈起。", "Without this, the upper three layers cannot start.") },
      ] },
    };
  }

  if (/(opx|ope|opc|opg|级别|第几级)/i.test(lower)) {
    return {
      text: t(l, "OPX 五级只按责任半径判：停下来有没有收入、能不能替小组交结果、有没有部门预算、是否法人主体、离开两周是否照转。法人主体是分水岭，不是升级按钮。", "OPX has five levels by responsibility radius. Incorporation is a watershed, not an upgrade button."),
      facts: FACTS.filter((x) => x.id.startsWith("opx.")),
      followups: [t(l, "我能申请什么", "What can I apply for"), t(l, "法人分水岭", "Incorporation"), t(l, "FDE 四条件", "FDE conditions")],
      spec: { a2ui: "1.0", title: "OPX · " + t(l, "组织形态五级刻度", "five levels"), subtitle: t(l, "按序问，第一个「是」即停", "Ask in order; stop at the first yes"), blocks: [
        { type: "timeline", items: [
          { time: "OPE", title: t(l, "一人经营体", "One-person business"), desc: t(l, "停下来两周就没有收入？", "No income if you stop for two weeks?") },
          { time: "OPT", title: t(l, "一人团队", "One-person team"), desc: t(l, "能替一个小组交出结果？", "Can deliver for a small team?") },
          { time: "OPD", title: t(l, "一人部门", "One-person department"), desc: t(l, "有必须负责的预算？（无公开案例）", "Own a department budget?") },
          { time: "OPC", title: t(l, "一人公司", "One-person company"), desc: t(l, "合同上盖章的是公司？", "Does the company sign the contract?") },
          { time: "OPG", title: t(l, "一人集团", "One-person group"), desc: t(l, "离开两周业务照转？（无公开案例）", "Runs without you for two weeks?") },
        ] },
        { type: "quote", text: t(l, "OPE 不失败，OPG 不高级；注册主体决定能申请什么，不决定能交付什么。", "OPE is not failure, OPG is not superior.") },
      ] },
    };
  }

  if (/(fde|交付|驻场|外包)/i.test(lower)) {
    return {
      text: t(l, "FDE 要同时满足四条件：供应方雇佣、嵌入客户现场、亲手写生产代码、对业务指标负责并回流产品。缺一条就降级成另一种生意。", "FDE needs four conditions at once. Miss one and it becomes another kind of business."),
      facts: FACTS.filter((x) => x.id.startsWith("fde.")),
      followups: [t(l, "怎么算 FDE", "What counts as FDE"), t(l, "交付成本", "Delivery cost"), t(l, "五步回路", "Five-step loop")],
      spec: { a2ui: "1.0", title: t(l, "FDE · 交付形态", "FDE · delivery"), subtitle: t(l, "四条件同时成立才算", "All four conditions must hold"), blocks: [
        { type: "timeline", items: [
          { time: "①", title: t(l, "雇佣", "Employment"), desc: t(l, "由供应方派出，不是客户自招", "Sent by the supplier, not hired by the client") },
          { time: "②", title: t(l, "现场", "On site"), desc: t(l, "嵌入客户的系统、数据与流程", "Embedded in systems, data and workflow") },
          { time: "③", title: t(l, "写码", "Code"), desc: t(l, "亲手写生产代码，不是画架构图", "Write production code yourself") },
          { time: "④", title: t(l, "担责", "Accountability"), desc: t(l, "对业务指标负责并把问题带回产品", "Own metrics and feed problems back") },
        ] },
        { type: "quote", text: t(l, "交付成本不降，FDE 就只是更贵的外包；第二单要同行业，不是更大。", "If delivery cost never falls, FDE is just pricier outsourcing.") },
      ] },
    };
  }

  // 社区：空间 / 机制 / 加入三条路径，避免同一段话反复出现。
  if (/(怎么走|地铁|交通|地址|周边|吃什么|空间|展厅|工坊在哪)/i.test(q)) {
    return {
      text: t(l, "智民里在汉口历史风貌区，地铁江汉路站（2、6 号线）或大智路站（1、6 号线）可达。共享展厅与工坊在同层；附近山海关路、兰陵路过早，万松园宵夜。", "Zhiminli is in the Hankou historic district, reachable via Jianghan Road or Dazhi Road metro. Showroom and workshop are on one level; nearby breakfast and late-night streets."),
      facts: FACTS.filter((x) => x.id.startsWith("community.") || x.id === "zhiminli.geom"),
      followups: [t(l, "社区机制", "Mechanism"), t(l, "社区怎么加入", "How to join"), t(l, "SAIG 场地", "Venue")],
      spec: { a2ui: "1.0", title: t(l, "智民里 · 空间与服务", "Zhiminli · space & services"), subtitle: t(l, "6 栋文物 · 3.7 公里街区", "Six heritage buildings · 3.7 km"), blocks: [
        { type: "stats", items: [{ value: "6", label: t(l, "栋文物", "buildings") }, { value: "3.7", label: t(l, "公里街区", "km street") }, { value: "2", label: t(l, "条地铁线可达", "metro lines") }] },
        { type: "timeline", items: [
          { time: "地铁", title: t(l, "江汉路 / 大智路", "Jianghan Rd / Dazhi Rd"), desc: t(l, "2、6 号线 / 1、6 号线", "Lines 2/6 or 1/6") },
          { time: "空间", title: t(l, "共享展厅与工坊", "Showroom & workshop"), desc: t(l, "见客户、组队、共同交付", "Meet clients, team up, deliver") },
          { time: "周边", title: t(l, "过早与宵夜", "Breakfast & late night"), desc: t(l, "山海关路、兰陵路、万松园", "Shanhaiguan Rd, Lanling Rd, Wansongyuan") },
        ] },
      ] },
    };
  }
  if (/(加入|入驻|报名社区|怎么成为|how to join)/i.test(q)) {
    return {
      text: t(l, "官网列出「来帮忙」「来合作」「小店加入」等入口；具体加入流程资料里没有写，建议通过官网或赛事页登记，或邮件 developer@markyin.com 咨询。", "The official site lists volunteer, partner and shop entries. The exact joining process is not in the sources; use the site or email developer@markyin.com."),
      facts: FACTS.filter((x) => x.id.startsWith("community.")),
      followups: [t(l, "智民里怎么走", "How to get there"), t(l, "社区机制", "Mechanism"), t(l, "联系方式", "Contact")],
      spec: { a2ui: "1.0", title: t(l, "怎么加入 SPU 社区", "How to join the community"), subtitle: t(l, "从看到、学到，到接真实订单", "See it, learn it, deliver"), blocks: [
        { type: "timeline", items: [
          { time: "①", title: t(l, "看入口", "Find an entry"), desc: t(l, "来帮忙 / 来合作 / 小店加入", "Volunteer / partner / shop") },
          { time: "②", title: t(l, "参加赛事或公开课", "Join an event"), desc: t(l, "以真实订单为教材", "Real orders as curriculum") },
          { time: "③", title: t(l, "考核后接单", "Get assessed"), desc: t(l, "具体流程以官网为准", "Follow the official site") },
        ] },
        { type: "link", items: [{ label: t(l, "打开官网 · 来合作", "Official site · partner"), url: "https://www.dlife.love/saig/", desc: "developer@markyin.com" }] },
      ] },
    };
  }
  if (/(社区|智民里|光谷|工坊|入驻)/i.test(lower)) {
    return { text: t(l, "数命SPU社区在江岸智民里与光谷创新天地，合计近 8000 平方米。智民里讲空间：6 栋文物、3.7 公里街区、共享工坊与创居模式；社区机制讲订单即教材、AI 工坊、以订单养才。", "The SPU Community spans Zhiminli and Optics Valley, nearly 8,000 m². Zhiminli is the space; the community runs on real orders."), facts: FACTS.filter((x) => x.id.startsWith("community.") || x.id === "zhiminli.geom"), followups: ["智民里怎么走", "社区怎么加入", "周边吃什么"] };
  }

  if (/(mark|卡片|文物|博物馆|数字人|印)/i.test(lower)) {
    return {
      text: t(l, "Mark 印：手机碰一下唤起文物数字人；约 230 万张、90 万用户、95% 销往北美。它只记录，不评判。购买渠道资料里没有写，建议到官网或博物馆渠道查询。", "Mark Print wakes a cultural-relic guide with a tap. It records without judging."),
      facts: FACTS.filter((x) => x.id === "dl.mark"),
      followups: [t(l, "Mark 印怎么用", "How to use"), t(l, "多少钱", "Price"), t(l, "SAIG 集章", "SAIG stamping")],
      spec: { a2ui: "1.0", title: "Mark 印 · " + t(l, "数字生命的身份证", "digital identity"), subtitle: t(l, "碰一下，留下印记", "Tap and leave a mark"), blocks: [
        { type: "stats", items: [{ value: "230万", label: t(l, "张卡片", "cards") }, { value: "300+", label: t(l, "家博物馆", "museums") }, { value: "$30", label: t(l, "单张售价", "per card") }] },
        { type: "timeline", items: [
          { time: "①", title: t(l, "碰一下", "Tap"), desc: t(l, "手机 NFC 唤起文物数字人", "NFC wakes the digital guide") },
          { time: "②", title: t(l, "听讲解", "Listen"), desc: t(l, "边走边问，不按固定顺序", "Ask as you walk") },
          { time: "③", title: t(l, "留下印记", "Leave a mark"), desc: t(l, "记录一段话或一张照片，分享给同款持有人", "Record and share with other holders") },
        ] },
        { type: "quote", text: t(l, "它只记录，不评判。", "It records, without judging.") },
      ] },
    };
  }

  if (/(biwen|弼马温|超脑|算力|数命科技|公司)/i.test(lower)) {
    return {
      text: t(l, "数命科技（武汉）总部在武汉，创始人罗弼文。BIWEN 把模糊需求拆成任务并组织人与 AI 交付；超脑引擎提供多模型算力；11 人团队每周四天工作制。", "Digital Life builds BIWEN, the super-brain engine and Mark Print; an 11-person team on a four-day week."),
      facts: FACTS.filter((x) => x.id.startsWith("dl.")),
      followups: [t(l, "BIWEN 是什么", "What is BIWEN"), t(l, "超脑引擎", "Super-brain"), t(l, "Mark 印", "Mark Print")],
      spec: { a2ui: "1.0", title: t(l, "数命科技 · 组织交付", "Digital Life · delivery"), subtitle: t(l, "让每个人都能成为一支队伍", "Everyone can be a whole team"), blocks: [
        { type: "stats", items: [{ value: "32", label: t(l, "个主体", "entities") }, { value: "400+", label: t(l, "次组织交付", "deliveries") }, { value: "3111", label: t(l, "家企业注册", "companies") }] },
        { type: "timeline", items: [
          { time: "弼马温", title: t(l, "需求 → 任务", "Need → tasks"), desc: t(l, "把模糊问题拆成可执行任务并找方案", "Split vague requests into tasks") },
          { time: "太白金星", title: t(l, "找供给 → 验收", "Match → accept"), desc: t(l, "匹配个人、OPC 或智能体并验收交付", "Match suppliers and accept delivery") },
          { time: "超脑引擎", title: t(l, "算力底座", "Compute base"), desc: t(l, "支持全球合法合规的大模型调用", "Compliant multi-model compute") },
        ] },
        { type: "link", items: [{ label: t(l, "打开官网", "Official site"), url: "https://www.dlife.love/", desc: "dlife.love" }] },
      ] },
    };
  }

  // 关键词命中事实
  const hit = FACTS.filter((f) => f.keywords.some((k) => lower.indexOf(k.toLowerCase()) >= 0));
  if (hit.length) {
    const picked = hit.slice(0, 3);
  const text = l === "zh" ? picked.map((f) => f.zh).join("\n") : picked.map((f) => f.en).join("\n");
  const urls: { label: string; url: string; desc?: string }[] = [];
  for (const f of picked) {
    for (const u of (f.zh.match(/https?:\/\/[^\s，。)）]+/g) ?? [])) {
      const clean = u.replace(/[.,;]$/, "");
      if (!urls.some((x) => x.url === clean)) urls.push({ label: clean.replace(/^https?:\/\//, ""), url: clean });
    }
  }
  return {
    text,
    facts: picked,
    followups: ["再问一层", "换个问法", "看资料来源"],
    spec: {
      a2ui: "1.0",
      title: t(l, "小豚查到了这些", "What Xiaotun found"),
      subtitle: t(l, "以下每条都可追溯", "Every line is traceable"),
      blocks: (() => {
        const blocks: A2UISpec["blocks"] = [{ type: "text", text }];
        if (urls.length) blocks.push({ type: "link", items: urls.map((u) => ({ label: u.label, url: u.url, desc: u.desc ?? "" })) });
        blocks.push({ type: "source", items: picked.map((f) => ({ name: f.source, page: f.page ?? "" })) });
        return blocks;
      })(),
    },
  };
  }

  return {
    text: t(l, "这几份资料里没有写这个问题。你可以换个说法，或者到 SAIG 官网查最新公告。", "These sources do not cover that question. Try another phrasing, or check the SAIG official site."),
    spec: {
      a2ui: "1.0",
      title: t(l, "去官网找答案", "Find it on the official site"),
      subtitle: t(l, "资料里没有的部分，官网可能有更新", "The official site may have newer details"),
      blocks: [
        { type: "text", text: t(l, "赛事报名、开票与日程以官网公告为准。", "Registration, tickets and schedule follow the official announcements.") },
        { type: "link", items: [{ label: "dlife.love", url: "https://www.dlife.love/", desc: t(l, "SAIG 数命 SPU 国际 AI 大赛官网", "SAIG official site") }] },
      ],
    },
  };
}

export function quickQuestions(): string[] {
  return QUICK.map((q) => q);
}
