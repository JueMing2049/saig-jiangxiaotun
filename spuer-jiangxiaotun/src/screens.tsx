import { Scroll, Text, View, signal, type JSX } from "nsh";
import { Button, Carousel, CarouselContent, CarouselItem, CarouselPagination, CarouselPaginationItem } from "nsh/base";
import { Image, LayoutAnimation, createAnimatedValue } from "nsh";
import mascot from "../assets/mascot-front.png";
import towerIcon from "../assets/icons/tower.svg";
import communityIcon from "../assets/icons/community.svg";
import mapIcon from "../assets/icons/map.svg";
import aiIcon from "../assets/icons/ai.svg";
import labIcon from "../assets/icons/lab.svg";
import { Card, EvidenceTag, FeatureTile, LinkButton, Pill, Row } from "./ui";
import {
  FACTS, LAYERS, OPX_LEVELS, PRODUCTS, ROUTES, STOP_EN, TIPS_EN, PRODUCT_EN, LAYER_DETAIL_EN, enLabel, t,
  type Fact, type TripRoute,
} from "./data";
import {
  answered, filters, goPod, lang, opxLevel,
  routeSeed, saveCard, summon,
} from "./store";

function factsOf(prefix: string): Fact[] {
  return FACTS.filter((f) => f.id.startsWith(prefix));
}

function FactBlock(props: { facts: Fact[] }) {
  return (
    <View class="gap-1.5">
      <Each of={props.facts} key={(f: Fact) => f.id}>
        {(f) => <View class="gap-0.5">
          <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? f().zh : f().en}</Text>
        </View>}
      </Each>
    </View>
  );
}

function MoreButton(props: { routeId?: string; label?: string }) {
  return (
    <LinkButton
      primary
      label={props.label ?? t(lang(), "更多介绍 / 路线", "More / route")}
      onPress={() => summon(t(lang(), "展开这个泊位", "Open this berth"), props.routeId)}
    />
  );
}

// ---------- A 域 ----------
const heroScroll = createAnimatedValue(0);

