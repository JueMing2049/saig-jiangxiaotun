import { Animated, Easing, Image, Scroll, Text, View, cleanup, createAnimatedValue, createMotion, effect, keymap, reduceMotion, setColorScheme, signal, type ImageAsset } from "nsh";
import { Button, Input, Link } from "nsh/base";
import { mount } from "nsh";
import mascot from "./assets/mascot-front.png";
import stage from "./assets/stage-day.png";
import towerIcon from "./assets/icons/tower.svg";
import communityIcon from "./assets/icons/community.svg";
import mapIcon from "./assets/icons/map.svg";
import aiIcon from "./assets/icons/ai.svg";
import labIcon from "./assets/icons/lab.svg";
import settingsIcon from "./assets/icons/settings.svg";
import githubIcon from "./assets/icons/github.svg";
import bdsIcon from "./assets/icons/bds.svg";
import ringsIcon from "./assets/icons/rings.svg";
import targetIcon from "./assets/icons/target.svg";
import cardIcon from "./assets/icons/card.svg";
import pngWuhan from "./assets/icons/wuhan.png";
import pngTrip from "./assets/icons/trip.png";
import pngCommunity from "./assets/icons/community.png";
import pngAi from "./assets/icons/ai.png";
import pngSpu from "./assets/icons/spu.png";
import pngBds from "./assets/icons/bds.png";
import pngOpx from "./assets/icons/opx.png";
import pngFde from "./assets/icons/fde.png";
import pngProducts from "./assets/icons/products.png";
import pngBiwen from "./assets/icons/biwen.png";
import pngMark from "./assets/icons/mark.png";
import pngNetwork from "./assets/icons/network.png";
import voiceIcon from "./assets/icons/voice.svg";
import globeIcon from "./assets/icons/globe.svg";
import skylineIcon from "./assets/icons/skyline.svg";
import {
  activeRail, ask, chatOpen, clearLocal, dockState, followups, lang, messages, quickQuestions, settingsOpen,
  send, sourcesOpen, summon, theme, thinking, type MsgKind,
} from "./src/store";
import { CardFor } from "./src/cards";
import { A2UISurface } from "./src/a2ui";
import { defaultSettings, getSettings, setSettings, testConnection } from "./src/model";
import { setSounds, soundsOn } from "./src/sound";
import { EvidenceTag } from "./src/ui";
import { FACTS, t, type Lang } from "./src/data";

interface RailItem { zh: string; en: string; kind?: MsgKind; q?: string; icon: ImageAsset | string }
const INTRO: Record<string, { zh: string; en: string }> = {
  wuhan: { zh: "武汉在长江与汉水交汇处，三镇鼎立、百湖环绕。先看四个数字。", en: "Wuhan sits where the Yangtze meets the Han. Four numbers first." },
  itinerary: { zh: "按你的天数和季节，我从手册线路里配了一套。", en: "Here is a route from the handbook for your days and season." },
  community: { zh: "社区不在格子间里，在智民里的老街里；订单就是教材。", en: "The community lives in Zhiminli, and real orders are the curriculum." },
  saig: { zh: "SAIG 2026 在 12 月 18–20 日，武汉江岸，108 位选手。", en: "SAIG 2026 runs Dec 18–20 in Jiang'an, Wuhan, with 108 makers." },
  coordinate: { zh: "四层坐标不是四张卡，是一条从认知到交付的路。先答四个问题。", en: "The four layers are a path from awareness to delivery. Answer four questions." },
  tech: { zh: "数命科技做三件事：BIWEN、Mark 印、超脑引擎，还有社区。", en: "Digital Life builds BIWEN, Mark Print, the engine and the community." },
  routes: { zh: "十条线路，左右滑动看，点一张继续问。", en: "Ten routes. Swipe through, tap one to keep asking." },
  sources: { zh: "我只用这些资料回答你。", en: "Every answer comes from these." },
};

