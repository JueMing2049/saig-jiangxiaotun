import { Text, View, type JSX } from "nsh";
import { Button } from "nsh/base";
import { signal } from "nsh";
import { t, type Fact } from "./data";
import { lang } from "./store";

export function Card(props: { title?: string; subtitle?: string; children: JSX.Element; class?: string }) {
  return (
    <View class={`gap-3 rounded-(--radius) border border-border bg-card p-5 ${props.class ?? ""}`}>
      <If when={props.title}>
        <View class="gap-1">
          <Text role="header" class="text-lg font-semibold text-foreground">{props.title ?? ""}</Text>
          <If when={props.subtitle}>
            <Text class="text-sm text-muted-foreground">{props.subtitle ?? ""}</Text>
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
      class="rounded-full border border-border px-3 py-1.5 text-sm text-foreground active:opacity-80 selected:border-primary selected:bg-primary selected:text-primary-foreground focus-visible:outline focus-visible:outline-2"
    >
      <Text class="text-sm text-foreground">{props.label}</Text>
    </Button>
  );
}

export function LinkButton(props: { label: string; onPress?: () => void; primary?: boolean }) {
  return (
    <Button
      onPress={props.onPress}
      class={`rounded-(--radius) px-4 py-2 ${props.primary ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground"} active:opacity-80 focus-visible:outline focus-visible:outline-2`}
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