export function WuhanScreen() {
  const fold = heroScroll.interpolate({ inputRange: [0, 180], outputRange: [0, 1] });
  const activeDay = signal(0);
  const routeIndex = signal(0);
  const chosen = (): TripRoute => {
    const f = filters();
    let pool = ROUTES.filter((r) => filters().season === "四季" || r.season === filters().season);
    if (!pool.length) pool = ROUTES.slice();
    return pool[(routeSeed() + filters().days) % pool.length];
  };

  return (
    <Scroll scrollValue={heroScroll} class="flex-1">
      <View class="mx-auto w-full max-w-4xl gap-4 px-4 pb-28 pt-6">
        <Card class="bg-card/90" style={{ opacity: fold.interpolate({ inputRange: [0, 1], outputRange: [1, 0.2] }), transform: [{ translateY: fold.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }) }] }}>
          <View class="flex-row items-center gap-4">
            <Image src={mascot} class="h-16 w-16 rounded-full" />
            <View class="flex-1 gap-1">
              <Text role="header" class="text-2xl font-semibold text-foreground">{t(lang(), "你好！我是江小豚", "Hello! I'm Jiang Xiaotun")}</Text>
              <Text class="text-sm leading-6 text-muted-foreground">{t(lang(), "武汉数命 SPU 城市 AI 接待员 · 问我任何关于武汉、社区、行程与 SAIG 的问题", "Wuhan SPU city AI receptionist · Ask me about Wuhan, the community, trips or SAIG")}</Text>
            </View>
          </View>
          <View class="flex-row flex-wrap gap-2">
            <FeatureTile icon={towerIcon} label={t(lang(), "介绍武汉", "Wuhan")} onPress={() => goPod("wuhan")} />
            <FeatureTile icon={communityIcon} label={t(lang(), "SPU 社区", "SPU Community")} onPress={() => goPod("zhiminli")} />
            <FeatureTile icon={mapIcon} label={t(lang(), "旅游规划", "Trip planner")} onPress={() => summon(t(lang(), "3天行程", "3-day trip"))} />
            <FeatureTile icon={aiIcon} label={t(lang(), "SPU 与 SAIG", "SPU & SAIG")} onPress={() => goPod("saig")} />
            <FeatureTile icon={labIcon} label={t(lang(), "数命科技", "Digital Life")} onPress={() => goPod("biwen")} />
          </View>
        </Card>
        <Card title={t(lang(), "武汉 · 一眼看清", "Wuhan at a glance")} subtitle={t(lang(), "地理 · 三镇 · 湖泊 · 文脉", "Geography · three towns · lakes · heritage")}>
          <FactBlock facts={factsOf("wh.")} />
        </Card>

        <Card title={t(lang(), "Top 10 经典线路", "Top 10 classic routes")} subtitle={t(lang(), "左右滑动切换 · 点卡片直接问江小豚", "Swipe to browse · tap a card to ask")}>
          <Carousel index={routeIndex()} onChange={({ index }) => routeIndex.set(index)} style={{ gap: 12 }}>
            <CarouselContent style={{ height: 150 }}>
              <Each of={ROUTES}>
                {(r) => <CarouselItem style={{ width: "100%" }}>
                  <Button onPress={() => summon(lang() === "zh" ? r().name : r().en, r().id)} class="h-full w-full flex-col items-start gap-2 rounded-2xl border border-border/60 bg-card/90 p-5 text-left shadow-sm active:opacity-80">
                    <View class="flex-row items-center justify-between">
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
                  <View class={`h-1.5 rounded-full ${i() === routeIndex() ? "w-6 bg-primary" : "w-1.5 bg-muted"}`} />
                </CarouselPaginationItem>}
              </Each>
            </CarouselPagination>
          </Carousel>
        </Card>

        <Card title={t(lang(), `你的 ${filters().days} 天武汉行程`, `Your ${filters().days}-day Wuhan trip`)} subtitle={t(lang(), `${filters().season} · 预算${filters().budget} · ${filters().interest}`, `${filters().season} · ${filters().budget}`)}>
          <View class="flex-row flex-wrap gap-2">
            <Pill label={`${filters().days}${t(lang(), "天", "d")}`} active onPress={() => {}} />
            <Pill label={filters().season} active onPress={() => {}} />
            <Pill label={t(lang(), "预算适中", "Mid budget")} active onPress={() => {}} />
            <Pill label={filters().interest} active onPress={() => {}} />
            <Pill label={t(lang(), "汉味美食", "Local food")} onPress={() => summon(t(lang(), "必吃美食", "Must-eat food"))} />
          </View>
          <View class="flex-row flex-wrap gap-2">
            <Each of={[1, 2, 3]} key={(d) => d}>
              {(d) => <Button selected={activeDay() === d() - 1} onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.create(200, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity)); activeDay.set(d() - 1); }} class="rounded-full border border-border px-3 py-1.5 text-xs text-foreground selected:border-primary selected:bg-primary selected:text-primary-foreground">
                <Text class="text-xs">Day {d()}</Text>
              </Button>}
            </Each>
          </View>
          <View class="gap-0">
            <Text class="mb-2 text-base font-semibold text-foreground">{lang() === "zh" ? chosen().name : chosen().en}</Text>
            <Each of={chosen().stops} key={(x) => x.name}>
              {(x, i) => <View class="flex-row gap-3 border-b border-border/60 py-2">
                <View class="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                <View class="h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Text class="text-xs text-foreground">{i() + 1}</Text></View>
                <Text class="flex-1 text-sm leading-6 text-foreground">{lang() === "zh" ? x().name : (STOP_EN[x().name] ?? x().name)}</Text>
                <Text class="text-xs text-muted-foreground">{lang() === "zh" ? x().time : enLabel(x().time)}</Text>
                <Text class="text-xs font-medium text-primary">{lang() === "zh" ? x().cost : enLabel(x().cost)}</Text>
              </View>}
            </Each>
          </View>
          <View class="flex-row flex-wrap gap-2">
            <View class="rounded-full bg-muted px-3 py-1"><Text class="text-xs text-foreground">{t(lang(), "住宿 · 江汉路 / 楚河汉街", "Stay · Jianghan Rd / Han Street")}</Text></View>
            <View class="rounded-full bg-muted px-3 py-1"><Text class="text-xs text-foreground">{t(lang(), "餐饮 · 户部巷 / 粮道街", "Food · Hubu Alley / Liangdao St")}</Text></View>
          </View>
          <View class="flex-row flex-wrap gap-2">
            <Pill label={t(lang(), "换一换", "Shuffle")} onPress={() => routeSeed.update((v) => v + 1)} />
            <MoreButton routeId={chosen().id} />
          </View>
          <EvidenceTag facts={[FACTS.find((x) => x.id === "wh.5a")!]} />
        </Card>
      </View>
    </Scroll>
  );
}