const GROUPS: { zh: string; en: string; icon: ImageAsset | string; items: RailItem[] }[] = [
  { zh: "光聚武汉", en: "Wuhan", icon: pngWuhan, items: [
    { zh: "介绍武汉", en: "Wuhan", kind: "wuhan", icon: pngWuhan },
    { zh: "旅游规划", en: "Trip planner", kind: "itinerary", icon: pngTrip },
    { zh: "智民里 SPU 社区", en: "Zhiminli community", kind: "community", icon: pngCommunity },
    { zh: "SAIG 比赛", en: "SAIG", kind: "saig", icon: pngAi },
  ] },
  { zh: "超体 SPU", en: "Super SPU", icon: pngSpu, items: [
    { zh: "SPU 个体单元", en: "SPU unit", kind: "coordinate", icon: pngSpu },
    { zh: "BDS 基础认知", en: "BDS awareness", q: "BDS 是什么", icon: pngBds },
    { zh: "OPX 五级", en: "OPX levels", q: "OPX 五级", icon: pngOpx },
    { zh: "FDE 四条件", en: "FDE conditions", q: "FDE 四条件", icon: pngFde },
  ] },
  { zh: "数命科技", en: "Digital Life", icon: pngProducts, items: [
    { zh: "产品总览", en: "Products", kind: "tech", icon: pngProducts },
    { zh: "BIWEN", en: "BIWEN", q: "BIWEN 是什么", icon: pngBiwen },
    { zh: "Mark 印", en: "Mark Print", q: "Mark 印怎么用", icon: pngMark },
    { zh: "社区机制", en: "Community", q: "社区怎么加入", icon: pngNetwork },
  ] },
];

const MOBILE_ITEMS = GROUPS.flatMap((g) => g.items);
const MOBILE_ROWS: RailItem[][] = [MOBILE_ITEMS.slice(0, 3), MOBILE_ITEMS.slice(3, 6), MOBILE_ITEMS.slice(6, 9), MOBILE_ITEMS.slice(9, 12)];

function runItem(it: RailItem): void {
  const l = lang();
  activeRail.set(it.zh);
  if (it.kind) {
    const intro = INTRO[it.kind];
    ask(it.kind, l === "zh" ? it.zh : it.en, intro ? (l === "zh" ? intro.zh : intro.en) : "");
  } else {
    send(it.q ?? (l === "zh" ? it.zh : it.en));
  }
}

function useFloat() {
  const float = createAnimatedValue(0);
  if (!reduceMotion()) {
    const breathe = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin) }),
      Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin) }),
    ]));
    breathe.start();
    cleanup(() => breathe.stop());
  }
  return float;
}

