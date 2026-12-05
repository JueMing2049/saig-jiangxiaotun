import { Animated, Easing, Image, Scroll, Text, View, cleanup, createAnimatedValue, createMotion, effect, keymap, reduceMotion, setColorScheme, signal, type ImageAsset } from "nsh";
import { Button, Input } from "nsh/base";
import { mount } from "nsh";
import mascot from "./assets/mascot-front.png";
import stage from "./assets/stage-day.png";
import towerIcon from "./assets/icons/tower.svg";
import communityIcon from "./assets/icons/community.svg";
import mapIcon from "./assets/icons/map.svg";
import aiIcon from "./assets/icons/ai.svg";
import labIcon from "./assets/icons/lab.svg";
import {
  ask, chatOpen, clearLocal, dockState, followups, lang, messages, quickQuestions,
  send, sourcesOpen, summon, theme, thinking, type MsgKind,
} from "./src/store";
import { CardFor } from "./src/cards";
import { EvidenceTag } from "./src/ui";
import { FACTS, t, type Lang } from "./src/data";

const RAIL: { kind: MsgKind; icon: ImageAsset | string; zh: string; en: string; introZh: string; introEn: string }[] = [
  { kind: "wuhan", icon: towerIcon, zh: "介绍武汉", en: "Wuhan", introZh: "武汉在长江与汉水交汇处，三镇鼎立、百湖环绕。先看四个数字。", introEn: "Wuhan sits where the Yangtze meets the Han: three towns, a hundred lakes. Four numbers first." },
  { kind: "itinerary", icon: mapIcon, zh: "旅游规划", en: "Trip planner", introZh: "按你的天数和季节，我从手册线路里配了一套。", introEn: "Here is a route from the handbook for your days and season." },
  { kind: "community", icon: communityIcon, zh: "数命 SPU 社区", en: "SPU Community", introZh: "社区不在格子间里，在智民里的老街里；订单就是教材。", introEn: "The community lives in Zhiminli's old lanes, and real orders are the curriculum." },
  { kind: "saig", icon: aiIcon, zh: "SAIG 比赛", en: "SAIG", introZh: "SAIG 2026 在 12 月 18–20 日，武汉江岸，108 位选手。", introEn: "SAIG 2026 runs Dec 18–20 in Jiang'an, Wuhan, with 108 makers." },
  { kind: "coordinate", icon: aiIcon, zh: "我的 SPU 坐标", en: "My SPU coordinate", introZh: "四层坐标不是四张卡，是一条从认知到交付的路。先答四个问题。", introEn: "The four layers are a path from awareness to delivery. Answer four questions." },
  { kind: "tech", icon: labIcon, zh: "数命科技", en: "Digital Life", introZh: "数命科技做三件事：BIWEN、Mark 印、超脑引擎，还有社区。", introEn: "Digital Life builds BIWEN, Mark Print, the super-brain engine and the community." },
  { kind: "routes", icon: towerIcon, zh: "Top10 线路", en: "Top 10 routes", introZh: "十条线路，左右滑动看，点一张继续问。", introEn: "Ten routes. Swipe through, tap one to keep asking." },
];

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
    <View class="hidden w-[300px] shrink-0 flex-col gap-4 border-r border-border/60 bg-card/70 p-5 backdrop-blur-xl lg:flex">
      <View class="gap-2">
        <Text class="text-xs font-medium text-muted-foreground">{t(lang(), "我可以带你", "I can take you")}</Text>
        <Each of={RAIL} key={(x) => x.kind}>
          {(x) => <Button onPress={() => ask(x().kind, lang() === "zh" ? x().zh : x().en, lang() === "zh" ? x().introZh : x().introEn)} class="w-full flex-row items-center gap-3 rounded-xl border border-border/60 bg-card/80 px-3 py-2.5 text-left shadow-sm transition-colors hover:bg-muted active:opacity-80">
            <Image src={x().icon} class="h-6 w-6" />
            <Text class="flex-1 text-sm text-foreground">{lang() === "zh" ? x().zh : x().en}</Text>
            <Text class="text-xs text-muted-foreground">›</Text>
          </Button>}
        </Each>
      </View>
      <View class="mt-auto items-center gap-1.5">
        <Image src={mascot} style={{ width: 160, height: 160, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }} />
        <Text class="text-lg font-semibold text-foreground">{t(lang(), "江小豚", "Jiang Xiaotun")}</Text>
        <Text class="text-xs text-muted-foreground">{t(lang(), "武汉数命 SPU 城市 AI 接待员", "Wuhan SPU city AI receptionist")}</Text>
        <View class="flex-row items-center gap-1.5 rounded-full bg-muted px-3 py-1">
          <View class="h-1.5 w-1.5 rounded-full bg-primary" />
          <Text class="text-xs text-foreground">{t(lang(), "在线 · 在武汉", "Online · in Wuhan")}</Text>
        </View>
      </View>
      <View class="flex-row flex-wrap gap-2">
        <Button onPress={() => ask("sources", t(lang(), "资料来源", "Sources"), t(lang(), "我只用这些资料回答你。", "Every answer comes from these."))} class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80">
          <Text class="text-xs">{t(lang(), "资料室", "Sources")}</Text>
        </Button>
        <Button onPress={() => { const n = theme() === "day" ? "night" : "day"; theme.set(n); setColorScheme(n === "night" ? "dark" : "light"); }} class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80">
          <Text class="text-xs">{theme() === "day" ? t(lang(), "日光", "Day") : t(lang(), "夜江", "Night")}</Text>
        </Button>
        <Button onPress={() => lang.update((x: Lang) => (x === "zh" ? "en" : "zh"))} class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80">
          <Text class="text-xs">{lang() === "zh" ? "中 / EN" : "EN / 中"}</Text>
        </Button>
        <Button onPress={clearLocal} class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80">
          <Text class="text-xs">{t(lang(), "清除", "Clear")}</Text>
        </Button>
      </View>
    </View>
  );
}

