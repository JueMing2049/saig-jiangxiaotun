import { Image, Text, View, createMotion, reduceMotion } from "nsh";
import { Button, Link } from "nsh/base";
import cardIcon from "../assets/icons/card.svg";
import mapIcon from "../assets/icons/map.svg";
import ringsIcon from "../assets/icons/rings.svg";
import targetIcon from "../assets/icons/target.svg";
import { FACTS } from "./data";

/** A2UI 1.0：模型回复的渲染描述，而不是纯文本。 */
export interface A2UILinkItem {
  label: string;
  url: string;
  desc?: string;
}

export interface A2UITimelineItem {
  time?: string;
  title: string;
  desc?: string;
}

export interface A2UIRouteBlock {
  title?: string;
  from?: string;
  to?: string;
  stops: string[];
  note?: string;
}

export interface A2UICompareItem {
  left: string;
  right: string;
}

export type A2UIBlock =
  | { type: "text"; text: string }
  | { type: "stats"; items: { value: string; label: string; note?: string }[] }
  | { type: "list"; items: string[] }
  | { type: "chips"; items: string[] }
  | { type: "source"; items: { name: string; page?: string }[] }
  | { type: "link"; items: A2UILinkItem[] }
  | { type: "link"; label: string; url: string; desc?: string }
  | { type: "timeline"; items: A2UITimelineItem[] }
  | { type: "route" } & A2UIRouteBlock
  | { type: "compare"; leftLabel?: string; rightLabel?: string; items: A2UICompareItem[] }
  | { type: "quote"; text: string; by?: string };

export interface A2UISpec {
  a2ui: "1.0";
  title?: string;
  subtitle?: string;
  blocks: A2UIBlock[];
}

const MAX_BLOCKS = 6;

const asText = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

const asStringList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim().length > 0) : [];

const asObjects = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];

/** 只放行平台已声明 openUrl 能力、且不会变成脚本的地址。 */
function safeHref(v: unknown): string | null {
  const url = asText(v);
  return /^(https?:\/\/|mailto:)/i.test(url) ? url : null;
}

function normalizeBlock(v: unknown): A2UIBlock | null {
  if (!v || typeof v !== "object") return null;
  const raw = v as Record<string, unknown>;
  switch (raw.type) {
    case "text": {
      const text = asText(raw.text);
      return text ? { type: "text", text } : null;
    }
    case "stats": {
      const items = asObjects(raw.items)
        .map((s) => ({ value: asText(s.value), label: asText(s.label), note: asText(s.note) || undefined }))
        .filter((s) => s.value && s.label);
      return items.length ? { type: "stats", items } : null;
    }
    case "list": {
      const items = asStringList(raw.items);
      return items.length ? { type: "list", items } : null;
    }
    case "chips": {
      const items = asStringList(raw.items);
      return items.length ? { type: "chips", items } : null;
    }
    case "source": {
      const items = asObjects(raw.items)
        .map((s) => ({ name: asText(s.name), page: asText(s.page) || undefined }))
        .filter((s) => s.name);
      return items.length ? { type: "source", items } : null;
    }
    case "link": {
      const toLink = (s: Record<string, unknown>): A2UILinkItem | null => {
        const label = asText(s.label);
        const url = safeHref(s.url);
        if (!label || !url) return null;
        return { label, url, desc: asText(s.desc) || undefined };
      };
      const items = asObjects(raw.items)
        .map(toLink)
        .filter((s): s is A2UILinkItem => s !== null);
      if (items.length) return { type: "link", items };
      const single = toLink(raw);
      return single ? { type: "link", label: single.label, url: single.url, desc: single.desc } : null;
    }
    case "timeline": {
      const items = asObjects(raw.items)
        .map((s) => ({ time: asText(s.time) || undefined, title: asText(s.title), desc: asText(s.desc) || undefined }))
        .filter((s) => s.title);
      return items.length ? { type: "timeline", items } : null;
    }
    case "route": {
      const stops = asStringList(raw.stops);
      const title = asText(raw.title) || undefined;
      const from = asText(raw.from) || undefined;
      const to = asText(raw.to) || undefined;
      const note = asText(raw.note) || undefined;
      return title || from || to || stops.length ? { type: "route", title, from, to, stops, note } : null;
    }
    case "compare": {
      const items = asObjects(raw.items)
        .map((s) => ({ left: asText(s.left), right: asText(s.right) }))
        .filter((s) => s.left && s.right);
      return items.length
        ? {
            type: "compare",
            leftLabel: asText(raw.leftLabel) || undefined,
            rightLabel: asText(raw.rightLabel) || undefined,
            items,
          }
        : null;
    }
    case "quote": {
      const text = asText(raw.text);
      return text ? { type: "quote", text, by: asText(raw.by) || undefined } : null;
    }
    default:
      return null;
  }
}