function LeftRail() {
  const float = useFloat();
  return (
    <View class="hidden w-[300px] shrink-0 flex-col gap-3 border-r border-border/60 bg-card/70 p-4 backdrop-blur-xl lg:flex">
      <Scroll style={{ flex: 1, minHeight: 0 }} class="gap-3">
        <Each of={GROUPS} key={(g) => g.zh}>
          {(g) => <View class="gap-0.5 rounded-2xl border border-border/50 bg-card/55 p-2 shadow-sm">
            <View class="flex-row items-center gap-2 px-1 pb-1">
              <View class="h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                <Image src={g().icon} class="h-6 w-6 rounded-md" />
              </View>
              <Text class="flex-1 text-sm font-semibold text-foreground">{lang() === "zh" ? g().zh : g().en}</Text>
              <Text class="text-xs text-muted-foreground">{g().items.length}</Text>
            </View>
            <View class="flex-row flex-wrap gap-1">
              <Each of={g().items} key={(it) => it.zh}>
                {(it) => <Button
                  selected={activeRail() === it().zh}
                  onPress={() => runItem(it())}
                  class="h-[64px] w-[48%] flex-col items-center justify-center gap-1 rounded-xl border border-transparent px-1 py-1.5 transition-all duration-150 hover:border-border/60 hover:bg-muted active:scale-[0.97] active:opacity-80 selected:border-primary/40 selected:bg-primary/10"
                >
                  <Image src={it().icon} class="h-7 w-7 rounded-md" />
                  <Text class="text-center text-xs leading-4 text-foreground">{lang() === "zh" ? it().zh : it().en}</Text>
                </Button>}
              </Each>
            </View>
          </View>}
        </Each>
      </Scroll>
      <View class="items-center gap-0.5">
        <Image src={mascot} style={{ width: 112, height: 112, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }} />
        <Text class="text-base font-semibold text-foreground">{t(lang(), "江小豚", "Jiang Xiaotun")}</Text>
        <Text class="text-xs text-muted-foreground">{t(lang(), "武汉数命 SPU 城市 AI 接待员", "Wuhan SPU city AI receptionist")}</Text>
        <View class="flex-row items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5">
          <View class="h-1.5 w-1.5 rounded-full bg-primary" />
          <Text class="text-xs text-foreground">{t(lang(), "在线 · 武汉在地", "Online · in Wuhan")}</Text>
        </View>
      </View>
      <View class="flex-row flex-wrap gap-1.5">
        <Button onPress={() => ask("sources", t(lang(), "资料来源", "Sources"), t(lang(), "我只用这些资料回答你。", "Every answer comes from these."))} class="rounded-full border border-border px-2.5 py-1 text-foreground active:opacity-80">
          <Text class="text-xs">{t(lang(), "资料室", "Sources")}</Text>
        </Button>
        <Button onPress={() => { const n = theme() === "day" ? "night" : "day"; theme.set(n); setColorScheme(n === "night" ? "dark" : "light"); }} class="rounded-full border border-border px-2.5 py-1 text-foreground active:opacity-80">
          <Text class="text-xs">{theme() === "day" ? t(lang(), "日光", "Day") : t(lang(), "夜江", "Night")}</Text>
        </Button>
        <Button onPress={() => lang.update((x: Lang) => (x === "zh" ? "en" : "zh"))} class="rounded-full border border-border px-2.5 py-1 text-foreground active:opacity-80">
          <Text class="text-xs">{lang() === "zh" ? "中 / EN" : "EN / 中"}</Text>
        </Button>
        <Button onPress={clearLocal} class="rounded-full border border-border px-2.5 py-1 text-foreground active:opacity-80">
          <Text class="text-xs">{t(lang(), "清除", "Clear")}</Text>
        </Button>
      </View>
    </View>
  );
}

function TopActions() {
  return (
    <View class="flex-row items-center gap-2">
      <Button onPress={() => settingsOpen.set(true)} class="flex-row items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80">
        <Image src={voiceIcon} class="h-4 w-4" />
        <Text class="text-xs">{t(lang(), "语音", "Voice")}</Text>
      </Button>
      <Button onPress={() => settingsOpen.set(true)} class="flex-row items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80">
        <Image src={settingsIcon} class="h-4 w-4" />
        <Text class="text-xs">{t(lang(), "设置", "Settings")}</Text>
      </Button>
      <Link
        href="https://github.com/JueMing2049/saig-jiangxiaotun"
        title={t(lang(), "在项目 GitHub 仓库中打开", "Open project on GitHub")}
        class="flex-row items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-foreground transition-colors duration-150 hover:border-primary/50 hover:bg-muted active:opacity-80"
      >
        <Image src={githubIcon} class="h-4 w-4" />
        <Text class="text-xs">GitHub</Text>
      </Link>
    </View>
  );
}

