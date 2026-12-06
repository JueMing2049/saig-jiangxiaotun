# SPUer·江小豚

武汉数命 SPU 城市 AI 接待员 —— SAIG 数命 SPU 国际 AI 大赛（2026.12.18–20，武汉江岸）参赛作品。

> 一个城市接待员的三种视角：**在地**（Where）、**在人**（Who）、**在事**（What）。

---

## 状态

**开发阶段**：Comet Native change 已归档，验收 15/15；核心功能、表现层与真实模型接入已完成，公网发布待授权。

- 方案稿：[`【方案】SPUer·江小豚-前期讨论稿-v0.1.html`](./【方案】SPUer·江小豚-前期讨论稿-v0.1.html)
- 开发文档：[`DEVELOPMENT.md`](./DEVELOPMENT.md)（影响地图、故事地图、验收契约）
- 设计规范：[`spuer-jiangxiaotun/DESIGN.md`](./spuer-jiangxiaotun/DESIGN.md)
- 技术选型：NSH（Native Shell）TSX 模式，发布面为 Web（`nsh package --target web` → 静态托管）

### 本地运行

```bash
cd spuer-jiangxiaotun
nsh run App.tsx --target web
# 或构建静态站
nsh package App.tsx --target web
```

### 模型 API（BYOK）

设置面板中填写 Base URL、Model、API Key；默认 `https://x.uumit.com/v1` 与 `deepseek-v4.1-flash`，Key 默认空、只存本机 Storage，不进仓库。点「测试连接」只请求 `/v1/models`，不消耗生成额度。该模型有 reasoning 字段，应用已将 `max_tokens` 提到 1200。未启用或无 Key 时自动回落本地证据规则。

### A2UI

模型按 `src/a2ui.tsx` 的协议输出 JSON，界面用统一 `A2UISurface` 渲染（不成功则回落纯文本）。官网等外链使用 `nsh/base` 的 `Link` 打开，能力声明在 `nsh.json` 的 `openUrl`。

## 赛题四项硬指标与覆盖

| 赛题要求 | 主要内容域 |
| --- | --- |
| ① 介绍武汉 | 光聚武汉 · 武汉（概貌 + Top10 经典线路） |
| ② 介绍数命 SPU 社区 | 光聚武汉 · 智民里（空间与服务）＋ 数命科技 · SPU 社区（机制） |
| ③ 武汉旅游规划 | 光聚武汉 · 武汉（行程生成器） |
| ④ 介绍 SPU 与 SAIG 比赛 | 光聚武汉 · SAIG（赛制与日程）＋ 超体 SPU 四格（理念与坐标） |

## 结构

三域十二泊位：

- **光聚武汉（Where）** 武汉 / 光谷 / 智民里 / SAIG
- **超体 SPU（Who）** BDS / SPU / OPX / FDE
- **数命科技（What）** BIWEN / Mark 印 / 超脑引擎 / SPU 社区

超体 SPU 四层不是并列栏目，而是一条**进化路径**（由下往上）：

| 层 | 名称 | 判断标准（一句） | 层内刻度 |
| --- | --- | --- | --- |
| BDS | 基础认知 | 知道自己能用 AI 做什么 | 认知状态，无级别 |
| SPU | 个体单元 | 独立判断／调用 AI／组织任务／完成交付／承担责任 | 五项能力、六类画像 |
| OPX | 组织形态 | 一个人的组织半径能撑到多大 | OPE → OPT → OPD → OPC → OPG |
| FDE | 交付形态 | 从「驻场」到「对结果负责」 | 四条件、市场金字塔、五步回路 |

定义来源：`DSH-Spuer/light-wuhan/src/common/screen-data.js` 的 `SPU_LAYERS`（id=bds, depth=0）。

## 仓库约定

- 赛题资料、对标作品截图、官方手册 PDF **不入库**（版权与体积），保留在本地；见 `.gitignore`。
- 知识层以结构化 JSON 沉淀（每条事实带来源与日期），代码与数据分离，便于复用与审计。
- 提交信息用中文简述变更意图，不以「update」为提交信息。

## 工程结构

```
spuer-jiangxiaotun/
  App.tsx            # 接待台外壳：左侧主体栏 + 单列对话流 + 底部输入区
  src/data.ts        # 事实、Top10 线路、四层坐标、产品数据
  src/store.ts       # 消息、三态引航员、设置状态、本地持久化
  src/model.ts       # BYOK 设置、连接测试、模型对话与本地兜底
  src/a2ui.tsx       # A2UI 协议与统一渲染器
  src/cards.tsx      # 本地证据卡（武汉/路线/行程/SAIG/坐标/科技/社区/资料室）
  src/ui.tsx         # 应用自有样式层，只包 nsh/base
  DESIGN.md          # 设计规范、双主题 token、动效清单
```

---

主办方与赛事官网：<https://www.dlife.love>