/** 模型可能在 JSON 外裹代码块或说明，取出第一个对象。 */
export function parseA2UI(raw: string): A2UISpec | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const obj = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
    if (!obj || typeof obj !== "object" || !Array.isArray(obj.blocks)) return null;
    const blocks = obj.blocks
      .map(normalizeBlock)
      .filter((b): b is A2UIBlock => b !== null)
      .slice(0, MAX_BLOCKS);
    if (!blocks.length) return null;
    return {
      a2ui: "1.0",
      title: asText(obj.title) || undefined,
      subtitle: asText(obj.subtitle) || undefined,
      blocks,
    };
  } catch {
    return null;
  }
}

/** 模型输出协议：字段、新 block 的 JSON 结构与本轮上限。 */
export const A2UI_INSTRUCTION = [
  "只输出一个 JSON 对象，不要代码块、不要解释，结构如下：",
  '{"a2ui":"1.0","title":"可选标题","subtitle":"可选副标题","blocks":[...]}',
  "最多 6 个 block。兼容旧 block：text={\"type\":\"text\",\"text\":\"...\"}；stats={\"type\":\"stats\",\"items\":[{\"value\":\"166\",\"label\":\"个湖泊\",\"note\":\"城区 43\"}]}；list={\"type\":\"list\",\"items\":[\"...\"]}；chips={\"type\":\"chips\",\"items\":[\"...\"]}；source={\"type\":\"source\",\"items\":[{\"name\":\"武汉概览\",\"page\":\"自然资源\"}]}。",
  '新增 link（两种写法都支持）：单个 {"type":"link","label":"去官网报名","url":"https://www.example.com"}；多个 {"type":"link","items":[{"label":"官方页面","url":"https://example.com","desc":"一句话说明"}]}；url 只能是资料片段或候选数据里明确给出的 https:// 或 mailto: 地址，不能猜。',
  '新增 timeline：{"type":"timeline","items":[{"time":"09:00","title":"到达","desc":"集合点"}]}；route：{"type":"route","title":"半日路线","from":"起点","to":"终点","stops":["站点一","站点二"],"note":"步行约 15 分钟"}。',
  '新增 compare：{"type":"compare","leftLabel":"空间","rightLabel":"机制","items":[{"left":"智民里","right":"真实订单"}]}；quote：{"type":"quote","text":"一句话原文或明确结论","by":"来源简称"}。',
  "fact 必须来自资料片段；没有依据就只输出一个 text block 说明资料里没有。",
].join("\n");

function Decoration(props: { src: any; class?: string }) {
  return <Image src={props.src} class={props.class ?? "h-5 w-5 opacity-60"} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}

function BlockHeading(props: { icon: any; label: string; trailing?: string }) {
  return (
    <View class="flex-row items-center gap-2 pb-0.5">
      <Decoration src={props.icon} class="h-4 w-4 opacity-70" />
      <Text class="flex-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{props.label}</Text>
      <If when={props.trailing}>
        <Text class="text-[10px] text-muted-foreground">{props.trailing ?? ""}</Text>
      </If>
    </View>
  );
}

function Frame(props: { title?: string; subtitle?: string; children: any }) {
  const enter = reduceMotion() ? null : createMotion({ enter: "fadeInUp", duration: 240 });
  return (
    <View
      style={enter ? enter.style : undefined}
      class="relative gap-3 overflow-hidden rounded-2xl border border-border/70 bg-card/92 p-4 shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-md motion-reduce:transition-none"
    >
      <View class="absolute right-0 top-0 h-12 w-12 rounded-bl-2xl bg-primary/5" />
      <View class="absolute right-3 top-3">
        <Decoration src={targetIcon} class="h-6 w-6 opacity-70" />
      </View>
      <View class="h-1 w-12 rounded-full bg-primary/70" />
      <If when={props.title}>
        <View class="gap-0.5 pr-10">
          <Text role="header" class="text-base font-semibold text-foreground">{props.title ?? ""}</Text>
          <If when={props.subtitle}>
            <Text class="text-xs text-muted-foreground">{props.subtitle ?? ""}</Text>
          </If>
        </View>
      </If>
      {props.children}
    </View>
  );
}