function SettingsPanel() {
  const init = getSettings();
  const base = signal(init.baseUrl);
  const model = signal(init.model);
  const key = signal(init.apiKey);
  const enabled = signal(init.enabled);
  const read = signal(init.readAloud);
  const status = signal("");
  const save = () => setSettings({ baseUrl: base(), model: model(), apiKey: key(), enabled: enabled(), readAloud: read() });
  const test = async () => {
    save();
    status.set(t(lang(), "测试中…", "Testing…"));
    status.set(await testConnection());
  };
  return (
    <View class="absolute right-4 top-4 z-30 w-[380px] max-w-[360px] gap-3 rounded-(--radius) border border-border bg-card p-4 shadow-xl">
      <View class="flex-row items-center justify-between">
        <Text class="text-base font-semibold text-foreground">{t(lang(), "设置", "Settings")}</Text>
        <Button onPress={() => { save(); settingsOpen.set(false); }} class="rounded-md px-2 py-1">
          <Text class="text-xs text-muted-foreground">{t(lang(), "关闭", "Close")}</Text>
        </Button>
      </View>
      <View class="gap-1.5">
        <Text class="text-xs font-medium text-muted-foreground">{t(lang(), "模型 API（BYOK）", "Model API (BYOK)")}</Text>
        <Button selected={enabled()} onPress={() => enabled.update((v) => !v)} class="rounded-lg border border-border px-3 py-2 text-left selected:border-primary selected:bg-primary/10">
          <Text class="text-sm text-foreground">{enabled() ? t(lang(), "已启用 · 点击关闭", "Enabled · tap to disable") : t(lang(), "未启用 · 点击启用", "Disabled · tap to enable")}</Text>
        </Button>
        <Input value={base()} onChange={(e) => base.set(e.value)} placeholder="Base URL，如 https://api.deepseek.com/v1" class="rounded-lg border border-border bg-background px-3 py-2 text-foreground" />
        <Input value={model()} onChange={(e) => model.set(e.value)} placeholder="Model，如 deepseek-chat" class="rounded-lg border border-border bg-background px-3 py-2 text-foreground" />
        <Input value={key()} onChange={(e) => key.set(e.value)} placeholder={t(lang(), "API Key（只存本机，不上传）", "API Key (kept on device)")} masked class="rounded-lg border border-border bg-background px-3 py-2 text-foreground" />
        <View class="flex-row items-center gap-2">
          <Button onPress={test} class="rounded-lg bg-primary px-3 py-2 active:opacity-80">
            <Text class="text-sm text-primary-foreground">{t(lang(), "测试连接", "Test")}</Text>
          </Button>
          <Text class="flex-1 text-xs text-muted-foreground">{status()}</Text>
        </View>
      </View>
      <View class="gap-1.5 border-t border-border pt-2">
        <Text class="text-xs font-medium text-muted-foreground">{t(lang(), "语音", "Voice")}</Text>
        <Button selected={read()} onPress={() => read.update((v) => !v)} class="rounded-lg border border-border px-3 py-2 text-left selected:border-primary selected:bg-primary/10">
          <Text class="text-sm text-foreground">{read() ? t(lang(), "朗读已开启（系统 TTS 待接入）", "Read-aloud on (system TTS pending)") : t(lang(), "朗读未开启", "Read-aloud off")}</Text>
        </Button>
        <Button selected={soundsOn()} onPress={() => setSounds(!soundsOn())} class="rounded-lg border border-border px-3 py-2 text-left selected:border-primary selected:bg-primary/10">
          <Text class="text-sm text-foreground">{soundsOn() ? t(lang(), "按钮音效 · 开", "Button sounds · on") : t(lang(), "按钮音效 · 关", "Button sounds · off")}</Text>
        </Button>
        <Button onPress={() => { settingsOpen.set(false); ask("sources", t(lang(), "资料来源", "Sources"), t(lang(), "我只用这些资料回答你。", "Every answer comes from these.")); }} class="rounded-lg border border-border px-3 py-2 text-left active:opacity-80">
          <Text class="text-sm text-foreground">{t(lang(), "资料室 · 查看来源", "Sources")}</Text>
        </Button>
        <Text class="text-xs text-muted-foreground">{t(lang(), "语音输入需要系统语音能力，本轮先保留入口。", "Voice input needs the system's speech capability; the entry is reserved.")}</Text>
      </View>
    </View>
  );
}