export function GuangguScreen() {
  return (
    <Scroll class="flex-1">
      <View class="mx-auto w-full max-w-4xl gap-4 px-4 pb-28 pt-6">
        <Card title={t(lang(), "光谷 · 创新天地", "Optics Valley · Innovation World")} subtitle={t(lang(), "产业与智能体托管总部，不与智民里重复", "Industry and agent hosting HQ")}>
          <FactBlock facts={factsOf("guanggu.")} />
          <MoreButton />
        </Card>
        <Card title={t(lang(), "科技研学线路", "Tech study route")} subtitle={t(lang(), "手册线路攻略 08 · P.192", "Handbook route 08 · P.192")}>
          <FactBlock facts={[ROUTES[7] && FACTS.find((x) => x.id === "wh.research")].filter(Boolean) as Fact[]} />
          <View class="gap-1">
            <Each of={ROUTES[7].stops} key={(s) => s.name}>
              {(s) => <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? s().name : (STOP_EN[s().name] ?? s().name)} · {lang() === "zh" ? s().time : enLabel(s().time)}</Text>}
            </Each>
          </View>
          <MoreButton routeId="r8" />
        </Card>
      </View>
    </Scroll>
  );
}

export function ZhiminliScreen() {
  return (
    <Scroll class="flex-1">
      <View class="mx-auto w-full max-w-4xl gap-4 px-4 pb-28 pt-6">
        <Card title={t(lang(), "智民里 · 空间与服务", "Zhiminli · space & services")} subtitle={t(lang(), "这里怎么用：逛什么、在哪吃、怎么走", "How to use this place")}>
          <FactBlock facts={factsOf("zhiminli.")} />
          <FactBlock facts={factsOf("community.mode")} />
          <View class="gap-1">
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "地铁：江汉路站（2、6 号线）／大智路站（1、6 号线）", "Metro: Jianghan Road (Lines 2/6) or Dazhi Road (Lines 1/6)")}</Text>
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "周边过早：山海关路、兰陵路；宵夜：万松园", "Breakfast: Shanhaiguan Rd, Lanling Rd. Late night: Wansongyuan")}</Text>
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "无障碍：共享展厅与工坊在同层，可询问接待员", "Accessibility: shared showroom and workshop on the same level; ask the receptionist")}</Text>
          </View>
          <MoreButton />
        </Card>
        <Card title={t(lang(), "机制在另一格", "The mechanism lives elsewhere")} subtitle={t(lang(), "会员、订单、工坊属于 C4 社区机制", "Membership and orders are in C4")}>
          <LinkButton label={t(lang(), "去「SPU 社区」机制", "Go to SPU Community")} onPress={() => goPod("community")} />
        </Card>
      </View>
    </Scroll>
  );
}