function ExternalLink(props: { item: A2UILinkItem }) {
  const href = safeHref(props.item.url);
  if (!href) {
    return (
      <View class="gap-0.5 rounded-xl border border-border/70 bg-background/60 px-3 py-2.5">
        <Text class="text-sm font-medium text-foreground">{props.item.label}</Text>
        <Text class="text-[11px] text-muted-foreground">{props.item.url}</Text>
      </View>
    );
  }
  return (
    <Link
      href={href}
      title={props.item.label}
      accessibilityHint="在系统默认应用中打开链接"
      class="flex-row items-start gap-3 rounded-xl border border-border/70 bg-background/60 px-3 py-2.5 transition-all duration-150 hover:border-primary/40 hover:bg-muted/60 active:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <Decoration src={targetIcon} class="mt-0.5 h-4 w-4 shrink-0 opacity-70" />
      <View class="flex-1 gap-0.5">
        <Text class="text-sm font-medium text-primary">{props.item.label}</Text>
        <If when={props.item.desc}>
          <Text class="text-xs leading-5 text-foreground">{props.item.desc ?? ""}</Text>
        </If>
        <Text class="text-[10px] text-muted-foreground">{href}</Text>
      </View>
    </Link>
  );
}

function TimelineBlock(props: { items: A2UITimelineItem[] }) {
  return (
    <View class="gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
      <BlockHeading icon={ringsIcon} label="时间线" trailing={`${props.items.length} 步`} />
      <Each of={props.items} key={(x, i) => String(i) + (x.time ?? "") + x.title}>
        {(x, i) => (
          <View class="flex-row gap-3">
            <View class="w-[64px] shrink-0 pt-0.5">
              <Text class="text-[10px] text-muted-foreground">{x().time ?? ""}</Text>
            </View>
            <View class="w-3 shrink-0 items-center">
              <View class="h-2.5 w-2.5 rounded-full border-2 border-primary bg-card" />
              <If when={i() < props.items.length - 1}>
                <View class="mt-1 w-px flex-1 bg-border" />
              </If>
            </View>
            <View class="flex-1 gap-0.5 pb-2">
              <Text class="text-sm font-medium leading-5 text-foreground">{x().title}</Text>
              <If when={x().desc}>
                <Text class="text-xs leading-5 text-muted-foreground">{x().desc ?? ""}</Text>
              </If>
            </View>
          </View>
        )}
      </Each>
    </View>
  );
}

function RouteBlock(props: A2UIRouteBlock) {
  return (
    <View class="gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
      <BlockHeading icon={mapIcon} label="路线卡" trailing={props.title} />
      <If when={props.from || props.to}>
        <View class="flex-row items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
          <Text class="max-w-[38%] text-xs font-medium text-foreground">{props.from ?? ""}</Text>
          <View class="h-px flex-1 bg-primary/50" />
          <View class="h-2 w-2 rounded-full bg-primary" />
          <Text class="max-w-[38%] text-right text-xs font-medium text-foreground">{props.to ?? ""}</Text>
        </View>
      </If>
      <If when={props.stops.length}>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={props.stops} key={(s, i) => String(i) + s}>
            {(s) => (
              <View class="flex-row items-center gap-1.5 rounded-full border border-border/70 bg-card/80 px-2.5 py-1">
                <View class="h-1.5 w-1.5 rounded-full bg-accent" />
                <Text class="text-[11px] text-foreground">{s()}</Text>
              </View>
            )}
          </Each>
        </View>
      </If>
      <If when={props.note}>
        <Text class="text-xs leading-5 text-muted-foreground">{props.note ?? ""}</Text>
      </If>
    </View>
  );
}

function CompareBlock(props: { leftLabel?: string; rightLabel?: string; items: A2UICompareItem[] }) {
  return (
    <View class="gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
      <BlockHeading icon={cardIcon} label="对照" />
      <View class="flex-row gap-2">
        <View class="flex-1 rounded-lg bg-primary/10 px-2.5 py-1.5">
          <Text class="text-[11px] font-semibold text-foreground">{props.leftLabel ?? "甲"}</Text>
        </View>
        <View class="flex-1 rounded-lg bg-accent/15 px-2.5 py-1.5">
          <Text class="text-[11px] font-semibold text-foreground">{props.rightLabel ?? "乙"}</Text>
        </View>
      </View>
      <Each of={props.items} key={(x, i) => String(i) + x.left + x.right}>
        {(x) => (
          <View class="flex-row gap-2">
            <View class="flex-1 rounded-lg border border-border/60 bg-card/80 px-2.5 py-2">
              <Text class="text-xs leading-5 text-foreground">{x().left}</Text>
            </View>
            <View class="flex-1 rounded-lg border border-border/60 bg-card/80 px-2.5 py-2">
              <Text class="text-xs leading-5 text-foreground">{x().right}</Text>
            </View>
          </View>
        )}
      </Each>
    </View>
  );
}