function MessageRow(props: { msg: any; withCard?: boolean }) {
  const m = props.msg;
  const enter = createMotion({ initial: { opacity: 0, translateY: 10 } });
  void enter.play("fadeInUp", { duration: 220 });
  if (m.role === "user") {
    return (
      <View style={{ width: "100%" }} class="flex-row justify-end">
        <View class="max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5">
          <Text class="text-sm leading-6 text-primary-foreground">{m.text}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={enter.style} class="w-full flex-row items-start gap-3">
      <Image src={mascot} class="mt-1 h-9 w-9 shrink-0" />
      <View style={{ flex: 1, minWidth: 0, maxWidth: "82%" }} class="gap-2">
        <If when={m.text}>
          <View style={{ maxWidth: "100%" }} class="self-start rounded-2xl rounded-tl-md bg-card/90 px-4 py-2.5 shadow-sm">
            <Text class="text-sm leading-6 text-foreground">{m.text}</Text>
          </View>
        </If>
        <If when={props.withCard && m.kind}>
          <CardFor kind={m.kind ?? ""} />
        </If>
        <If when={props.withCard && m.spec}>
          <A2UISurface spec={m.spec} />
        </If>
        <If when={m.facts}>
          <EvidenceTag facts={m.facts ?? []} />
        </If>
      </View>
    </View>
  );
}

function Hero() {
  const float = useFloat();
  const enter = createMotion({ initial: { opacity: 0, translateY: 14 } });
  void enter.play("fadeInUp", { duration: 320 });
  const tiles = [
    { kind: "wuhan" as MsgKind, icon: pngWuhan, zh: "介绍武汉", en: "Wuhan", desc: "三镇 · 百湖 · 文脉", descEn: "Three towns, a hundred lakes" },
    { kind: "itinerary" as MsgKind, icon: pngTrip, zh: "旅游规划", en: "Trip planner", desc: "Top10 线路 · Day 时间轴", descEn: "Top 10 routes and day plans" },
    { kind: "community" as MsgKind, icon: pngCommunity, zh: "智民里 SPU 社区", en: "SPU Community", desc: "空间 · 机制 · 加入", descEn: "Space, mechanism, join" },
    { kind: "saig" as MsgKind, icon: pngAi, zh: "SAIG 比赛", en: "SAIG", desc: "选手 · 观众 · 出单 · 摆摊", descEn: "Four roles, one event" },
  ];
  return (
    <Scroll style={{ flex: 1, width: "100%" }}>
      <View style={enter.style} class="mx-auto w-full max-w-[640px] items-center gap-4 px-4 py-5">
        <View class="flex-row flex-wrap items-center justify-center gap-2">
          <View class="flex-row items-center gap-1.5 rounded-full border border-primary/40 bg-card/80 px-3 py-1">
            <Image src={globeIcon} class="h-4 w-4" />
            <Text class="text-xs font-medium text-primary">SAIG 2026</Text>
          </View>
          <View class="flex-row items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1">
            <Image src={skylineIcon} class="h-4 w-8" />
            <Text class="text-xs text-foreground">{t(lang(), "中国光谷", "Optics Valley")}</Text>
          </View>
        </View>
        <Image src={mascot} style={{ width: 150, height: 150, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }] }} />
        <View class="items-center gap-1">
          <Text role="header" class="text-3xl font-semibold text-foreground">{t(lang(), "江小豚", "Jiang Xiaotun")}</Text>
          <Text class="text-sm text-muted-foreground">{t(lang(), "武汉数命 SPU 城市 AI 接待员", "Wuhan SPU city AI receptionist")}</Text>
          <Text class="text-center text-sm leading-6 text-foreground">{t(lang(), "黄鹤楼的早晨，光谷的深夜，都陪你走。", "From the Crane Tower morning to the Optics Valley night.")}</Text>
        </View>
        <View class="w-full grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Each of={tiles} key={(x) => x.kind}>
            {(x) => <Button onPress={() => { const intro = INTRO[x().kind]; ask(x().kind, lang() === "zh" ? x().zh : x().en, intro ? (lang() === "zh" ? intro.zh : intro.en) : ""); }} style={{ minWidth: 0 }} class="w-full flex-row items-center gap-2 overflow-hidden rounded-2xl border border-border/70 bg-card/85 p-2.5 text-left shadow-sm transition-all hover:bg-muted active:scale-[0.98] active:opacity-80">
              <Image src={x().icon} class="h-8 w-8 shrink-0 rounded-lg" />
              <View style={{ minWidth: 0, width: "100%" }} class="flex-1 gap-0.5">
                <Text style={{ width: "100%", numberOfLines: 1 }} class="text-sm font-semibold text-foreground">{lang() === "zh" ? x().zh : x().en}</Text>
                <Text style={{ width: "100%", numberOfLines: 2 }} class="text-xs text-muted-foreground">{lang() === "zh" ? x().desc : x().descEn}</Text>
              </View>
            </Button>}
          </Each>
        </View>
        <View class="flex-row flex-wrap justify-center gap-1.5">
          <Button onPress={() => { const intro = INTRO["routes"]; ask("routes", t(lang(), "Top10 线路", "Top 10 routes"), intro ? (lang() === "zh" ? intro.zh : intro.en) : ""); }} class="rounded-full border border-border bg-card/75 px-3 py-1.5 active:opacity-80">
            <Text class="text-xs text-foreground">{t(lang(), "Top10 线路", "Top 10 routes")}</Text>
          </Button>
          <Button onPress={() => send(t(lang(), "报名方式", "How to register"))} class="rounded-full border border-border bg-card/75 px-3 py-1.5 active:opacity-80">
            <Text class="text-xs text-foreground">{t(lang(), "报名方式", "Register")}</Text>
          </Button>
          <Button onPress={() => send(t(lang(), "社区怎么加入", "How to join"))} class="rounded-full border border-border bg-card/75 px-3 py-1.5 active:opacity-80">
            <Text class="text-xs text-foreground">{t(lang(), "社区怎么加入", "Join the community")}</Text>
          </Button>
        </View>
        <Text class="text-center text-xs text-muted-foreground">{t(lang(), "12.18–20 · 武汉江岸 · 108 位选手 · US$1M 奖池", "Dec 18–20 · Jiang'an, Wuhan · 108 makers · US$1M")}</Text>
      </View>
    </Scroll>
  );
}

