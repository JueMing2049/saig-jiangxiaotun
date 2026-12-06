import { Scroll, Text, View, signal } from "nsh";
import { Button, Carousel, CarouselContent, CarouselItem, CarouselPagination, CarouselPaginationItem } from "nsh/base";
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
  return (
    <Card title={t(lang(), "Top 10 经典线路", "Top 10 classic routes")} subtitle={t(lang(), "左右滑动 · 点卡片继续问", "Swipe · tap a card to ask")}>
      <Carousel index={index()} onChange={({ index: i }) => index.set(i)} style={{ gap: 12 }}>
        <CarouselContent style={{ height: 150 }}>
          <Each of={ROUTES}>
            {(r) => <CarouselItem style={{ width: "100%" }}>
              <Button onPress={() => send(lang() === "zh" ? r().name : r().en)} class="h-full w-full flex-col items-start gap-2 rounded-2xl border border-border/60 bg-card p-5 text-left active:opacity-80">
                <View class="w-full flex-row items-center justify-between">
                  <Text class="text-lg font-semibold text-foreground">{lang() === "zh" ? r().name : r().en}</Text>
                  <Text class="text-xs text-muted-foreground">P.{r().page}</Text>
                </View>
                <Text class="text-xs text-muted-foreground">{r().tags.join(" · ")}</Text>
                <Text class="text-sm leading-6 text-foreground">{r().stops.slice(0, 3).map((x) => x.name).join(" → ")}</Text>
              </Button>
            </CarouselItem>}
          </Each>
        </CarouselContent>
        <CarouselPagination>
          <Each of={ROUTES}>
            {(_, i) => <CarouselPaginationItem index={i()}>
              <View class={`h-1.5 rounded-full ${i() === index() ? "w-6 bg-primary" : "w-1.5 bg-muted"}`} />
            </CarouselPaginationItem>}
          </Each>
        </CarouselPagination>
      </Carousel>
      <EvidenceTag facts={[FACTS.find((x) => x.id === "wh.5a")!]} />
    </Card>
  );
}

export function ItineraryCard() {
  const day = signal(0);
  const f = filters();
  const chosen = (): TripRoute => ROUTES[routeSeed() % ROUTES.length];
  const dayCount = () => Math.max(1, Math.min(f.days, 3));
  const stopsForDay = (): Stop[] => {
    const r = chosen();
    const per = Math.ceil(r.stops.length / dayCount());
    const start = day() * per;
    return r.stops.slice(start, start + per);
  };
  const selectRoute = (id: string) => {
    const idx = ROUTES.findIndex((r) => r.id === id);
    if (idx >= 0) { routeSeed.set(idx); day.set(0); saveCard(); }
  };
  return (
    <Card title={t(lang(), `你的 ${f.days} 天武汉行程`, `Your ${f.days}-day trip`)} subtitle={t(lang(), `${f.season} · 预算${f.budget} · ${f.interest}`, `${f.season} · ${f.budget}`)}>
      <View class="gap-1.5">
        <Text class="text-xs text-muted-foreground">{t(lang(), "天数", "Days")}</Text>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={[1, 2, 3, 4]} key={(d) => d}>
            {(d) => <Pill label={`${d()}${t(lang(), "天", "d")}`} active={f.days === d()} onPress={() => { filters.update((x) => ({ ...x, days: d() })); day.set(0); }} />}
          </Each>
        </View>
        <Text class="text-xs text-muted-foreground">{t(lang(), "季节", "Season")}</Text>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={["四季", "春", "夏", "秋", "冬"]} key={(x) => x}>
            {(x) => <Pill label={x()} active={f.season === x()} onPress={() => filters.update((v) => ({ ...v, season: x() }))} />}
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
  const ans = () => answered();
  const passed = () => ans().filter(Boolean).length;
  const current = () => (passed() === 0 ? LAYERS[0] : LAYERS[Math.min(passed(), 3)]);
  const questions = [
    t(lang(), "我能说出今天就能交给 AI 的三件事，和三件必须自己做的事", "I can name three tasks to give AI and three to keep"),
    t(lang(), "五项能力中我至少能独立做到四项", "I can do at least four of the five abilities"),
    t(lang(), "我的组织半径已经超过一人经营体", "My radius goes beyond a one-person shop"),
    t(lang(), "我同时满足 FDE 四条件", "I meet all four FDE conditions"),
  ];
  return (
    <Card title={t(lang(), "你的四层坐标", "Your four-layer coordinate")} subtitle={t(lang(), "BDS → SPU → OPX → FDE · 由下往上", "Bottom-up, not four parallel cards")}>
      <View class="gap-2">
        <Each of={LAYERS.slice().reverse()} key={(x) => x.id}>
          {(x) => <View class="gap-0.5 rounded-xl border border-border/60 bg-background/70 p-3">
            <Text class="text-xs text-muted-foreground">{x().code} · {t(lang(), "深度", "depth")} {x().depth}</Text>
            <Text class="text-sm font-medium text-foreground">{lang() === "zh" ? x().name : x().en}</Text>
            <Text class="text-xs text-muted-foreground">{x().scale}</Text>
          </View>}
        </Each>
      </View>
      <View class="gap-2">
        <Each of={questions} key={(q) => q}>
          {(q, index) => <Button selected={ans()[index()] ?? false} onPress={() => { answered.update((l) => l.map((v, j) => (j === index() ? !v : v))); saveCard(); }} class="w-full flex-row items-start gap-3 rounded-xl border border-border px-3 py-2 text-left selected:border-primary">
            <Text class="text-sm text-foreground">{ans()[index()] ? "✓" : "○"}</Text>
            <Text class="flex-1 text-sm leading-6 text-foreground">{q()}</Text>
          </Button>}
        </Each>
      </View>
      <View class="gap-1 rounded-xl bg-muted/60 p-3">
        <Text class="text-sm font-medium text-foreground">{t(lang(), "位置：", "Position: ") + (lang() === "zh" ? current().name : current().en)}</Text>
        <Text class="text-xs text-muted-foreground">{t(lang(), "通过 ", "passed ") + passed() + "/4 · " + OPX_LEVELS[opxLevel()].code}</Text>
        <Text class="text-sm leading-6 text-foreground">{t(lang(), "下一步：先补短板，再把第二单限定在同行业验证复用。", "Next: close the gap, then make the second deal same-industry to prove reuse.")}</Text>
      </View>
      <EvidenceTag facts={factsOf("bds.").concat(factsOf("opx.")).concat(factsOf("fde."))} />
    </Card>
  );
}

export function TechCard() {
  return (
    <Card title={t(lang(), "数命科技", "Digital Life")} subtitle={t(lang(), "BIWEN · Mark 印 · 超脑引擎 · SPU 社区", "Products and community")}>
      <FactLines facts={factsOf("dl.co")} />
      <View class="gap-2">
        <Each of={PRODUCTS} key={(p) => p.id}>
          {(p) => <View class="gap-1 rounded-xl border border-border/60 bg-background/70 p-3">
            <Text class="text-sm font-semibold text-foreground">{p().name}</Text>
            <Text class="text-xs text-muted-foreground">{p().role}</Text>
            <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? p().desc : (PRODUCT_EN[p().id] ?? p().desc)}</Text>
          </View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <Pill label="BIWEN" onPress={() => send("BIWEN 是什么")} />
        <Pill label="Mark 印" onPress={() => send("Mark 印怎么用")} />
        <Pill label={t(lang(), "社区机制", "Community")} onPress={() => send(t(lang(), "社区怎么加入", "How to join"))} />
      </View>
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