export function A2UISurface(props: { spec: A2UISpec }) {
  return (
    <Frame title={props.spec.title} subtitle={props.spec.subtitle}>
      <Each of={props.spec.blocks} key={(b, i) => String(i) + b.type}>
        {(b) => {
          const block = b();
          if (block.type === "stats") {
            return (
              <View class="flex-row flex-wrap gap-2">
                <Each of={block.items} key={(s, i) => String(i) + s.label}>
                  {(s) => (
                    <View class="min-w-[112px] flex-1 gap-0.5 rounded-xl bg-muted/60 p-3 transition-colors duration-150 hover:bg-muted active:opacity-80 motion-reduce:transition-none">
                      <Text class="text-xl font-semibold text-foreground">{s().value}</Text>
                      <Text class="text-xs text-foreground">{s().label}</Text>
                      <If when={s().note}>
                        <Text class="text-xs text-muted-foreground">{s().note ?? ""}</Text>
                      </If>
                    </View>
                  )}
                </Each>
              </View>
            );
          }
          if (block.type === "list") {
            return (
              <View class="gap-1">
                <Each of={block.items} key={(x, i) => String(i) + x}>
                  {(x) => (
                    <View class="flex-row items-start gap-2 rounded-lg px-1 py-0.5 transition-colors duration-150 hover:bg-muted/50 motion-reduce:transition-none">
                      <View class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <Text class="flex-1 text-sm leading-6 text-foreground">{x()}</Text>
                    </View>
                  )}
                </Each>
              </View>
            );
          }
          if (block.type === "chips") {
            return (
              <View class="flex-row flex-wrap gap-2">
                <Each of={block.items} key={(x, i) => String(i) + x}>
                  {(x) => (
                    <Button class="rounded-full border border-border/70 bg-background/70 px-3 py-1 transition-all duration-150 hover:border-primary/40 hover:bg-muted/70 active:scale-[0.97] active:opacity-80 motion-reduce:transition-none">
                      <Text class="text-xs text-foreground">{x()}</Text>
                    </Button>
                  )}
                </Each>
              </View>
            );
          }
          if (block.type === "source") {
            return (
              <View class="gap-1 rounded-lg bg-background/60 p-2.5">
                <BlockHeading icon={cardIcon} label="依据" trailing={`${block.items.length} 条`} />
                <Each of={block.items} key={(s, i) => String(i) + s.name}>
                  {(s) => (
                    <View class="flex-row items-start gap-2 py-0.5">
                      <View class="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                      <Text class="flex-1 text-xs leading-5 text-muted-foreground">{s().name}{s().page ? " · " + s().page : ""}</Text>
                    </View>
                  )}
                </Each>
              </View>
            );
          }
          if (block.type === "link") {
            const links: A2UILinkItem[] = "items" in block
              ? block.items
              : [{ label: block.label, url: block.url, desc: block.desc }];
            return (
              <View class="gap-2">
                <BlockHeading icon={targetIcon} label="延伸阅读" trailing={`${links.length} 条`} />
                <Each of={links} key={(x, i) => String(i) + x.url}>
                  {(x) => <ExternalLink item={x()} />}
                </Each>
              </View>
            );
          }
          if (block.type === "timeline") {
            return <TimelineBlock items={block.items} />;
          }
          if (block.type === "route") {
            return <RouteBlock {...block} />;
          }
          if (block.type === "compare") {
            return <CompareBlock leftLabel={block.leftLabel} rightLabel={block.rightLabel} items={block.items} />;
          }
          if (block.type === "quote") {
            return (
              <View class="gap-1.5 rounded-r-xl border-l-2 border-primary bg-muted/50 px-3 py-2.5 transition-colors duration-150 hover:bg-muted/70 motion-reduce:transition-none">
                <Text class="text-sm italic leading-6 text-foreground">“{block.text}”</Text>
                <If when={block.by}>
                  <Text class="text-[11px] text-muted-foreground">— {block.by ?? ""}</Text>
                </If>
              </View>
            );
          }
          return (
            <View class="rounded-lg border-l-2 border-primary/40 pl-3">
              <Text class="text-sm leading-6 text-foreground">{block.text}</Text>
            </View>
          );
        }}
      </Each>
    </Frame>
  );
}

/** 本地演示用：把一条已知事实包成 A2UI，验证渲染器。 */
export function demoSpec(): A2UISpec {
  const f = FACTS.find((x) => x.id === "community.def");
  return {
    a2ui: "1.0",
    title: "数命 SPU 社区",
    subtitle: "空间与机制分开看",
    blocks: [
      { type: "stats", items: [
        { value: "8000", label: "平方米", note: "智民里 + 光谷" },
        { value: "6", label: "栋文物", note: "红砖墙 · 石材窗套" },
        { value: "3.7", label: "公里街区", note: "智民里到保元里" },
      ] },
      { type: "text", text: f ? f.zh : "社区以真实订单为教材。" },
      { type: "chips", items: ["智民里怎么走", "社区怎么加入", "周边吃什么"] },
      { type: "source", items: [{ name: "数命SPU社区说明" }, { name: "极目新闻", page: "2026-10" }] },
    ],
  };
}
