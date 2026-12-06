import { LayoutAnimation, signal, Storage, UrlScheme } from "nsh";
import { FACTS, ROUTES, QUICK, t, type Fact, type Lang } from "./data";
import { loadSettings, modelReply } from "./model";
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
    const r = pool[(routeSeed() + q.length) % pool.length];
    const stops = r.stops.map((s, i) => `${i + 1}. ${s.name} · ${s.time} · ${s.cost}`).join("\n");
    const head = t(l, `按 ${f.days} 天、${f.season}、预算${f.budget}配一条：${r.name}`, `For ${f.days} days / ${f.season}: ${r.en}`);
    return { text: `${head}\n${stops}\n${t(l, "来源：手册线路攻略 P." + r.page + "；点「换一换」在同档内轮换。", "Source: Wuhan Tourism Handbook P." + r.page)}`, facts: FACTS.filter((x) => x.id === "wh.5a"), followups: ["这条路线多少钱", "换一条", "黄鹤楼怎么去"] };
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

  if (/(spu|超级个体|是什么|what is)/i.test(lower)) {
    return { text: t(l, "SPU 是 AI 时代最小价值创造单元：一个人加 AI，就是一个完整的生产单元。它强调五项能力——独立判断、调用 AI、组织任务、完成交付、承担责任。", "SPU is the smallest value-creating unit in the AI era: one person plus AI, with five abilities: judge, use AI, organize, deliver and own the result."), facts: FACTS.filter((x) => x.id.startsWith("spu.")), followups: ["BDS 是什么", "OPX 五级", "FDE 四条件"] };
  }

  if (/(bds|基础认知|认知层)/i.test(lower)) {
    return { text: t(l, "BDS 是基础认知层，判据只有一句：知道自己能用 AI 做什么。它不是组织，也不是职位，而是一种认知状态。", "BDS is the awareness layer: knowing what you can hand to AI. It is a state of mind, not a job title."), facts: FACTS.filter((x) => x.id === "bds.def"), followups: ["SPU 是什么", "怎么开始", "OPX 五级"] };
  }

  if (/(opx|ope|opc|opg|级别|第几级)/i.test(lower)) {
    return { text: t(l, "OPX 五级按责任半径判：OPE 一人经营体 → OPT 一人团队 → OPD 一人部门 → OPC 一人公司 → OPG 一人集团。法人主体是分水岭，决定你能申请什么，不决定你能交付什么。", "OPX has five levels by responsibility radius: OPE → OPT → OPD → OPC → OPG. Incorporation changes what you can apply for, not what you can deliver."), facts: FACTS.filter((x) => x.id.startsWith("opx.")), followups: ["我能申请什么", "法人分水岭", "FDE 四条件"] };
  }

  if (/(fde|交付|驻场|外包)/i.test(lower)) {
    return { text: t(l, "FDE 要同时满足四条件：供应方雇佣、嵌入客户现场、亲手写生产代码、对业务指标负责并回流产品。缺一条就变成内部团队／远程交付／售前／驻场外包。", "FDE requires four conditions at once: supplier-employed, embedded, writing production code, accountable for metrics."), facts: FACTS.filter((x) => x.id.startsWith("fde.")), followups: ["怎么算 FDE", "交付成本", "五步回路"] };
  }

  if (/(社区|智民里|光谷|工坊|入驻)/i.test(lower)) {
    return { text: t(l, "数命SPU社区在江岸智民里与光谷创新天地，合计近 8000 平方米。智民里讲空间：6 栋文物、3.7 公里街区、共享工坊与创居模式；社区机制讲订单即教材、AI 工坊、以订单养才。", "The SPU Community spans Zhiminli and Optics Valley, nearly 8,000 m². Zhiminli is the space; the community runs on real orders."), facts: FACTS.filter((x) => x.id.startsWith("community.") || x.id === "zhiminli.geom"), followups: ["智民里怎么走", "社区怎么加入", "周边吃什么"] };
  }

  if (/(mark|卡片|文物|博物馆|数字人|印)/i.test(lower)) {
    return { text: t(l, "Mark 印：手机碰一下唤起文物数字人。约 230 万张、90 万用户，95% 销往北美，单张 30 美元，服务全球 300 多家博物馆。它只记录，不评判。", "Mark Print wakes a cultural-relic guide with a tap: ~2.3M cards, 300+ museums. It records without judging."), facts: FACTS.filter((x) => x.id === "dl.mark"), followups: ["Mark 印怎么用", "多少钱", "在哪买"] };
  }

  if (/(biwen|弼马温|超脑|算力|数命科技|公司)/i.test(lower)) {
    return { text: t(l, "数命科技（武汉）有限公司总部在武汉，创始人罗弼文。BIWEN 是组织交付智能体，已为 32 个主体完成 400 多次组织交付；超脑引擎提供多模型算力。", "Digital Life (Wuhan) builds BIWEN, Mark Print and the super-brain engine. BIWEN has organized 400+ deliveries for 32 entities."), facts: FACTS.filter((x) => x.id.startsWith("dl.")), followups: ["BIWEN 是什么", "超脑引擎", "Mark 印"] };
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