export function SaigScreen() {
  return (
    <Scroll class="flex-1">
      <View class="mx-auto w-full max-w-4xl gap-4 px-4 pb-28 pt-6">
        <Card title="SAIG 2026" subtitle={t(lang(), "办在百年老街里的国际 AI 大赛", "An international AI hackathon in a century-old street")}>
          <FactBlock facts={factsOf("saig.")} />
          <MoreButton />
        </Card>
        <Card title={t(lang(), "按身份看动线", "Pick your path")}>
          <View class="flex-row flex-wrap gap-2">
            <Each of={[t(lang(), "选手", "Participant"), t(lang(), "观众", "Visitor"), t(lang(), "出单方", "Buyer"), t(lang(), "摆摊", "Vendor")]} key={(x) => x}>
              {(x) => <Pill label={x()} onPress={() => summon(x())} />}
            </Each>
          </View>
        </Card>
        <Card title={t(lang(), "日程", "Schedule")}>
          <Text class="text-sm leading-6 text-foreground">12.17 {t(lang(), "预备日·签到与彩排", "Preparation: check-in and rehearsal")}</Text>
          <Text class="text-sm leading-6 text-foreground">12.18 {t(lang(), "开城·主论坛·点亮老街", "Opening, forum and street lighting")}</Text>
          <Text class="text-sm leading-6 text-foreground">12.19 {t(lang(), "人间·创业决赛与两岸对话", "Startup finals and cross-strait dialogue")}</Text>
          <Text class="text-sm leading-6 text-foreground">12.20 {t(lang(), "知音·长者照护课与开放日", "Elder care class and open day")}</Text>
          <EvidenceTag facts={factsOf("saig.")} />
        </Card>
      </View>
    </Scroll>
  );
}

// ---------- B 域 ----------
export function SpuScreen() {
  const ans = () => answered();
  const level = () => opxLevel();
  const passed = () => ans().filter(Boolean).length;
  const current = () => (passed() === 0 ? LAYERS[0] : LAYERS[Math.min(passed(), 3)]);

  const questions = [
    t(lang(), "我能说出今天就能交给 AI 的三件事，和三件必须自己做的事", "I can name three tasks to hand to AI and three to keep"),
    t(lang(), "五项能力中我至少能独立做到四项", "I can independently do at least four of the five abilities"),
    t(lang(), "我的组织半径已经超过一人经营体", "My responsibility radius is beyond a one-person shop"),
    t(lang(), "我同时满足 FDE 四条件（雇佣／现场／写码／担责）", "I meet all four FDE conditions"),
  ];

  return (
    <Scroll class="flex-1">
      <View class="mx-auto w-full max-w-4xl gap-4 px-4 pb-28 pt-6">
        <Card title={t(lang(), "四层进化坐标", "Four-layer evolution")} subtitle={t(lang(), "BDS → SPU → OPX → FDE · 由下往上", "Bottom-up, not four parallel cards")}>
          <View class="gap-2">
            <Each of={LAYERS.slice().reverse()} key={(layer) => layer.id}>
              {(layer) => <View class="gap-1 rounded-(--radius) border border-border bg-background p-4">
                <Text class="text-xs text-muted-foreground">{layer().code} · {t(lang(), "深度", "depth")} {layer().depth}</Text>
                <Text class="text-base font-semibold text-foreground">{lang() === "zh" ? layer().name : layer().en}</Text>
                <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? layer().criteria : layer().criteriaEn}</Text>
                <Text class="text-xs text-muted-foreground">{layer().scale}</Text>
              </View>}
            </Each>
          </View>
        </Card>

        <Card title={t(lang(), "四问定层", "Four questions")} subtitle={t(lang(), "答不上来就退回上一层；这不是测评，是一面镜子", "Answer honestly; this is a mirror, not a ranking")}>
          <View class="gap-2">
            <Each of={questions} key={(q) => q}>
              {(q, index) => <Button
                selected={ans()[index()] ?? false}
                onPress={() => { answered.update((list) => list.map((v, j) => (j === index() ? !v : v))); saveCard(); }}
                class="w-full flex-row items-start gap-3 rounded-md border border-border px-3 py-3 text-left active:opacity-80 selected:border-primary"
              >
                <Text class="text-sm text-foreground">{ans()[index()] ? "✓" : "○"}</Text>
                <Text class="flex-1 text-sm leading-6 text-foreground">{q()}</Text>
              </Button>}
            </Each>
          </View>
          <View class="gap-1">
            <Text class="text-xs text-muted-foreground">{t(lang(), "OPX 层内级别（按序问，第一个「是」即停）", "OPX sub-level")}</Text>
            <View class="flex-row flex-wrap gap-2">
              <Each of={OPX_LEVELS} key={(lv) => lv.code}>
                {(lv, index) => <Pill label={lv().code} active={level() === index()} onPress={() => { opxLevel.set(index()); saveCard(); }} />}
              </Each>
            </View>
            <Text class="text-sm text-foreground">{OPX_LEVELS[level()].q}</Text>
          </View>
        </Card>

        <Card title={t(lang(), "你的坐标卡", "Your coordinate card")} subtitle={`${current().code} · ${OPX_LEVELS[level()].code} · ${t(lang(), "通过", "passed")} ${passed()}/4`}>
          <View class="gap-1.5">
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "位置：", "Position: ") + (lang() === "zh" ? current().name : current().en)}</Text>
            <If when={passed() < 4}>
              <Text class="text-sm leading-6 text-foreground">{t(lang(), "识别信号：每单从零做，第 N 单工时不降；先补可复用组件。", "Signal: every deal starts from zero; build reusable components first.")}</Text>
            </If>
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "动作 ①：下一单写三段验收，按结果分段收款。", "Action 1: write three-part acceptance and bill by results.")}</Text>
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "动作 ②：第二单限定同行业，不是更大。", "Action 2: make the second deal same-industry, not bigger.")}</Text>
            <Text class="text-sm leading-6 text-foreground">{t(lang(), "动作 ③：只记录，不评判；答案只存本机。", "Action 3: record, do not judge; answers stay on this device.")}</Text>
          </View>
          <EvidenceTag facts={factsOf("bds.").concat(factsOf("opx.")).concat(factsOf("fde."))} />
        </Card>
      </View>
    </Scroll>
  );
}