function Conversation() {
  const end = signal<{ scrollToEnd: (o?: { animated?: boolean }) => void } | null>(null);
  effect(() => {
    messages();
    thinking();
    const ref = end();
    if (ref) ref.scrollToEnd({ animated: true });
  });
  const hero = () => messages().length <= 1 && !thinking();
  return (
    <View style={{ flex: 1, width: "100%" }}>
    <If when={hero()}>
      <Hero />
    </If>
    <If when={!hero()}>
    <Scroll ref={end as any} style={{ flex: 1, width: "100%" }}>
      <View style={{ width: "100%" }} class="mx-auto max-w-[820px] gap-5 px-3 py-5 lg:px-6 lg:py-6">
        <Each of={messages()} key={(m: any) => String(m.id)}>
          {(m) => <MessageRow msg={m()} withCard />}
        </Each>
        <If when={thinking()}>
          <View class="flex-row items-center gap-3">
            <Image src={mascot} class="h-9 w-9" />
            <View class="rounded-2xl rounded-tl-md bg-card/90 px-4 py-2.5 shadow-sm">
              <Text class="text-sm text-muted-foreground animate-pulse">{t(lang(), "江小豚正在翻资料…", "Looking through the sources…")}</Text>
            </View>
          </View>
        </If>
        <If when={followups().length > 0}>
          <View class="ml-12 flex-row flex-wrap gap-2">
            <Each of={followups()} key={(q) => q}>
              {(q) => <Button onPress={() => send(q())} class="rounded-full border border-primary/40 bg-card/80 px-3 py-1.5 active:opacity-80">
                <Text class="text-xs text-primary">{q()}</Text>
              </Button>}
            </Each>
          </View>
        </If>
      </View>
    </Scroll>
    </If>
    </View>
  );
}

