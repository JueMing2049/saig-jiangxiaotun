import { Text, View } from "nsh";
import { FACTS } from "./data";

/** A2UI 1.0：模型回复的渲染描述，而不是纯文本。 */
export type A2UIBlock =
  | { type: "text"; text: string }
  | { type: "stats"; items: { value: string; label: string; note?: string }[] }
  | { type: "list"; items: string[] }
  | { type: "chips"; items: string[] }
  | { type: "source"; items: { name: string; page?: string }[] };

export interface A2UISpec {
  a2ui: "1.0";
  title?: string;
  subtitle?: string;
  blocks: A2UIBlock[];
}

/** 模型可能在 JSON 外裹代码块或说明，取出第一个对象。 */
export function parseA2UI(raw: string): A2UISpec | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const obj = JSON.parse(raw.slice(start, end + 1)) as Partial<A2UISpec>;
    if (!obj || !Array.isArray(obj.blocks)) return null;
    return obj as A2UISpec;
  } catch {
    return null;
  }
}

/** 模型输出协议：字段与本轮允许的 block 类型。 */
export const A2UI_INSTRUCTION = [
  "只输出一个 JSON 对象，不要代码块、不要解释，结构如下：",
  '{"a2ui":"1.0","title":"可选标题","subtitle":"可选副标题","blocks":[...]}',
  'block 只能是：{"type":"text","text":"..."}、{"type":"stats","items":[{"value":"166","label":"个湖泊","note":"城区 43"}]}、{"type":"list","items":["..."]}、{"type":"chips","items":["..."]}、{"type":"source","items":[{"name":"武汉概览","page":"自然资源"}]}。',
  "最多 4 个 block；fact 必须来自资料片段；没有依据就只输出一个 text block 说明资料里没有。",
].join("\n");

function Frame(props: { title?: string; subtitle?: string; children: any }) {
  return (
    <View class="overflow-hidden rounded-2xl border border-border/70 bg-card/92 shadow-sm">
      <View class="h-1 w-full bg-primary/60" />
      <View class="gap-3 p-4">
        <If when={props.title}>
          <View class="gap-0.5">
            <Text role="header" class="text-base font-semibold text-foreground">{props.title ?? ""}</Text>
            <If when={props.subtitle}>
              <Text class="text-xs text-muted-foreground">{props.subtitle ?? ""}</Text>
            </If>
          </View>
        </If>
        {props.children}
      </View>
    </View>
  );
}

export function A2UISurface(props: { spec: A2UISpec }) {
  return (
    <Frame title={props.spec.title} subtitle={props.spec.subtitle}>
      <Each of={props.spec.blocks} key={(b, i) => String(i)}>
        {(b) => {
          const block = b();
          if (block.type === "stats") {
            return (
              <View class="flex-row flex-wrap gap-2">
                <Each of={block.items} key={(s, i) => String(i)}>
                  {(s) => <View class="min-w-[112px] flex-1 gap-0.5 rounded-xl bg-muted/60 p-3">
                    <Text class="text-xl font-semibold text-foreground">{s().value}</Text>
                    <Text class="text-xs text-foreground">{s().label}</Text>
                    <If when={s().note}><Text class="text-xs text-muted-foreground">{s().note ?? ""}</Text></If>
                  </View>}
                </Each>
              </View>
            );
          }
          if (block.type === "list") {
            return (
              <View class="gap-1">
                <Each of={block.items} key={(x, i) => String(i)}>
                  {(x) => <View class="flex-row items-start gap-2">
                    <View class="mt-2 h-1.5 w-1.5 rounded-full bg-primary" />
                    <Text class="flex-1 text-sm leading-6 text-foreground">{x()}</Text>
                  </View>}
                </Each>
              </View>
            );
          }
          if (block.type === "chips") {
            return (
              <View class="flex-row flex-wrap gap-2">
                <Each of={block.items} key={(x, i) => String(i)}>
                  {(x) => <View class="rounded-full border border-border/70 bg-background/70 px-3 py-1">
                    <Text class="text-xs text-foreground">{x()}</Text>
                  </View>}
                </Each>
              </View>
            );
          }
          if (block.type === "source") {
            return (
              <View class="gap-1 rounded-lg bg-background/60 p-2">
                <Each of={block.items} key={(s, i) => String(i)}>
                  {(s) => <Text class="text-xs text-muted-foreground">{s().name}{s().page ? " · " + s().page : ""}</Text>}
                </Each>
              </View>
            );
          }
          return <Text class="text-sm leading-6 text-foreground">{block.text}</Text>;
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
