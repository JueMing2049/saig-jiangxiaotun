import { Animated, Easing, Image, List, PanResponder, Scroll, Text, View, cleanup, createAnimatedValue, createMotion, keymap, reduceMotion, setColorScheme, signal } from "nsh";
import { Button, Input } from "nsh/base";
import { mount } from "nsh";
import mascot from "./assets/mascot-front.png";
import stage from "./assets/stage-day.png";
import towerIcon from "./assets/icons/tower.svg";
import aiIcon from "./assets/icons/ai.svg";
import labIcon from "./assets/icons/lab.svg";
import { DOMAIN_PODS, chatOpen, clearLocal, dockSide, dockState, domain, followups, goDomain, goPod, lang, messages, thinking, pod, podName, quickQuestions, routeSeed, send, sourcesOpen, summon, theme, type Domain, type DockState } from "./src/store";
import { screenFor } from "./src/screens";
import { FACTS, t, type Lang } from "./src/data";
import { EvidenceTag, SourcePanel } from "./src/ui";

const domains: { id: Domain; zh: string; en: string }[] = [
  { id: "wuhan", zh: "光聚武汉", en: "Wuhan" },
  { id: "spu", zh: "超体 SPU", en: "Super SPU" },
  { id: "tech", zh: "数命科技", en: "Digital Life" },
];

function TopBar() {
  return (
    <View class="gap-2 border-b border-border/60 bg-background/75 px-4 py-3 backdrop-blur-xl">
      <View class="mx-auto w-full max-w-5xl flex-row items-center justify-between gap-3">
        <View class="gap-0.5">
          <Text class="text-base font-semibold text-foreground">江小豚 · 城市 AI 接待员</Text>
          <Text class="text-xs text-muted-foreground">Wuhan SPU City Receptionist</Text>
        </View>
        <View class="flex-row flex-wrap gap-2">
          <Each of={domains} key={(d) => d.id}>
            {(d) => <Button
              selected={domain() === d().id}
              onPress={() => goDomain(d().id)}
              class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground"
            >
              <View class="flex-row items-center gap-1.5">
                <Image src={d().id === "wuhan" ? towerIcon : d().id === "spu" ? aiIcon : labIcon} class="h-5 w-5" />
                <Text class="text-sm">{lang() === "zh" ? d().zh : d().en}</Text>
              </View>
            </Button>}
          </Each>
          <Button
            onPress={() => lang.update((x: Lang) => (x === "zh" ? "en" : "zh"))}
            class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80"
          >
            <Text class="text-sm">{lang() === "zh" ? "中 / EN" : "EN / 中"}</Text>
          </Button>
          <Button
            onPress={() => sourcesOpen.update((v) => !v)}
            class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80"
          >
            <Text class="text-sm">{t(lang(), "资料来源", "Sources")}</Text>
          </Button>
          <Button
            onPress={clearLocal}
            class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80"
          >
            <Text class="text-sm">{t(lang(), "清除", "Clear")}</Text>
          </Button>
          <Button
            onPress={() => {
              const next = theme() === "day" ? "night" : "day";
              theme.set(next);
              setColorScheme(next === "night" ? "dark" : "light");
            }}
            class="rounded-full border border-border px-3 py-1.5 text-foreground active:opacity-80"
          >
            <Text class="text-sm">{theme() === "day" ? t(lang(), "日光", "Day") : t(lang(), "夜江", "Night")}</Text>
          </Button>
        </View>
      </View>
      <View class="mx-auto w-full max-w-5xl flex-row flex-wrap gap-2">
        <Each of={DOMAIN_PODS[domain()]} key={(id) => id}>
          {(id) => <Button
            selected={pod() === id()}
            onPress={() => goPod(id())}
            class="rounded-full px-3 py-1 active:opacity-80 selected:bg-muted"
          >
            <Text class="text-sm text-foreground">{podName(id(), lang())}</Text>
          </Button>}
        </Each>
      </View>
    </View>
  );
}

function Waterline() {
  const current = DOMAIN_PODS[domain()].indexOf(pod());
  const pct = 18 + Math.max(0, current) * 21;
  return (
    <View class="h-0.5 w-full bg-muted">
      <View style={{ width: `${pct}%` }} class="h-0.5 bg-primary" />
    </View>
  );
}

