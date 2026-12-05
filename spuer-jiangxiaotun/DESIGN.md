# 江小豚 · 视觉与设计规范（NSH）

## 视觉语言

「江城玻璃」：日光江城水彩插画舞台 ＋ 半透明玻璃卡 ＋ 江豚蓝/江水青点缀。桌面与 Web 为首要目标；移动端沿用同一 token，改为底部 sheet。

- 字体：系统无衬线（NSH `font-sans`），标题最多两级（`text-xl` / `text-2xl`），正文 `text-sm`，辅助 `text-xs` 且仅用于标注。
- 圆角：统一 `rounded-(--radius)`（16px）；胶囊仅用于导航 chip 与引航员，符合语义。
- 间距：4pt 栅格；卡内 `p-6`，同级内容 `gap-4`，小组件 `gap-2`。
- 层次：底图层 → 半透明顶栏 → 玻璃卡内容 → 三态引航员 → 资料室浮层。
- token：全部颜色取自 `nsh.json` 的 `theme.cssVars.light/dark`；表现层无裸色值。

## 双主题

| 语义 | 日光江城 light | 夜江灯影 dark |
| --- | --- | --- |
| background | #EAF3FB | #0B0F14 |
| foreground | #0E2A3D | #E7EEF6 |
| card | #FFFFFFDD | #141C24F2 |
| primary | #2E8BC8 | #4EA8DE |
| accent | #48C9C0 | #48C9C0 |
| muted-foreground | #5A7183 | #8FA3B4 |
| border | #C7D9E6 | #2A3A48 |

夜江模式在底图上叠 `bg-background/70` 遮罩，不用第二张插画。

## 动效清单（Motion inventory）

| 状态变化 | 工具 | token / 时长 | reduced motion |
| --- | --- | --- | --- |
| 按钮 hover／press | `transition-colors` + `active:opacity-80` | base / 150ms | 保留即时反馈，去掉过渡 |
| 域与泊位切换选中 | 选中色即时切换 + 水位线宽度变化 | base | 水位线停在静态刻度 |
| 「更多介绍／路线」唤豚 | 面板从触发点生长（createMotion + fadeInUp，240ms） | slow / 240ms spring | 直接显示 |
| 资料室开合 | 浮层挂载 + close 按钮 | base | 直接显示 |
| 引航员三态 | 泊靠→探头→全展，状态派生 | base | 直接切换 |
| 拖拽吸附 | PanResponder 释放后 snap 到左右 | spring | 仍吸附，无回弹 |
| 内容加载 | 无骨架屏（本地数据，瞬时） | — | — |

## Finishing checklist（本轮截图核对）

- Radius：卡与面板统一 `rounded-(--radius)`，圆钮与胶囊为刻意圆形 → 通过
- Typography：标题 2 级、正文 1 级、辅助 1 级；无裸字号 → 通过
- Spacing：`p-6` / `gap-4` / `gap-2` 三级 → 通过
- Alignment：内容居中单脊柱，顶栏左右两端固定 → 通过
- Color：全部语义 token；正文对比度在浅色下 ≥4.5:1 → 通过
- Hover/Pressed：`hover:bg-muted`、`active:opacity-80` → 通过
- States：selected / disabled 由 nsh/base + selected: 类承担 → 通过
- Motion：见上表；reduced motion 降级策略已记录 → 通过
