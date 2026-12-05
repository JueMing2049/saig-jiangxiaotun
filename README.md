# SPUer·江小豚

武汉数命 SPU 城市 AI 接待员 —— SAIG 数命 SPU 国际 AI 大赛（2026.12.18–20，武汉江岸）参赛作品。

> 一个城市接待员的三种视角：**在地**（Where）、**在人**（Who）、**在事**（What）。

---

## 状态

前期方案阶段。尚未进入编码（尚未初始化 NSH 工程）。

- 方案稿：[`【方案】SPUer·江小豚-前期讨论稿-v0.1.html`](./【方案】SPUer·江小豚-前期讨论稿-v0.1.html)
- 技术选型：NSH（Native Shell）TSX 模式，发布面为 Web（`nsh package --target web` → 静态托管）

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

## 计划目录（初始化 NSH 后落地）

工程目录名统一为 `spuer-jiangxiaotun`（与方案一致）：

```
spuer-jiangxiaotun/
  App.tsx            # mount 与根布局
  src/theme/         # 语义 token（双主题：日光江城 / 夜江灯影）
  src/ui/            # 应用自有样式层，只包 nsh/base
  src/store/         # session / dock / chat / card
  src/data/          # knowledge / routes / policy / levels + 规则生成器
  src/features/      # wuhan / spu / tech / shell
```

---

主办方与赛事官网：<https://www.dlife.love>
