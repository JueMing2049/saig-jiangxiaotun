# SPUer · 江小豚

**武汉数命 SPU 城市 AI 接待员** —— SAIG 数命 SPU 国际 AI 大赛（2026.12.18–20，武汉江岸）参赛作品。

> 一个城市接待员的三种视角：**在地**（Where）、**在人**（Who）、**在事**（What）。

---

## 项目状态

| 项 | 状态 |
| --- | --- |
| Comet Native 工作流 | 已归档，验收 **15/15** 通过 |
| 功能开发 | 完成；回归测试 **11/11** 通过 |
| 表现层 | 完成：双主题、江城插画底图、玻璃卡、生成图标、A2UI 渲染 |
| 模型 | 已接入 `deepseek-v4.1-flash`（BYOK，默认关闭，失败回落本地规则） |
| 公网发布 | 已上线，分享链接见下方「在线体验」 |

文档入口：
- [开发文档 DEVELOPMENT.md](./DEVELOPMENT.md)：影响地图、故事地图、验收契约
- [设计规范 DESIGN.md](./spuer-jiangxiaotun/DESIGN.md)：视觉语言、双主题 token、动效清单、迭代记录
- [前期讨论稿 v0.2](./【方案】SPUer·江小豚-前期讨论稿-v0.1.html)：需求解构与辩证审查

---

## 在线体验

<https://jiangxiaotun-receptionist-46280.app.workbuddy.host/?sharecode=UR22Y5Q7Z5>

> 说明：公网版本未预置 API Key，默认走本地证据规则；如需真实模型回答，在应用内「设置」中填入自己的 Key（只存本机）。

---

## 赛题四项硬指标与覆盖

| 赛题要求 | 主要入口 | 纵深入口 |
| --- | --- | --- |
| ① 介绍武汉 | 光聚武汉 · 介绍武汉 | Top10 线路、天气、美食街区 |
| ② 介绍数命 SPU 社区 | 智民里 SPU 社区（空间 / 机制 / 加入三页签） | 数命科技 · SPU 社区 |
| ③ 武汉旅游规划 | 旅游规划卡：Top10 可点选、天数 / 季节筛选、Day 时间轴、换一换、问这条路线 | 手册线路攻略 01–10 |
| ④ 介绍 SPU 与 SAIG | SAIG 比赛（选手 / 观众 / 出单 / 摆摊四身份页签） | 超体 SPU 四层坐标 |

---

## 产品结构

**交互范式**：左侧为江小豚主体栏（能力入口在上、小豚与工具在下），右侧为**单列对话流**——所有信息都是小豚说出来的回复，不是摊在页面上的内容。

**三域十二泊位**（侧边栏 2×2 田字菜单）：

- **光聚武汉**：介绍武汉 / 旅游规划 / 智民里 SPU 社区 / SAIG 比赛
- **超体 SPU**：SPU 个体单元 / BDS 基础认知 / OPX 五级 / FDE 四条件
- **数命科技**：产品总览 / BIWEN / Mark 印 / 社区机制

**超体 SPU 四层**是一条进化路径，不是四张并列卡片：

| 层 | 名称 | 判断标准 | 层内刻度 |
| --- | --- | --- | --- |
| BDS | 基础认知 | 知道自己能用 AI 做什么 | 任务分拣 |
| SPU | 个体单元 | 独立判断／调用 AI／组织任务／完成交付／承担责任 | 五项能力、六类画像 |
| OPX | 组织形态 | 一个人的组织半径能撑到多大 | OPE → OPT → OPD → OPC → OPG |
| FDE | 交付形态 | 从驻场到对结果负责 | 四条件、市场金字塔、五步回路 |

定义来源：`DSH-Spuer/light-wuhan/src/common/screen-data.js` 的 `SPU_LAYERS`。

---

## 关键能力

1. **接待员人格**：江小豚形象、呼吸浮动、三态引航、空闲提示。
2. **结构化回复（A2UI）**：回复不是纯文本，而是 `text / stats / list / chips / source / link / timeline / route / compare / quote` 的统一渲染卡；模型输出 JSON spec，失败回落本地证据卡。
3. **可信契约**：事实条目带 id、来源、页码、抓取日；无据时明确说「资料里没有」并给官网替代入口；每条回答可展开证据。
4. **场景化问答**：社区按「空间 / 加入 / 概览」分流；SAIG 按四种身份分流；旅游按路线名／seed 返回对应详情；SPU 四层各有交互判据。
5. **可点击外链**：SAIG 官网、赛事页等用 `nsh/base` 的 `Link` 打开，能力声明在 `nsh.json` 的 `openUrl`。
6. **本机优先**：对话、坐标卡、模型设置存本机 Storage；Key 不上传、不进仓库；可一键清除。

---

## 工程结构

```
spuer-jiangxiaotun/
  App.tsx            # 接待台外壳：主体栏 + 单列对话流 + 输入区 + 设置面板
  src/data.ts        # 事实库、Top10 线路、四层坐标、产品数据
  src/store.ts       # 消息、场景分流、本地持久化、状态
  src/model.ts       # BYOK 设置、连接测试、模型对话与本地兜底
  src/a2ui.tsx       # A2UI 协议、解析器与统一渲染器
  src/cards.tsx      # 八类本地证据卡
  src/ui.tsx         # 应用自有样式层，只包 nsh/base
  DESIGN.md          # 设计规范与动效清单
  assets/            # 江城底图、吉祥物、12 个生成图标
```

技术选型：**NSH（Native Shell）TSX 模式**，Web 为唯一发布面；不引 Rust；静态站由 `nsh package --target web` 产出。

---

## 本地运行

```bash
cd spuer-jiangxiaotun
nsh run App.tsx --target web          # 开发，http://127.0.0.1:8790/
nsh check                             # 类型检查
nsh test                              # 11 项回归测试
nsh package App.tsx --target web      # 产出 .nsh/out/江小豚 · 城市AI接待员/
```

### 模型 API（BYOK）

设置面板填写 Base URL、Model、API Key。默认 `https://x.uumit.com/v1` + `deepseek-v4.1-flash`，Key 默认为空、只存本机。点「测试连接」只请求 `/v1/models`，不消耗生成额度。该模型有 reasoning 字段，应用已将 `max_tokens` 设为 1200。未启用或无 Key 时自动回落本地证据规则，功能不中断。

---

## 资料来源

- 赛事官网 <https://www.dlife.love> 与赛事页 <https://www.dlife.love/saig/>
- `中文资料/`：SAIG 赛题说明、数命 SPU 说明、数命 SPU 社区说明、武汉概览、2026 武汉旅游产品手册
- `英文资料/`：对应英文版
- 桌面原件：`05-角色层.html`、`07-OPX层.html`、`08-FDE层.html`（《智能个体进化全景》系列）
- 对标案例与设计稿：`对标案例/`、`设计稿参考/`

赛事资料、对标截图与官方手册 PDF **不入库**（版权与体积），保留在本地；见 `.gitignore`。

---

## 仓库约定

- 提交信息用中文简述变更意图，不以 `update` 为提交信息。
- 代码与数据分离；事实可追溯；Key 与本地工具链不进仓库。
- 历史决策保留在 `docs/comet/archive/` 与 `DEVELOPMENT.md`。