function MessageRow(props: { msg: any }) {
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
        <If when={m.kind}>
          <CardFor kind={m.kind ?? ""} />
        </If>
        <If when={m.facts}>
          <EvidenceTag facts={m.facts ?? []} />
        </If>
      </View>
    </View>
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
  return (
    <Scroll ref={end as any} style={{ flex: 1, width: "100%" }}>
      <View style={{ width: "100%", maxWidth: 768, alignSelf: "stretch" }} class="mx-auto gap-5 px-3 py-5 lg:px-6 lg:py-6">
        <Each of={messages()} key={(m: any) => String(m.id)}>
          {(m) => <MessageRow msg={m()} />}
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
  );
}

function Composer() {
  const draft = signal("");
  const submit = () => { const q = draft(); if (!q.trim()) return; draft.set(""); send(q); };
  return (
    <View class="w-full border-t border-border/60 bg-background/80 px-3 py-3 backdrop-blur-xl lg:px-6">
      <View style={{ width: "100%", maxWidth: 768 }} class="mx-auto gap-2">
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={quickQuestions().slice(0, 5)} key={(q) => q}>
            {(q) => <Button onPress={() => send(q())} class="rounded-full border border-border/70 bg-card/70 px-2.5 py-1 active:opacity-80">
              <Text class="text-xs text-muted-foreground">{q()}</Text>
            </Button>}
          </Each>
        </View>
        <View class="flex-row items-end gap-2">
          <Image src={mascot} class="h-10 w-10 shrink-0 lg:h-12 lg:w-12" />
          <Input value={draft()} onChange={(e) => draft.set(e.value)} onSubmit={(e) => { draft.set(e.text); submit(); }} placeholder={t(lang(), "问我任何关于武汉、社区、行程与 SAIG 的问题…", "Ask me about Wuhan, the community, trips or SAIG…")} returnKeyType="send" style={{ flex: 1, minWidth: 0 }} class="rounded-full border border-border bg-card px-4 py-2.5 text-foreground" />
          <Button onPress={submit} class="rounded-full bg-primary px-4 py-2.5 active:opacity-80 lg:px-5">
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
        <View class="gap-0">
          <Text class="text-sm font-semibold text-foreground">{t(lang(), "江小豚", "Jiang Xiaotun")}</Text>
          <Text class="text-xs text-muted-foreground">{t(lang(), "武汉城市 AI 接待员", "Wuhan AI receptionist")}</Text>
        </View>
        <Button onPress={() => ask("sources", t(lang(), "资料来源", "Sources"), t(lang(), "我只用这些资料回答你。", "Every answer comes from these."))} class="rounded-full border border-border px-3 py-1">
          <Text class="text-xs text-foreground">{t(lang(), "资料室", "Sources")}</Text>
        </Button>
      </View>
      <Scroll horizontal class="w-full">
        <View class="flex-row gap-2">
          <Each of={RAIL} key={(x) => x.kind}>
            {(x) => <Button onPress={() => ask(x().kind, lang() === "zh" ? x().zh : x().en, lang() === "zh" ? x().introZh : x().introEn)} class="rounded-full border border-border/70 bg-card/80 px-3 py-1.5 active:opacity-80">
              <Text class="text-xs text-foreground">{lang() === "zh" ? x().zh : x().en}</Text>
            </Button>}
          </Each>
        </View>
      </Scroll>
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
      <View class="relative w-full flex-1 flex-row overflow-hidden">
        <LeftRail />
        <View style={{ flex: 1, minWidth: 0 }} class="flex-col">
          <MobileHeader />
          <Conversation />
          <Composer />
        </View>
      </View>
    </View>
  );
}

mount(App);