function Composer() {
  const draft = signal("");
  const submit = () => { const q = draft(); if (!q.trim()) return; draft.set(""); send(q); };
  return (
    <View class="w-full border-t border-border/60 bg-background/80 px-3 py-3 backdrop-blur-xl lg:px-6">
      <View style={{ width: "100%", maxWidth: 768 }} class="mx-auto gap-2">
        <View class="flex-row flex-wrap justify-center gap-1.5">
          <Each of={quickQuestions().slice(0, 5)} key={(q) => q}>
            {(q) => <Button onPress={() => send(q())} style={{ maxWidth: 128, overflow: "hidden" }} class="rounded-full border border-border/70 bg-card/70 px-2.5 py-1 active:opacity-80">
              <Text style={{ numberOfLines: 1 }} class="text-xs text-muted-foreground">{q()}</Text>
            </Button>}
          </Each>
        </View>
        <View class="flex-row items-end gap-2">
          <Image src={mascot} class="h-10 w-10 shrink-0 lg:h-12 lg:w-12" />
          <Input value={draft()} onChange={(e) => draft.set(e.value)} onSubmit={(e) => { draft.set(e.text); submit(); }} testID="composer" placeholder={t(lang(), "问我任何关于武汉、社区、行程与 SAIG 的问题…", "Ask me about Wuhan, the community, trips or SAIG…")} returnKeyType="send" style={{ flex: 1, minWidth: 0 }} class="rounded-full border border-border bg-card px-4 py-2.5 text-foreground" />
          <Button onPress={submit} style={{ flexShrink: 0 }} class="rounded-full bg-primary px-4 py-2.5 active:opacity-80 lg:px-5">
            <Text class="text-sm text-primary-foreground">{t(lang(), "发送", "Send")}</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}

function MobileHeader() {
  return (
    <View class="gap-2 border-b border-border/60 bg-background/75 px-4 py-2.5 backdrop-blur-xl lg:hidden">
      <View class="flex-row items-center justify-between">
        <View style={{ minWidth: 0 }} class="gap-0">
          <Text class="text-sm font-semibold text-foreground">{t(lang(), "江小豚", "Jiang Xiaotun")}</Text>
          <Text style={{ numberOfLines: 1 }} class="text-xs text-muted-foreground">{t(lang(), "武汉 AI 接待员", "Wuhan receptionist")}</Text>
        </View>
        <View class="flex-row items-center gap-2">
          <TopActions />
        </View>
      </View>
      <View class="w-full gap-1.5">
        <Each of={MOBILE_ROWS} key={(row) => row[0].zh}>
          {(row) => <View class="w-full flex-row gap-1.5">
            <Each of={row()} key={(x) => x.zh}>
              {(x) => <Button onPress={() => runItem(x())} style={{ flex: 1, minWidth: 0, overflow: "hidden" }} class="items-center justify-center rounded-full border border-border/70 bg-card/80 px-1 py-1.5 active:opacity-80">
                <Text style={{ width: "100%", textAlign: "center", numberOfLines: 1 }} class="text-xs text-foreground">{lang() === "zh" ? x().zh : x().en}</Text>
              </Button>}
            </Each>
          </View>}
        </Each>
      </View>
    </View>
  );
}

function App() {
  setColorScheme("light");
  keymap.bind("mod+k", () => { dockState.set("full"); chatOpen.set(true); });
  keymap.bind("escape", () => { if (dockState() === "full") { dockState.set("docked"); chatOpen.set(false); } });
  keymap.bind("mod+l", () => { lang.update((x: Lang) => (x === "zh" ? "en" : "zh")); });
  return (
    <View class="relative flex-1 bg-background">
      <Image src={stage} class="absolute inset-0 h-full w-full" style={{ objectFit: "cover" }} />
      <If when={theme() === "night"}>
        <View class="absolute inset-0 bg-background/70" />
      </If>
      <If when={settingsOpen()}>
        <SettingsPanel />
      </If>
      <View class="relative w-full flex-1 flex-row overflow-hidden">
        <LeftRail />
        <View style={{ flex: 1, minWidth: 0, width: "100%", maxWidth: "100%", overflow: "hidden" }} class="flex-col">
          <View class="hidden w-full flex-row items-center justify-between border-b border-border/60 bg-background/60 px-6 py-2 backdrop-blur-xl lg:flex">
            <Text class="text-xs text-muted-foreground">{t(lang(), "接待中 · 武汉在地", "Receiving · in Wuhan")}</Text>
            <TopActions />
          </View>
          <MobileHeader />
          <Conversation />
          <Composer />
        </View>
      </View>
    </View>
  );
}

mount(App);
