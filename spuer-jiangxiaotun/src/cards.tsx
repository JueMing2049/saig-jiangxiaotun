import { Scroll, Text, View, signal } from "nsh";
import { Button } from "nsh/base";
import { Card, EvidenceTag, LinkButton, Pill } from "./ui";
import {
  FACTS, LAYERS, OPX_LEVELS, PRODUCTS, ROUTES, STOP_EN, TIPS_EN, PRODUCT_EN, LAYER_DETAIL_EN, enLabel, t,
  type Fact, type Stop, type TripRoute,
} from "./data";
import { answered, filters, goPod, lang, opxLevel, routeSeed, saveCard, send, summon } from "./store";

const factsOf = (prefix: string): Fact[] => FACTS.filter((f) => f.id.startsWith(prefix));

function FactLines(props: { facts: Fact[] }) {
  return (
    <View class="gap-2">
      <Each of={props.facts} key={(f: Fact) => f.id}>
        {(f) => <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? f().zh : f().en}</Text>}
      </Each>
    </View>
  );
}

export function WuhanCard() {
  const stats = [
    { v: "166", zh: "个湖泊", en: "lakes", note: "城区 43 个" },
    { v: "3", zh: "个国家 5A", en: "5A sites", note: "黄鹤楼 · 东湖 · 木兰" },
    { v: "21", zh: "个 4A 景区", en: "4A sites", note: "含省博 · 晴川阁" },
    { v: "9", zh: "全球科研城市", en: "research city", note: "2026 手册序言" },
  ];
  return (
    <Card title={t(lang(), "武汉，一眼看清", "Wuhan at a glance")} subtitle={t(lang(), "江城 · 三镇 · 百湖 · 文脉", "River city · three towns · lakes · heritage")}>
      <View class="flex-row flex-wrap gap-2">
        <Each of={stats} key={(s) => s.v + s.en}>
          {(s) => <View class="min-w-[120px] flex-1 gap-0.5 rounded-xl bg-muted/60 p-3">
            <Text class="text-xl font-semibold text-foreground">{s().v}</Text>
            <Text class="text-xs text-foreground">{lang() === "zh" ? s().zh : s().en}</Text>
            <Text class="text-xs text-muted-foreground">{s().note}</Text>
          </View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <Pill label={t(lang(), "必吃美食", "Must-eat food")} onPress={() => send(t(lang(), "必吃美食", "Must-eat food"))} />
        <Pill label={t(lang(), "黄鹤楼", "Yellow Crane Tower")} onPress={() => send(t(lang(), "黄鹤楼", "Yellow Crane Tower"))} />
        <Pill label={t(lang(), "气候", "Climate")} onPress={() => send(t(lang(), "气候", "Climate"))} />
      </View>
      <EvidenceTag facts={factsOf("wh.")} />
    </Card>
  );
}

export function RoutesCard() {
  const index = signal(0);
  const scroller = signal<any>(null);
  const step = 312;
  const go = (i: number) => {
    const next = Math.max(0, Math.min(ROUTES.length - 1, i));
    index.set(next);
    const ref = scroller();
    if (ref) ref.scrollTo({ x: next * step, animated: true });
  };
  return (
    <Card title={t(lang(), "Top 10 经典线路", "Top 10 classic routes")} subtitle={t(lang(), "左右滑动或点箭头 · 点卡片看完整路线", "Swipe or use arrows · tap a card for details")}>
      <View class="flex-row items-center justify-between">
        <Text class="text-sm text-muted-foreground">{t(lang(), "手册线路攻略", "Handbook routes")}</Text>
        <View class="flex-row items-center gap-2">
          <Button onPress={() => go(index() - 1)} class="h-8 w-8 items-center justify-center rounded-full border border-border bg-card active:opacity-70">
            <Text class="text-base text-foreground">‹</Text>
          </Button>
          <Text class="text-sm font-medium text-foreground">{String(index() + 1).padStart(2, "0")} / {ROUTES.length}</Text>
          <Button onPress={() => go(index() + 1)} class="h-8 w-8 items-center justify-center rounded-full border border-border bg-card active:opacity-70">
            <Text class="text-base text-foreground">›</Text>
          </Button>
        </View>
      </View>
      <Scroll ref={scroller as any} horizontal style={{ width: "100%" }}>
        <View class="flex-row gap-3 px-3">
          <Each of={ROUTES} key={(r) => r.id}>
            {(r, i) => <Button
              onPress={() => send(lang() === "zh" ? `详细介绍${r().name}这条路线` : `Tell me about the ${r().en} route`)}
              style={{ width: 300, height: 176, minWidth: 300 }}
              class="flex-col items-start gap-2 rounded-2xl border border-border/70 bg-card/90 p-4 text-left shadow-sm transition-all active:scale-[0.98] active:opacity-80"
            >
              <View class="w-full flex-row items-center justify-between">
                <View class="flex-row items-center gap-2">
                  <View class="h-7 w-7 items-center justify-center rounded-lg bg-primary/12"><Text class="text-xs font-semibold text-primary">{String(i() + 1).padStart(2, "0")}</Text></View>
                  <Text class="text-lg font-semibold text-foreground">{lang() === "zh" ? r().name : r().en}</Text>
                </View>
                <Text class="text-xs text-muted-foreground">P.{r().page}</Text>
              </View>
              <Text class="text-sm text-muted-foreground">{r().tags.join(" · ")}</Text>
              <Text style={{ numberOfLines: 2 }} class="text-base leading-6 text-foreground">{r().stops.slice(0, 3).map((x) => x.name).join(" → ")}</Text>
              <Text class="text-sm font-medium text-primary">{t(lang(), "看完整路线 →", "See the full route →")}</Text>
            </Button>}
          </Each>
        </View>
      </Scroll>
      <View class="flex-row items-center gap-1.5">
        <Each of={ROUTES} key={(r) => r.id}>
          {(r, i) => <Button onPress={() => go(i())} class="flex-1 py-1 active:opacity-70">
            <View class={`h-1.5 w-full rounded-full ${i() === index() ? "bg-primary" : "bg-muted"}`} />
          </Button>}
        </Each>
      </View>
      <EvidenceTag facts={[FACTS.find((x) => x.id === "wh.5a")!]} />
    </Card>
  );
}

export function ItineraryCard() {
  const day = signal(0);
  const f = () => filters();
  const chosen = (): TripRoute => ROUTES[routeSeed() % ROUTES.length];
  const dayCount = () => Math.max(1, Math.min(f().days, 4));
  const stopsForDay = (): Stop[] => {
    const r = chosen();
    const per = Math.ceil(r.stops.length / dayCount());
    const start = day() * per;
    return r.stops.slice(start, start + per);
  };
  const selectRoute = (id: string) => {
    const idx = ROUTES.findIndex((r) => r.id === id);
    if (idx >= 0) {
      routeSeed.set(idx);
      day.set(0);
      saveCard();
      send(lang() === "zh" ? `详细介绍${ROUTES[idx].name}这条路线` : `Tell me about the ${ROUTES[idx].en} route`);
    }
  };
  return (
    <Card title={t(lang(), `你的 ${f().days} 天武汉行程`, `Your ${f().days}-day trip`)} subtitle={t(lang(), `${f().season} · 预算${f().budget} · ${f().interest}`, `${f().season} · ${f().budget}`)}>
      <View class="gap-1.5">
        <Text class="text-xs text-muted-foreground">{t(lang(), "天数", "Days")}</Text>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={[1, 2, 3, 4]} key={(d) => d}>
            {(d) => <Pill label={`${d()}${t(lang(), "天", "d")}`} active={f().days === d()} onPress={() => { filters.update((x) => ({ ...x, days: d() })); day.set(0); }} />}
          </Each>
        </View>
        <Text class="text-xs text-muted-foreground">{t(lang(), "季节", "Season")}</Text>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={["四季", "春", "夏", "秋", "冬"]} key={(x) => x}>
            {(x) => <Pill label={x()} active={f().season === x()} onPress={() => filters.update((v) => ({ ...v, season: x() }))} />}
          </Each>
        </View>
      </View>
      <View class="gap-1.5">
        <View class="flex-row items-center justify-between">
          <Text class="text-xs font-medium text-muted-foreground">{t(lang(), "Top 10 经典线路 · 点选即换", "Top 10 routes · tap to switch")}</Text>
          <Text class="text-xs text-muted-foreground">{t(lang(), "当前 ", "Now ") + chosen().name}</Text>
        </View>
        <Scroll horizontal class="w-full">
          <View class="flex-row gap-1.5">
            <Each of={ROUTES} key={(r) => r.id}>
              {(r) => <Button selected={chosen().id === r().id} onPress={() => selectRoute(r().id)} class="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground">
                <Text class="text-xs">{r().name}</Text>
              </Button>}
            </Each>
          </View>
        </Scroll>
      </View>
      <View class="gap-1.5">
        <View class="flex-row items-center justify-between">
          <Text class="text-sm font-semibold text-foreground">{lang() === "zh" ? chosen().name : chosen().en}</Text>
          <Text class="text-xs text-muted-foreground">P.{chosen().page} · {chosen().tags.join(" / ")}</Text>
        </View>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={Array.from({ length: dayCount() }, (_, i) => i)} key={(i) => i}>
            {(i) => <Button selected={day() === i()} onPress={() => { day.set(i()); saveCard(); }} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground">
              <Text class="text-xs">Day {i() + 1}</Text>
            </Button>}
          </Each>
          <Pill label={t(lang(), "换一换", "Shuffle")} onPress={() => { routeSeed.update((v) => (v + 1) % ROUTES.length); day.set(0); }} />
        </View>
        <Text class="text-xs text-muted-foreground">{t(lang(), "Day ", "Day ") + (day() + 1) + " · " + stopsForDay().length + t(lang(), " 个点位", " stops")}</Text>
        <Each of={stopsForDay()} key={(x) => x.name}>
          {(x, i) => <View class="flex-row gap-3 border-b border-border/60 py-2">
            <View class="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
            <View class="h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Text class="text-xs text-foreground">{i() + 1}</Text></View>
            <Text class="flex-1 text-sm leading-6 text-foreground">{lang() === "zh" ? x().name : (STOP_EN[x().name] ?? x().name)}</Text>
            <Text class="text-xs text-muted-foreground">{lang() === "zh" ? x().time : enLabel(x().time)}</Text>
            <Text class="text-xs font-medium text-primary">{lang() === "zh" ? x().cost : enLabel(x().cost)}</Text>
          </View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={chosen().tips} key={(x) => x}>
          {(x) => <View class="rounded-full bg-muted px-3 py-1"><Text class="text-xs text-foreground">{lang() === "zh" ? x() : (TIPS_EN[x()] ?? x())}</Text></View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <LinkButton label={t(lang(), "换一条线路", "Another route")} onPress={() => { routeSeed.update((v) => (v + 1) % ROUTES.length); day.set(0); }} />
        <LinkButton primary label={t(lang(), "问这条路线", "Ask about this")} onPress={() => send(t(lang(), "详细介绍" + chosen().name + "这条路线", "Tell me about the " + chosen().en + " route"))} />
      </View>
      <EvidenceTag facts={[FACTS.find((x) => x.id === "wh.food")!]} />
    </Card>
  );
}

export function SaigCard() {
  const role = signal<"player" | "visitor" | "buyer" | "vendor">("player");
  const roles: { id: "player" | "visitor" | "buyer" | "vendor"; zh: string; en: string }[] = [
    { id: "player", zh: "我是选手", en: "Participant" },
    { id: "visitor", zh: "我是观众", en: "Visitor" },
    { id: "buyer", zh: "我要出单", en: "Buyer" },
    { id: "vendor", zh: "我要摆摊", en: "Vendor" },
  ];
  const steps = {
    player: [t(lang(), "线上赛：做接待员 + 演示视频", "Online: build receptionist + demo"), t(lang(), "线下赛：48 小时自选真实订单", "On-site: pick real orders"), t(lang(), "市场验证 3 个月，现场 40% + 市场 60%", "3-month validation, 40/60")],
    visitor: [t(lang(), "12.18–20 每天 10:00–20:00", "Dec 18–20, 10:00–20:00"), t(lang(), "六大主题区，按容量分时预约", "Six themed zones, timed entry"), t(lang(), "碰卡进入，不做人脸识别", "Tap-card entry, no face recognition")],
    buyer: [t(lang(), "交出一件真实的小事与验收标准", "Submit a real task and acceptance"), t(lang(), "选手现场自选、做完再选", "Makers pick and repeat"), t(lang(), "被采用的订单另签合同", "Accepted orders contracted separately")],
    vendor: [t(lang(), "黎黄陂路 100+ 摊位现场接单", "100+ booths, deliver on the spot"), t(lang(), "小店接入智能体与兑换券", "Shops join the agent and coupon network"), t(lang(), "主题区首发、试用与招聘会", "Launches, trials and hiring fair")],
  };
  return (
    <Card title="SAIG 2026" subtitle={t(lang(), "12.18–20 · 武汉江岸 · 108 位选手 · US$1M 奖池", "Dec 18–20 · Jiang'an, Wuhan · 108 makers · US$1M")}>
      <View class="flex-row flex-wrap gap-2">
        <View class="rounded-xl bg-muted/60 px-3 py-2"><Text class="text-lg font-semibold text-foreground">16</Text><Text class="text-xs text-muted-foreground">{t(lang(), "小时线下赛", "on-site hours")}</Text></View>
        <View class="rounded-xl bg-muted/60 px-3 py-2"><Text class="text-lg font-semibold text-foreground">45</Text><Text class="text-xs text-muted-foreground">{t(lang(), "非 AI 从业者名额", "non-AI seats")}</Text></View>
        <View class="rounded-xl bg-muted/60 px-3 py-2"><Text class="text-lg font-semibold text-foreground">5</Text><Text class="text-xs text-muted-foreground">{t(lang(), "处百年地标", "heritage venues")}</Text></View>
      </View>
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={roles} key={(x) => x.id}>
          {(x) => <Button selected={role() === x().id} onPress={() => role.set(x().id)} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground">
            <Text class="text-xs">{lang() === "zh" ? x().zh : x().en}</Text>
          </Button>}
        </Each>
      </View>
      <View class="gap-1.5">
        <Each of={steps[role()]} key={(x, i) => i}>
          {(x, i) => <View class="flex-row items-start gap-3 rounded-xl border border-border/60 bg-background/60 p-3">
            <View class="h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary"><Text class="text-xs text-primary-foreground">{i() + 1}</Text></View>
            <Text class="flex-1 text-sm leading-6 text-foreground">{x()}</Text>
          </View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <LinkButton label={t(lang(), "问这个身份", "Ask as this role")} onPress={() => send(lang() === "zh" ? roles.find((r) => r.id === role())!.zh : roles.find((r) => r.id === role())!.en)} />
        <LinkButton primary label={t(lang(), "打开官网", "Official site")} onPress={() => send(t(lang(), "SAIG 官网", "SAIG official site"))} />
      </View>
      <EvidenceTag facts={factsOf("saig.")} />
    </Card>
  );
}

export function CoordinateCard() {
  const step = signal(0);
  const bds = signal<boolean[]>([false, false, false]);
  const fde = signal<boolean[]>([false, false, false, false]);
  const steps = [
    { code: "BDS", zh: "基础认知", en: "Awareness", criteria: t(lang(), "知道自己能用 AI 做什么", "Know what to hand to AI") },
    { code: "SPU", zh: "个体单元", en: "Individual", criteria: t(lang(), "五项能力能否独立闭环", "Five abilities, delivered alone") },
    { code: "OPX", zh: "组织形态", en: "Organization", criteria: t(lang(), "一个人的组织半径能撑到多大", "How far your responsibility radius reaches") },
    { code: "FDE", zh: "交付形态", en: "Delivery", criteria: t(lang(), "从驻场到对结果负责", "From on-site to owning outcomes") },
  ];
  const abilities = [t(lang(), "独立判断", "Judge"), t(lang(), "调用 AI", "Use AI"), t(lang(), "组织任务", "Organize"), t(lang(), "完成交付", "Deliver"), t(lang(), "承担责任", "Own it")];
  const bdsTasks = [t(lang(), "找资料 / 整理表格", "Find and organize"), t(lang(), "写初稿 / 润色", "Draft and polish"), t(lang(), "定目标 / 拍板 / 担责", "Decide and own")];
  const fdeItems = [t(lang(), "供应方雇佣", "Supplier-employed"), t(lang(), "嵌入客户现场", "Embedded on site"), t(lang(), "亲手写生产代码", "Write production code"), t(lang(), "对指标负责并回流", "Own metrics and feed back")];
  const current = () => steps[step()];
  const pass = () => (step() === 0 ? bds().filter(Boolean).length : step() === 1 ? answered().filter(Boolean).length : step() === 2 ? opxLevel() + 1 : fde().filter(Boolean).length);
  return (
    <Card title={t(lang(), "四层进化坐标", "Four-layer coordinate")} subtitle={t(lang(), "BDS → SPU → OPX → FDE · 由下往上", "Bottom-up path, not four parallel cards")}>
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={steps} key={(x) => x.code}>
          {(x, i) => <Button selected={step() === i()} onPress={() => step.set(i())} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground">
            <Text class="text-xs">{x().code}</Text>
          </Button>}
        </Each>
      </View>
      <View class="gap-1 rounded-xl bg-primary/8 p-3">
        <Text class="text-base font-semibold text-foreground">{current().code} · {lang() === "zh" ? current().zh : current().en}</Text>
        <Text class="text-sm leading-6 text-foreground">{current().criteria}</Text>
        <Text class="text-xs text-muted-foreground">{t(lang(), "判据：", "Check: ") + pass() + " / 5"}</Text>
      </View>
      <If when={step() === 0}>
        <View class="gap-1.5">
          <Text class="text-xs text-muted-foreground">{t(lang(), "哪些能交给 AI？（前两类可交，最后一类必须自己来）", "Which can AI do?")}</Text>
          <Each of={bdsTasks} key={(x, i) => i}>
            {(x, i) => <Button selected={bds()[i()]} onPress={() => bds.update((v) => v.map((b, j) => (j === i() ? !b : b)))} class="w-full flex-row items-center gap-3 rounded-xl border border-border px-3 py-2 text-left selected:border-primary selected:bg-primary/10">
              <Text class="text-sm text-foreground">{bds()[i()] ? "✓" : "○"}</Text><Text class="flex-1 text-sm text-foreground">{x()}</Text>
            </Button>}
          </Each>
        </View>
      </If>
      <If when={step() === 1}>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={abilities} key={(x, i) => i}>
            {(x, i) => <Button selected={answered()[i()]} onPress={() => { answered.update((v) => v.map((b, j) => (j === i() ? !b : b))); saveCard(); }} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground selected:border-primary selected:bg-primary selected:text-primary-foreground">
              <Text class="text-xs">{x()}</Text>
            </Button>}
          </Each>
        </View>
      </If>
      <If when={step() === 2}>
        <View class="gap-1.5">
          <Each of={OPX_LEVELS} key={(x) => x.code}>
            {(x, i) => <Button selected={opxLevel() === i()} onPress={() => { opxLevel.set(i()); saveCard(); }} class="w-full flex-row items-center gap-3 rounded-xl border border-border px-3 py-2 text-left selected:border-primary selected:bg-primary/10">
              <Text class="text-xs font-medium text-primary">{x().code}</Text>
              <Text class="flex-1 text-sm text-foreground">{x().q}</Text>
            </Button>}
          </Each>
        </View>
      </If>
      <If when={step() === 3}>
        <View class="gap-1.5">
          <Each of={fdeItems} key={(x, i) => i}>
            {(x, i) => <Button selected={fde()[i()]} onPress={() => fde.update((v) => v.map((b, j) => (j === i() ? !b : b)))} class="w-full flex-row items-center gap-3 rounded-xl border border-border px-3 py-2 text-left selected:border-primary selected:bg-primary/10">
              <Text class="text-sm text-foreground">{fde()[i()] ? "✓" : "○"}</Text><Text class="flex-1 text-sm text-foreground">{x()}</Text>
            </Button>}
          </Each>
        </View>
      </If>
      <View class="gap-1 rounded-xl bg-muted/60 p-3">
        <Text class="text-sm font-medium text-foreground">{t(lang(), "你的位置", "Your position") + " · " + OPX_LEVELS[opxLevel()].code}</Text>
        <Text class="text-sm leading-6 text-foreground">{t(lang(), "下一步：先补当前层短板，再把第二单限定在同行业验证复用。", "Next: close this layer's gap, then make the second deal same-industry.")}</Text>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <LinkButton label={t(lang(), "BDS 是什么", "What is BDS")} onPress={() => send(t(lang(), "BDS 是什么", "What is BDS"))} />
        <LinkButton primary label={t(lang(), "问我的坐标", "Ask about my coordinate")} onPress={() => send(t(lang(), "我的 SPU 坐标", "My SPU coordinate"))} />
      </View>
      <EvidenceTag facts={factsOf("bds.").concat(factsOf("spu.")).concat(factsOf("opx.")).concat(factsOf("fde."))} />
    </Card>
  );
}

export function TechCard() {
  const demo = signal<string[]>([]);
  const metrics = [
    { v: "300+", l: t(lang(), "家博物馆", "museums") },
    { v: "230万", l: t(lang(), "张 Mark 印", "cards") },
    { v: "3111", l: t(lang(), "家企业注册", "companies") },
    { v: "11", l: t(lang(), "人团队", "person team") },
  ];
  const products = PRODUCTS;
  const runDemo = () => demo.set([
    t(lang(), "① 需求：做一个活动报名系统", "1. Need: an event signup system"),
    t(lang(), "② 拆任务：需求梳理 / 表单 / 通知 / 看板 / 验收", "2. Tasks: discovery / form / notice / dashboard / acceptance"),
    t(lang(), "③ 三段验收：技术交付 / 流程变化 / 业务指标", "3. Three-part acceptance"),
    t(lang(), "演示逻辑，非线上引擎。", "Demo logic, not the live engine."),
  ]);
  return (
    <Card title={t(lang(), "数命科技", "Digital Life")} subtitle={t(lang(), "BIWEN · Mark 印 · 超脑引擎 · SPU 社区", "Products and community")}>
      <View class="flex-row flex-wrap gap-2">
        <Each of={metrics} key={(m) => m.v}>
          {(m) => <View class="min-w-[110px] flex-1 gap-0.5 rounded-xl bg-muted/60 p-3">
            <Text class="text-lg font-semibold text-foreground">{m().v}</Text>
            <Text class="text-xs text-muted-foreground">{m().l}</Text>
          </View>}
        </Each>
      </View>
      <View class="gap-2">
        <Each of={products} key={(p) => p.id}>
          {(p) => <View class="gap-1 rounded-xl border border-border/60 bg-background/60 p-3">
            <View class="flex-row items-center gap-2">
              <View class="h-7 w-7 items-center justify-center rounded-lg bg-primary/10"><Text class="text-xs font-semibold text-primary">{p().name.slice(0, 1)}</Text></View>
              <Text class="text-sm font-semibold text-foreground">{p().name}</Text>
              <Text class="text-xs text-muted-foreground">{p().role}</Text>
            </View>
            <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? p().desc : (PRODUCT_EN[p().id] ?? p().desc)}</Text>
          </View>}
        </Each>
      </View>
      <View class="gap-1.5">
        <View class="flex-row flex-wrap gap-2">
          <Pill label={t(lang(), "BIWEN 演示", "BIWEN demo")} onPress={runDemo} />
          <Pill label="Mark 印" onPress={() => send(t(lang(), "Mark 印怎么用", "How to use Mark Print"))} />
          <Pill label={t(lang(), "社区机制", "Community")} onPress={() => send(t(lang(), "社区怎么加入", "How to join"))} />
        </View>
        <If when={demo().length > 0}>
          <View class="gap-1 rounded-xl bg-muted/60 p-3">
            <Each of={demo()} key={(x, i) => i}>
              {(x) => <Text class="text-sm leading-6 text-foreground">{x()}</Text>}
            </Each>
          </View>
        </If>
      </View>
      <LinkButton label={t(lang(), "打开官网", "Official site")} onPress={() => send(t(lang(), "SAIG 官网", "SAIG official site"))} />
      <EvidenceTag facts={factsOf("dl.")} />
    </Card>
  );
}

export function CommunityCard() {
  const tab = signal<"space" | "mechanism" | "join">("space");
  const tabs: { id: "space" | "mechanism" | "join"; label: string; en: string }[] = [
    { id: "space", label: "空间与服务", en: "Space" },
    { id: "mechanism", label: "运行机制", en: "Mechanism" },
    { id: "join", label: "怎么加入", en: "Join" },
  ];
  const space = [
    { k: t(lang(), "地铁", "Metro"), v: t(lang(), "江汉路站（2、6）／大智路站（1、6）", "Jianghan Rd / Dazhi Rd") },
    { k: t(lang(), "建筑", "Buildings"), v: t(lang(), "6 栋文物，红砖墙 + 石材窗套；3.7 公里街区", "Six heritage buildings, 3.7 km street") },
    { k: t(lang(), "共享", "Shared"), v: t(lang(), "展厅与工坊同层，见客户 / 组队 / 交付", "Showroom and workshop on one level") },
    { k: t(lang(), "周边", "Nearby"), v: t(lang(), "山海关路、兰陵路过早；万松园宵夜", "Breakfast lanes and late-night food") },
  ];
  const mechanism = [
    { k: "01", v: t(lang(), "订单即教材：真实需求拆成可验收任务", "Real orders as curriculum") },
    { k: "02", v: t(lang(), "AI 工坊组织人与智能体完成交付", "AI workshop organizes people and agents") },
    { k: "03", v: t(lang(), "以订单养才：在项目中学习", "Learn by delivering real orders") },
    { k: "04", v: t(lang(), "培养 FDE，孵化 OPC 一人公司", "Train FDE and incubate one-person companies") },
  ];
  const join = [
    { k: "01", v: t(lang(), "看官网入口：来帮忙 / 来合作 / 小店加入", "Find an entry on the official site") },
    { k: "02", v: t(lang(), "参加赛事或公开课，以真实订单学习", "Join events and learn with real orders") },
    { k: "03", v: t(lang(), "考核后接单；具体流程以官网为准", "Get assessed, then take orders") },
  ];
  const rows = () => (tab() === "space" ? space : tab() === "mechanism" ? mechanism : join);
  return (
    <Card title={t(lang(), "数命 SPU 社区", "SPU Community")} subtitle={t(lang(), "江岸智民里 × 光谷创新天地 · 近 8000㎡", "Zhiminli × Optics Valley · nearly 8,000 m²")}>
      <View class="flex-row flex-wrap gap-2">
        <View class="rounded-xl bg-muted/60 px-3 py-2"><Text class="text-lg font-semibold text-foreground">8000</Text><Text class="text-xs text-muted-foreground">m² · {t(lang(), "两处场地", "two sites")}</Text></View>
        <View class="rounded-xl bg-muted/60 px-3 py-2"><Text class="text-lg font-semibold text-foreground">6</Text><Text class="text-xs text-muted-foreground">{t(lang(), "栋文物", "heritage buildings")}</Text></View>
        <View class="rounded-xl bg-muted/60 px-3 py-2"><Text class="text-lg font-semibold text-foreground">3.7</Text><Text class="text-xs text-muted-foreground">{t(lang(), "公里街区", "km street")}</Text></View>
      </View>
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={tabs} key={(x) => x.id}>
          {(x) => <Button selected={tab() === x().id} onPress={() => tab.set(x().id)} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground">
            <Text class="text-xs">{lang() === "zh" ? x().label : x().en}</Text>
          </Button>}
        </Each>
      </View>
      <View class="gap-1.5">
        <Each of={rows()} key={(r, i) => i}>
          {(r) => <View class="flex-row items-start gap-3 rounded-xl border border-border/60 bg-background/60 p-3">
            <View class="min-w-[36px] rounded-lg bg-primary/10 px-2 py-1"><Text class="text-center text-xs font-medium text-primary">{r().k}</Text></View>
            <Text class="flex-1 text-sm leading-6 text-foreground">{r().v}</Text>
          </View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <LinkButton label={t(lang(), "智民里怎么走", "How to get there")} onPress={() => send(t(lang(), "智民里怎么走", "How to get to Zhiminli"))} />
        <LinkButton primary label={t(lang(), "社区怎么加入", "How to join")} onPress={() => send(t(lang(), "社区怎么加入", "How to join the community"))} />
      </View>
      <EvidenceTag facts={factsOf("community.").concat(factsOf("zhiminli."))} />
    </Card>
  );
}

export function SourcesCard() {
  const unique = (): { key: string; source: string; page: string; count: number }[] => {
    const map = new Map<string, { key: string; source: string; page: string; count: number }>();
    for (const f of FACTS) {
      const key = f.source + " · " + (f.page ?? "—");
      const hit = map.get(key);
      if (hit) hit.count += 1;
      else map.set(key, { key, source: f.source, page: f.page ?? "—", count: 1 });
    }
    return Array.from(map.values());
  };
  return (
    <Card title={t(lang(), "资料室", "Source room")} subtitle={t(lang(), "我只用这些资料回答你", "Every answer comes from these")}>
      <Each of={unique()} key={(x) => x.key}>
        {(x) => <View class="flex-row items-center justify-between border-b border-border/60 py-2">
          <Text class="flex-1 text-sm text-foreground">{x().source}</Text>
          <Text class="text-xs text-muted-foreground">{x().page} · {x().count}</Text>
        </View>}
      </Each>
    </Card>
  );
}

export function CardFor(props: { kind: string }) {
  switch (props.kind) {
    case "wuhan": return <WuhanCard />;
    case "routes": return <RoutesCard />;
    case "itinerary": return <ItineraryCard />;
    case "saig": return <SaigCard />;
    case "coordinate": return <CoordinateCard />;
    case "tech": return <TechCard />;
    case "community": return <CommunityCard />;
    case "sources": return <SourcesCard />;
    default: return <View />;
  }
}