function ChatPanel() {
  const draft = signal("");
  const enter = createMotion({ initial: { opacity: 0, translateY: 14, scale: 0.97 } });
  void enter.play("fadeInUp", { duration: 240 });
  const submit = () => {
    const q = draft();
    if (!q.trim()) return;
    draft.set("");
    send(q);
  };
  return (
    <View style={enter.style} class="w-[340px] gap-3 rounded-(--radius) border border-border bg-card/95 p-4 shadow-xl backdrop-blur-xl">
      <View class="flex-row items-center justify-between">
        <Text class="text-sm font-semibold text-foreground">{t(lang(), "江小豚 · 引航中", "Jiang Xiaotun · guiding")}</Text>
        <Button onPress={() => { dockState.set("docked"); chatOpen.set(false); }} class="rounded-md px-2 py-1">
          <Text class="text-xs text-muted-foreground">{t(lang(), "收起", "Close")}</Text>
        </Button>
      </View>
      <Text class="text-xs text-muted-foreground">
        {t(lang(), "上下文：", "Context: ") + podName(pod(), lang()) + (routeSeed() ? " · " + t(lang(), "线路已带入", "route attached") : "")}
      </Text>
      <If when={thinking()}>
        <View class="self-start rounded-xl bg-muted px-3 py-2">
          <Text class="text-xs text-muted-foreground animate-pulse">{t(lang(), "江小豚正在翻资料…", "Looking through the sources…")}</Text>
        </View>
      </If>
      <Scroll class="max-h-[300px]">
        <List each={messages()} keyExtractor={(m) => String(m.id)} estimatedItemSize={64} class="gap-2">
          {(m) => (
            <View class={`gap-1 rounded-md px-3 py-2 ${m().role === "user" ? "bg-muted" : "bg-background"}`}>
              <Text class="text-sm leading-6 text-foreground">{m().text}</Text>
              <If when={m().facts}>
                <EvidenceTag facts={m().facts ?? []} />
              </If>
            </View>
          )}
        </List>
      </Scroll>
      <If when={followups().length > 0}>
        <View class="gap-1">
          <Text class="text-xs text-muted-foreground">{t(lang(), "还可以问", "You can also ask")}</Text>
          <View class="flex-row flex-wrap gap-1.5">
            <Each of={followups()} key={(q) => q}>
              {(q) => <Button onPress={() => send(q())} class="rounded-full border border-primary/40 bg-card px-2 py-1">
                <Text class="text-xs text-primary">{q()}</Text>
              </Button>}
            </Each>
          </View>
        </View>
      </If>
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={quickQuestions().slice(0, 4)} key={(q) => q}>
          {(q) => <Button onPress={() => send(q())} class="rounded-full border border-border px-2 py-1">
            <Text class="text-xs text-muted-foreground">{q()}</Text>
          </Button>}
        </Each>
      </View>
      <View class="flex-row items-center gap-2">
        <Input
          value={draft()}
          onChange={(e) => draft.set(e.value)}
          onSubmit={(e) => { draft.set(e.text); submit(); }}
          placeholder={t(lang(), "问我任何问题…", "Ask me anything…")}
          returnKeyType="send"
          class="flex-1 rounded-full border border-border bg-background px-3 py-2 text-foreground"
        />
        <Button onPress={submit} class="rounded-full bg-primary px-4 py-2">
          <Text class="text-sm text-primary-foreground">{t(lang(), "发送", "Send")}</Text>
        </Button>
      </View>
    </View>
  );
}

function Dock() {
  const float = createAnimatedValue(0);
  if (!reduceMotion()) {
    const breathe = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin) }),
      Animated.timing(float, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin) }),
    ]));
    breathe.start();
    cleanup(() => breathe.stop());
  }
  return (
    <View class="absolute bottom-5 right-5 z-10 items-end gap-2">
      <If when={dockState() === "full"}>
        <ChatPanel />
      </If>
      <If when={dockState() === "peek"}>
        <Button
          onPress={() => { dockState.set("full"); chatOpen.set(true); }}
          class="max-w-[300px] flex-col items-start gap-2 rounded-(--radius) border border-border bg-card p-3 text-left active:opacity-80"
        >
          <Text class="text-sm text-foreground">{t(lang(), "想知道黄鹤楼怎么逛？", "Want a plan for Yellow Crane Tower?")}</Text>
          <Text class="text-xs text-muted-foreground">{t(lang(), "点我继续 →", "Tap to continue →")}</Text>
        </Button>
      </If>
      <If when={dockState() === "docked"}>
        <View class="rounded-2xl border border-border/70 bg-card/90 px-4 py-2 shadow-lg backdrop-blur-md">
          <Text class="text-sm font-medium text-foreground">{t(lang(), "点我聊聊吧", "Tap to chat")}</Text>
        </View>
      </If>
      <Button
        onPress={() => {
          const next: DockState = dockState() === "docked" ? "peek" : dockState() === "peek" ? "full" : "docked";
          dockState.set(next);
          chatOpen.set(next === "full");
          if (next === "full") summon(t(lang(), "你好", "Hello"));
        }}
        class="items-center justify-center rounded-full border-0 bg-transparent active:opacity-90"
      >
        <Image src={mascot} style={{ width: 128, height: 128, transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }} />
      </Button>
    </View>
  );
}

function App() {
  setColorScheme("light");
  keymap.bind("mod+k", () => {
    dockState.set("full");
    chatOpen.set(true);
    summon(t(lang(), "快捷键唤起", "Opened by shortcut"));
  });
  keymap.bind("mod+l", () => {
    lang.update((x: Lang) => (x === "zh" ? "en" : "zh"));
  });
  keymap.bind("escape", () => {
    if (dockState() === "full") { dockState.set("docked"); chatOpen.set(false); }
  });
  return (
    <View class="relative flex-1 bg-background">
      <Image src={stage} class="absolute inset-0 h-full w-full" style={{ objectFit: "cover" }} />
      <If when={theme() === "night"}>
        <View class="absolute inset-0 bg-background/70" />
      </If>
      <TopBar />
      <Waterline />
      <View class="relative flex-1">{screenFor(pod())}</View>
      <View class="absolute bottom-6 left-6 z-10 max-w-[70%] flex-row flex-wrap gap-2">
        <Each of={quickQuestions()} key={(q) => q}>
          {(q) => <Button onPress={() => { summon(q()); send(q()); }} class="rounded-full border border-border/70 bg-card/85 px-3 py-2 shadow-sm backdrop-blur-md active:opacity-80">
            <Text class="text-xs text-foreground">{q()}</Text>
          </Button>}
        </Each>
      </View>
      <Dock />
      <If when={sourcesOpen()}>
        <SourcePanel facts={FACTS} onClose={() => sourcesOpen.set(false)} />
      </If>
    </View>
  );
}

mount(App);