export function LayerScreen(props: { id: string }) {
  const layer = LAYERS.find((x) => x.id === props.id) ?? LAYERS[0];
  return (
    <Scroll class="flex-1">
      <View class="mx-auto w-full max-w-3xl gap-4 px-4 py-6">
        <If when={props.id === "bds"}>
          <Card title={t(lang(), "四层进化坐标", "Four-layer evolution")} subtitle={t(lang(), "由下往上：BDS → SPU → OPX → FDE", "Bottom-up: BDS to FDE")}>
            <Each of={LAYERS.slice().reverse()} key={(x) => x.id}>
              {(x) => <View class="gap-0.5 rounded-md border border-border bg-background p-3">
                <Text class="text-xs text-muted-foreground">{x().code}</Text>
                <Text class="text-sm font-medium text-foreground">{lang() === "zh" ? x().name : x().en}</Text>
                <Text class="text-xs text-muted-foreground">{x().scale}</Text>
              </View>}
            </Each>
          </Card>
        </If>
        <Card title={layer.code + " · " + (lang() === "zh" ? layer.name : layer.en)} subtitle={lang() === "zh" ? layer.criteria : layer.criteriaEn}>
          <Text class="text-base leading-7 text-foreground">{lang() === "zh" ? layer.detail : (LAYER_DETAIL_EN[layer.id] ?? layer.detail)}</Text>
          <MoreButton />
        </Card>
        {props.id === "opx" && (
          <Card title={t(lang(), "五级刻度", "Five levels")}>
            <Each of={OPX_LEVELS} key={(lv) => lv.code}>
              {(lv) => <Text class="text-sm leading-6 text-foreground">{lv().code} · {lang() === "zh" ? lv().name : lv().code} · {lv().q}</Text>}
            </Each>
          </Card>
        )}
        {props.id === "fde" && (
          <Card title={t(lang(), "四条件", "Four conditions")}>
            <Text class="text-sm leading-6 text-foreground">① {t(lang(), "由模型厂商／交付公司派出", "Supplier-employed")}</Text>
            <Text class="text-sm leading-6 text-foreground">② {t(lang(), "嵌入客户现场", "Embedded on site")}</Text>
            <Text class="text-sm leading-6 text-foreground">③ {t(lang(), "亲手写生产代码", "Writing production code")}</Text>
            <Text class="text-sm leading-6 text-foreground">④ {t(lang(), "对业务指标负责并回流产品", "Accountable and feeding back")}</Text>
          </Card>
        )}
        <EvidenceTag facts={factsOf(props.id)} />
      </View>
    </Scroll>
  );
}

