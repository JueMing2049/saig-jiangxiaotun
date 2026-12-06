import { Image, Scroll, Text, View, createMotion, reduceMotion, signal, type ImageAsset, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import cardIcon from "../assets/icons/card.svg";
import mapIcon from "../assets/icons/map.svg";
import ringsIcon from "../assets/icons/rings.svg";
import { t, type Fact } from "./data";
import { lang } from "./store";

function Decoration(props: { src: ImageAsset | string; class?: string }) {
  return (
    <Image
      src={props.src}
      class={props.class ?? "h-5 w-5 opacity-60"}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

function enterMotion() {
  return reduceMotion() ? null : createMotion({ enter: "fadeInUp", duration: 220 });
}

export function Card(props: { title?: string; subtitle?: string; children: JSX.Element; class?: string; style?: ViewStyle }) {
  const enter = enterMotion();
  return (
    <View
      style={enter ? [enter.style, props.style] : props.style}
      class={`relative gap-4 overflow-hidden rounded-(--radius) border border-border/70 bg-card/85 p-6 shadow-lg backdrop-blur-md transition-all duration-200 hover:border-primary/40 hover:shadow-xl motion-reduce:transition-none ${props.class ?? ""}`}
    >
      <View class="absolute right-0 top-0 h-16 w-16 rounded-bl-3xl bg-primary/5" />
      <View class="absolute right-4 top-4"><Decoration src={cardIcon} class="h-7 w-7 opacity-70" /></View>
      <View class="hidden" />
      <View class="gap-1 pr-12">
        <Text role="header" class="text-xl font-semibold text-foreground">{props.title ?? ""}</Text>
        <Text class="text-sm leading-6 text-muted-foreground">{props.subtitle ?? ""}</Text>
      </View>
      {props.children}
    </View>
  );
}

export function Pill(props: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Button
      onPress={props.onPress}
      selected={props.active ?? false}
      class="rounded-full border border-border/80 bg-card/70 px-4 py-1.5 text-sm text-foreground shadow-sm transition-all duration-150 hover:border-primary/40 hover:bg-muted active:scale-[0.97] active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground focus-visible:outline focus-visible:outline-2 motion-reduce:transition-none"
    >
      <Text class="text-sm text-foreground">{props.label}</Text>
    </Button>
  );
}

export function LinkButton(props: { label: string; onPress?: () => void; primary?: boolean }) {
  return (
    <Button
      onPress={props.onPress}
      class={`self-start rounded-(--radius) px-4 py-2 transition-all duration-150 hover:opacity-90 active:scale-[0.97] active:opacity-80 focus-visible:outline focus-visible:outline-2 motion-reduce:transition-none ${props.primary ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground"}`}
    >
      <Text class="text-sm font-medium">{props.label}</Text>
    </Button>
  );
}

export function EvidenceTag(props: { facts?: Fact[] }) {
  const enter = enterMotion();
  const open = signal(false);
  const facts = props.facts ?? [];
  if (!facts.length) return <View />;
  return (
    <View style={enter ? enter.style : undefined} class="mt-3 gap-1 rounded-xl border border-border bg-card/80 p-3 shadow-sm">
      <Button onPress={() => open.update((v) => !v)} class="self-start flex-row items-center gap-2 rounded-lg px-2 py-1.5 transition-colors duration-150 hover:bg-muted active:opacity-80 motion-reduce:transition-none">
        <Decoration src={ringsIcon} class="h-4 w-4 opacity-80" />
        <Text class="text-sm font-medium text-foreground">{t(lang(), "证据", "Source")} {facts.length} · {facts[0].source}</Text>
      </Button>
      <If when={open()}>
        <View class="gap-1 rounded-md border border-border bg-background p-3">
          <Each of={facts} key={(f: Fact) => f.id}>
            {(f) => <View class="gap-0.5">
              <Text class="text-xs text-foreground">{f().id}</Text>
              <Text class="text-xs text-muted-foreground">　{t(lang(), "来源", "Source")}：{f().source}{f().page ? " · " + f().page : ""} · {t(lang(), "抓取", "fetched")} {f().fetched}</Text>
            </View>}
          </Each>
        </View>
      </If>
    </View>
  );
}

export function Row(props: { label: string; value: string; note?: string; onPress?: () => void }) {
  return (
    <Button onPress={props.onPress} class="w-full flex-row items-center justify-between gap-3 rounded-md px-2 py-2 transition-colors duration-150 hover:bg-muted/60 active:opacity-80 motion-reduce:transition-none">
      <View class="flex-1 gap-0.5">
        <Text class="text-sm font-medium text-foreground">{props.label}</Text>
        <If when={props.note}>
          <Text class="text-xs text-muted-foreground">{props.note ?? ""}</Text>
        </If>
      </View>
      <Text class="text-xs text-muted-foreground">{props.value}</Text>
    </Button>
  );
}

export function SourcePanel(props: { facts: Fact[]; onClose: () => void }) {
  const enter = enterMotion();
  const unique = (): { key: string; source: string; page: string; count: number }[] => {
    const map = new Map<string, { key: string; source: string; page: string; count: number }>();
    for (const f of props.facts) {
      const key = f.source + " · " + (f.page ?? "—");
      const hit = map.get(key);
      if (hit) hit.count += 1;
      else map.set(key, { key, source: f.source, page: f.page ?? "—", count: 1 });
    }
    return Array.from(map.values());
  };
  return (
    <View style={enter ? enter.style : undefined} class="absolute right-5 top-24 z-20 w-[380px] max-w-[360px] gap-3 rounded-(--radius) border border-border bg-card p-4 shadow-xl transition-all duration-200 motion-reduce:transition-none">
      <View class="flex-row items-center justify-between">
        <View class="flex-row items-center gap-2">
          <Decoration src={mapIcon} class="h-5 w-5 opacity-70" />
          <Text class="text-base font-semibold text-foreground">{t(lang(), "资料室", "Source room")}</Text>
        </View>
        <Button onPress={props.onClose} class="rounded-md px-2 py-1 transition-colors duration-150 hover:bg-muted active:opacity-80 motion-reduce:transition-none">
          <Text class="text-xs text-muted-foreground">{t(lang(), "关闭", "Close")}</Text>
        </Button>
      </View>
      <Text class="text-xs text-muted-foreground">{t(lang(), "本应用只使用以下资料；所有事实均可追溯。", "Every fact in this app comes from these sources.")}</Text>
      <Scroll class="max-h-[520px]">
        <Each of={unique()} key={(x) => x.key}>
          {(x) => <View class="gap-0.5 border-b border-border py-2">
            <Text class="text-sm text-foreground">{x().source}</Text>
            <Text class="text-xs text-muted-foreground">{x().page} · {x().count} {t(lang(), "条", "items")}</Text>
          </View>}
        </Each>
      </Scroll>
    </View>
  );
}


export function FeatureTile(props: { icon: ImageAsset | string; label: string; onPress?: () => void }) {
  return (
    <Button
      onPress={props.onPress}
      class="min-w-[104px] flex-1 flex-col items-center gap-2 rounded-2xl border border-border/60 bg-card/90 px-3 py-4 shadow-sm transition-all duration-150 hover:border-primary/40 hover:bg-muted hover:shadow-md active:scale-[0.97] active:opacity-80 motion-reduce:transition-none"
    >
      <Image src={props.icon} class="h-12 w-12" />
      <Text class="text-sm font-medium text-foreground">{props.label}</Text>
    </Button>
  );
}
