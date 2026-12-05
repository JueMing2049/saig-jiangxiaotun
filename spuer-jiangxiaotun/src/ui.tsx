import { Image, Scroll, Text, View, type ImageAsset, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { signal } from "nsh";
import { t, type Fact } from "./data";
import { lang } from "./store";

export function Card(props: { title?: string; subtitle?: string; children: JSX.Element; class?: string; style?: ViewStyle }) {
  return (
    <View style={props.style} class={`gap-4 rounded-(--radius) border border-border/70 bg-card/85 p-6 shadow-lg backdrop-blur-md transition-colors ${props.class ?? ""}`}>
      <If when={props.title}>
        <View class="gap-1">
          <Text role="header" class="text-xl font-semibold text-foreground">{props.title ?? ""}</Text>
          <If when={props.subtitle}>
            <Text class="text-sm leading-6 text-muted-foreground">{props.subtitle ?? ""}</Text>
          </If>
        </View>
      </If>
      {props.children}
    </View>
  );
}

export function Pill(props: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Button
      onPress={props.onPress}
      selected={props.active ?? false}
      class="rounded-full border border-border/80 bg-card/70 px-4 py-1.5 text-sm text-foreground shadow-sm transition-colors hover:bg-muted active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground focus-visible:outline focus-visible:outline-2"
    >
      <Text class="text-sm text-foreground">{props.label}</Text>
    </Button>
  );
}

export function LinkButton(props: { label: string; onPress?: () => void; primary?: boolean }) {
  return (
    <Button
      onPress={props.onPress}
      class={`self-start rounded-(--radius) px-4 py-2 ${props.primary ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground"} active:opacity-80 focus-visible:outline focus-visible:outline-2`}
    >
      <Text class="text-sm font-medium">{props.label}</Text>
    </Button>
  );
}

export function EvidenceTag(props: { facts?: Fact[] }) {
  const open = signal(false);
  const facts = props.facts ?? [];
  if (!facts.length) return <View />;
  return (
    <View class="mt-2 gap-1">
      <Button onPress={() => open.update((v) => !v)} class="self-start rounded-md border border-border px-2 py-1 active:opacity-80">
        <Text class="text-xs text-muted-foreground">{t(lang(), "证据", "Source")} {facts.length} · {facts[0].source}</Text>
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
    <Button onPress={props.onPress} class="w-full flex-row items-center justify-between gap-3 rounded-md px-2 py-2 active:opacity-80">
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
    <View class="absolute right-5 top-24 z-20 w-[380px] max-w-[360px] gap-3 rounded-(--radius) border border-border bg-card p-4">
      <View class="flex-row items-center justify-between">
        <Text class="text-base font-semibold text-foreground">{t(lang(), "资料室", "Source room")}</Text>
        <Button onPress={props.onClose} class="rounded-md px-2 py-1">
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
      class="min-w-[104px] flex-1 flex-col items-center gap-2 rounded-2xl border border-border/60 bg-card/90 px-3 py-4 shadow-sm transition-colors hover:bg-muted active:opacity-80"
    >
      <Image src={props.icon} class="h-12 w-12" />
      <Text class="text-sm font-medium text-foreground">{props.label}</Text>
    </Button>
  );
}
