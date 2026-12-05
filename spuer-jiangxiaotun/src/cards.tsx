import { Text, View, signal } from "nsh";
import { Button, Carousel, CarouselContent, CarouselItem, CarouselPagination, CarouselPaginationItem } from "nsh/base";
import { Card, EvidenceTag, LinkButton, Pill } from "./ui";
import {
  FACTS, LAYERS, OPX_LEVELS, PRODUCTS, ROUTES, STOP_EN, TIPS_EN, PRODUCT_EN, LAYER_DETAIL_EN, enLabel, t,
  type Fact,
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
  const activeDay = signal(0);
  const chosen = ROUTES[(routeSeed() + filters().days) % ROUTES.length];
  return (
    <Card title={t(lang(), `你的 ${filters().days} 天武汉行程`, `Your ${filters().days}-day trip`)} subtitle={t(lang(), `${filters().season} · 预算${filters().budget} · ${filters().interest}`, `${filters().season} · ${filters().budget}`)}>
      <View class="flex-row flex-wrap gap-2">
        <Each of={[1, 2, 3]} key={(d) => d}>
          {(d) => <Button selected={activeDay() === d() - 1} onPress={() => { activeDay.set(d() - 1); saveCard(); }} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground selected:border-primary selected:bg-primary selected:text-primary-foreground">
            <Text class="text-xs">Day {d()}</Text>
          </Button>}
        </Each>
        <Pill label={t(lang(), "换一换", "Shuffle")} onPress={() => routeSeed.update((v) => v + 1)} />
      </View>
      <Text class="text-base font-semibold text-foreground">{lang() === "zh" ? chosen.name : chosen.en}</Text>
      <Each of={chosen.stops} key={(x) => x.name}>
        {(x, i) => <View class="flex-row gap-3 border-b border-border/60 py-2">
          <View class="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
          <View class="h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Text class="text-xs text-foreground">{i() + 1}</Text></View>
          <Text class="flex-1 text-sm leading-6 text-foreground">{lang() === "zh" ? x().name : (STOP_EN[x().name] ?? x().name)}</Text>
          <Text class="text-xs text-muted-foreground">{lang() === "zh" ? x().time : enLabel(x().time)}</Text>
          <Text class="text-xs font-medium text-primary">{lang() === "zh" ? x().cost : enLabel(x().cost)}</Text>
        </View>}
      </Each>
      <View class="flex-row flex-wrap gap-2">
        <Each of={chosen.tips} key={(x) => x}>
          {(x) => <View class="rounded-full bg-muted px-3 py-1"><Text class="text-xs text-foreground">{lang() === "zh" ? x() : (TIPS_EN[x()] ?? x())}</Text></View>}
        </Each>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <LinkButton label={t(lang(), "换一条", "Another")} onPress={() => send(t(lang(), "换一条路线", "Another route"))} />
        <LinkButton primary label={t(lang(), "问这条路线", "Ask about this")} onPress={() => summon(chosen.name, chosen.id)} />
      </View>
      <EvidenceTag facts={[FACTS.find((x) => x.id === "wh.food")!]} />
    </Card>
  );
}

export function SaigCard() {
  return (
    <Card title="SAIG 2026" subtitle={t(lang(), "12.18–20 · 武汉江岸 · 108 位选手", "Dec 18–20 · Jiang'an, Wuhan · 108 makers")}>
      <FactLines facts={factsOf("saig.")} />
      <View class="flex-row flex-wrap gap-2">
        <Each of={[t(lang(), "我是选手", "I'm a participant"), t(lang(), "我是观众", "I'm a visitor"), t(lang(), "我要出单", "I have an order"), t(lang(), "我要摆摊", "I want a booth")]} key={(x) => x}>
          {(x) => <Pill label={x()} onPress={() => send(x())} />}
        </Each>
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
  return (
    <Card title={t(lang(), "数命 SPU 社区", "SPU Community")} subtitle={t(lang(), "订单即教材 · 在江岸智民里与光谷", "Real orders as curriculum")}>
      <FactLines facts={factsOf("community.").concat(factsOf("zhiminli."))} />
      <View class="flex-row flex-wrap gap-2">
        <Pill label={t(lang(), "空间怎么用", "The space")} onPress={() => send(t(lang(), "智民里怎么走", "How to get to Zhiminli"))} />
        <Pill label={t(lang(), "怎么加入", "How to join")} onPress={() => send(t(lang(), "社区怎么加入", "How to join"))} />
      </View>
      <EvidenceTag facts={factsOf("community.")} />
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