// ---------- C 域 ----------
export function TechScreen() {
  const steps = signal<string[]>([]);
  const runDemo = () => {
    steps.set([
      t(lang(), "① 把「做个活动报名系统」拆成：需求梳理 / 表单 / 通知 / 数据看板 / 验收", "1. Split request into: discovery / form / notice / dashboard / acceptance"),
      t(lang(), "② 标注量级区间：需求帖中小企业改造 20–60 万元（低置信，来自需求帖）", "2. Budget band: 200k–600k CNY (low confidence, from a demand post)"),
      t(lang(), "③ 三段验收：技术交付 / 流程变化 / 业务指标", "3. Three-part acceptance: technical / process / metric"),
      t(lang(), "演示逻辑，非线上引擎。", "Demo logic, not the live engine."),
    ]);
  };
  return (
    <Scroll class="flex-1">
      <View class="mx-auto w-full max-w-4xl gap-4 px-4 pb-28 pt-6">
        <Card title={t(lang(), "数命科技", "Digital Life")} subtitle={t(lang(), "BIWEN · Mark 印 · 超脑引擎 · SPU 社区", "Products and community")}>
          <FactBlock facts={factsOf("dl.co")} />
        </Card>
        <View class="gap-3">
          <Each of={PRODUCTS} key={(p) => p.id}>
            {(p) => <Card title={p().name} subtitle={p().role}>
              <Text class="text-sm leading-6 text-foreground">{lang() === "zh" ? p().desc : (PRODUCT_EN[p().id] ?? p().desc)}</Text>
              <If when={p().id === "biwen"}>
                <LinkButton label={t(lang(), "运行需求拆解演示器", "Run the demo")} onPress={runDemo} />
              </If>
              <If when={p().id === "community"}>
                <LinkButton label={t(lang(), "空间见智民里", "Space is in Zhiminli")} onPress={() => goPod("zhiminli")} />
              </If>
            </Card>}
          </Each>
        </View>
        <If when={steps().length > 0}>
          <Card title={t(lang(), "演示输出", "Demo output")}>
            <Each of={steps()} key={(s) => s}>
              {(s) => <Text class="text-sm leading-6 text-foreground">{s()}</Text>}
            </Each>
          </Card>
        </If>
        <Card title={t(lang(), "更多能力", "More capabilities")} subtitle={t(lang(), "以下为舷窗卡：本地摘要 + 状态，不直接跳出", "Portal cards: local summary + status")}>
          <Row label="BIWEN 平台" value={t(lang(), "已接通", "Connected")} note="dlife.love" onPress={() => summon("BIWEN")} />
          <Row label={t(lang(), "社区报名", "Community signup")} value={t(lang(), "规划中", "Planned")} note={t(lang(), "开放后接入", "To be connected")} onPress={() => summon(t(lang(), "社区报名", "Community signup"))} />
          <EvidenceTag facts={factsOf("dl.")} />
        </Card>
      </View>
    </Scroll>
  );
}

export function screenFor(id: string): JSX.Element {
  switch (id) {
    case "wuhan": return <WuhanScreen />;
    case "guanggu": return <GuangguScreen />;
    case "zhiminli": return <ZhiminliScreen />;
    case "saig": return <SaigScreen />;
    case "spu": return <SpuScreen />;
    case "bds": case "opx": case "fde": return <LayerScreen id={id} />;
    case "biwen": case "mark": case "engine": case "community": return <TechScreen />;
    default: return <WuhanScreen />;
  }
}
