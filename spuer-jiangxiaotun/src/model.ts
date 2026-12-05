import { Storage } from "nsh";
import { FACTS } from "./data";
import { A2UI_INSTRUCTION, parseA2UI, type A2UISpec } from "./a2ui";

export interface ModelSettings {
  enabled: boolean;
  baseUrl: string;
  model: string;
  apiKey: string;
  readAloud: boolean;
}

const KEY = "jxt.model";

export const defaultSettings: ModelSettings = {
  enabled: false,
  baseUrl: "https://x.uumit.com/v1",
  model: "deepseek-v4.1-flash",
  apiKey: "",
  readAloud: false,
};

let current: ModelSettings = { ...defaultSettings };

export function getSettings(): ModelSettings {
  return current;
}

export function setSettings(patch: Partial<ModelSettings>): ModelSettings {
  current = { ...current, ...patch };
  void Storage.setItem(KEY, JSON.stringify(current));
  return current;
}

export function loadSettings(): void {
  void Storage.getItem(KEY).then((raw) => {
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as Partial<ModelSettings>;
      current = { ...defaultSettings, ...saved };
    } catch {
      current = { ...defaultSettings };
    }
  });
}

function endpoint(path: string): string {
  return current.baseUrl.replace(/\/+$/, "") + path;
}

/** 连接测试：只请求 /models，不消耗生成额度。 */
export async function testConnection(): Promise<string> {
  const s = current;
  if (!s.baseUrl) return "请先填写 Base URL";
  if (!s.apiKey) return "请先填写 API Key";
  try {
    const res = await fetch(endpoint("/models"), {
      method: "GET",
      headers: { Authorization: "Bearer " + s.apiKey },
    });
    if (!res.ok) return `连接失败：HTTP ${res.status}`;
    const body = (await res.json()) as { data?: { id?: string }[] };
    const first = body.data && body.data[0] && body.data[0].id;
    return first ? `连接成功 · 可用模型示例 ${first}` : "连接成功";
  } catch (e) {
    return "连接失败：" + (e instanceof Error ? e.message : String(e));
  }
}

const SYSTEM = [
  "你是江小豚，武汉数命 SPU 城市 AI 接待员。",
  "只使用下面给出的资料片段回答；资料没有写的，直接说这几份资料里没有写，并给出替代入口。",
  "不推算票价、时长、奖金、截止日期；不替主办方承诺。回答控制在 120 字内，先给结论再给依据。",
  "资料片段：",
].join("\n");

function snippets(q: string): string {
  const hit = FACTS.filter((f) => f.keywords.some((k) => q.toLowerCase().indexOf(k.toLowerCase()) >= 0));
  const picked = (hit.length ? hit : FACTS).slice(0, 8);
  return picked.map((f) => `- ${f.zh}（来源：${f.source}）`).join("\n");
}

/** BYOK 对话：只做“基于片段的改写”，不放开自由发挥。失败返回 null，由本地规则兜底。 */
export async function modelReply(q: string): Promise<{ text: string; spec?: A2UISpec; note: string } | null> {
  const s = current;
  if (!s.enabled || !s.apiKey || !s.baseUrl) return null;
  try {
    const res = await fetch(endpoint("/chat/completions"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + s.apiKey,
      },
      body: JSON.stringify({
        model: s.model,
        temperature: 0.2,
        max_tokens: 1200,
        messages: [
          { role: "system", content: SYSTEM + "\n" + A2UI_INSTRUCTION + "\n资料片段：\n" + snippets(q) },
          { role: "user", content: q },
        ],
      }),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      model?: string;
    };
    const raw = body.choices && body.choices[0] && body.choices[0].message && body.choices[0].message.content;
    if (!raw) return null;
    const spec = parseA2UI(raw);
    if (spec) return { text: "", spec, note: "A2UI：" + (body.model ?? s.model) };
    return { text: raw.trim(), note: "模型：" + (body.model ?? s.model) };
  } catch {
    return null;
  }
}
