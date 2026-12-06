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

## 与参考稿对齐的骨架（2026-12-05 二次重排）

- 顶栏：悬浮分段豆荚＋SVG 线性图标（黄鹤楼／芯片／试管），选中态用主色填充；右侧语言、资料室、清除、主题胶囊。
- 欢迎卡：大标题＋单只毛绒江小豚＋五个 SVG 功能块（介绍武汉／SPU 社区／旅游规划／SPU 与 SAIG／数命科技），功能块点击直达对应泊位。
- 底部：独立全局快捷问题 chips（7 个），点按直接唤豚并把问题代入对话；内容区加 `pb-28` 避免遮挡。
- 引航员：右下角 128px 单只海豚，泊靠态带「点我聊聊吧」气泡；三态切换、拖拽吸附与快捷键保持不变。
- 行程页：筛选条＋Day 页签＋时间轴（序号圆点、名称、时长、费用）＋住宿/餐饮标签＋换一换＋更多介绍。
- 图标：全部为项目内 SVG 资源（`assets/icons/`），不使用 emoji 或文字符号充当图标。

## 从 NSH Gallery 引入的交互（2026-12-05 三次迭代）

- `nsh/base` 的 `Carousel` / `CarouselContent` / `CarouselItem` / `CarouselPagination`：Top10 线路改为跟手滑动＋吸附的单卡轮播，分页圆点反映当前路线；点击卡片直接唤豚并带入路线 ID。
- `Animated.loop` + `Animated.sequence` + `Easing.inOut`：江小豚原生呼吸浮动（±8pt / 1400ms），`reduceMotion()` 时禁用；`cleanup` 随组件释放。
- `createMotion` + `fadeInUp`：唤豚面板 240ms 入场。
- 对话：思考态用 `animate-pulse` 文案；答复后按意图给 3 个追问 chip，形成多轮路径；答案为本地证据驱动（默认不接 LLM，依用户裁决）。
- 注意：NSX 中 `Carousel` 等容器组件会吞掉同一父级后续兄弟节点，轮播卡必须作为父级的最后一个子节点，或把后续卡片放到轮播之前。

## 三次迭代：Gallery 高阶交互落地与底图对齐

- 底图重绘：`assets/stage-day.png`（1536×954），黄鹤楼在左、长江大桥横贯、游船在左下、天际线在右，裁掉生成水印；中部留白供玻璃卡覆盖。
- 滚动联动：`Scroll.scrollValue` 绑定 `createAnimatedValue`，欢迎卡按滚动进度做 `opacity 1→0.2` 与 `translateY 0→-16` 的原生插值；浏览器实测滚动后 opacity 从 1 变 0.2。
- 布局动画：`LayoutAnimation.configureNext` 用在泊位/域切换与 Day 页签切换，220/200ms easeInEaseOut。
- 已用 Gallery 能力：Carousel、Animated.loop/sequence、createMotion、scrollValue 插值、LayoutAnimation；未用：Shaders、CollapsingHeader 的 sticky 折叠、BlockEditor 等。

## 范式重构：从网页范式到接待台范式（2026-12-05 夜）

**问题**：此前信息卡片摊在页面上，江小豚只是右下角客服——是「带客服的网站」，不是「以小豚为主体的接待台」。

**重构**：
- 布局改为左侧主体栏＋右侧对话流。左侧放能力入口，**江小豚沉到底部**（160px 呼吸浮动），输入区左侧再放一只 40–48px 小豚，形成「它在下面陪你说话」的关系。
- 所有内容（武汉概览、Top10、行程、SAIG、四层坐标、数命产品、社区、资料室）不再作为页面区块，而是 `Msg.kind` 驱动的**小豚回复卡**，出现在对话流里；用户点击能力 → 小豚「想一下」→ 说出卡片。
- 空状态只有问候＋三个快捷问题；没有铺满的页面内容。
- 消息行：用户右侧主色气泡；小豚左侧头像＋气泡＋卡片；追问 chips 跟在回复后；输入区固定在底部。
- 响应式：≥1024px 显示左栏；窄屏改为顶部能力 chips 横向滚动＋对话流＋底部小豚与输入。
- 删除旧 `src/screens.tsx` 页面层，避免两套范式并存。

**动效**：小豚呼吸浮动、消息 `fadeInUp`、思考态 `animate-pulse`、卡片内 Carousel、布局动画保留。

## 三大板块侧边栏 · 设置/语音 · 模型 API（20:40）

- 侧边栏恢复为「光聚武汉 / 超体 SPU / 数命科技」三组，组内为子菜单（介绍武汉、旅游规划、智民里、SAIG；四层坐标、BDS、OPX、FDE；产品总览、BIWEN、Mark 印、社区机制）。组标题带图标与分隔线，子项缩进；导航可滚动，江小豚固定在底部。
- 右上角新增「语音」「设置」；窄屏放在顶部能力栏右侧。
- 设置面板：BYOK 开关、Base URL、Model、API Key（masked）、测试连接（GET /v1/models，不消耗生成额度）、语音朗读开关（系统 TTS 待接入）。
- 模型链路：`src/model.ts` 的 `modelReply()` 只在 BYOK 启用且 Key 存在时调用 `/chat/completions`，system prompt 强制只用检索片段；失败或未启用时回落到本地规则答案。设置与 Key 只存本机 Storage。
- 能力声明：`nsh.json` 的 `capabilities.network.hosts` 加入 `api.deepseek.com`、`127.0.0.1`、`localhost`。

## 田字侧边栏 · 双列对话 · A2UI（20:52）

- 侧边栏：三大板块各 4 个子项，**2×2 田字布局**；超体 SPU 组补入 SPU 个体单元（BDS/OPX/FDE 同组）。组头带图标、计数，子项带图标、选中态与按压缩放。
- 宽屏：对话按「一问一答」成对分两列；不满一对时右列显示**本轮上下文卡**（当前板块、最近一问、快捷问题、资料条数），避免大片空白。
- A2UI：新增 `src/a2ui.tsx`，定义 `A2UISpec`（title/subtitle + text/stats/list/chips/source blocks）与统一 `A2UISurface` 渲染；`src/model.ts` 的模型回复会解析 JSON spec，成功则渲染 UI，否则回落纯文本。
- 模型输出协议写进 system prompt（只输出 JSON、最多 4 个 block、事实必须来自片段）。本地 mock 上游返回 A2UI JSON 时，界面已实测渲染出标题、统计块、文本、chips 与来源。

## 真实模型接入与默认端点（12-06）

- 默认端点：`https://api.deepseek.com/v1` + `deepseek-chat`；支持在设置中替换为任意 OpenAI 兼容端点；`capabilities.network.hosts` 同时保留 `api.deepseek.com` 与可选端点。
- 该模型返回 `reasoning` 字段；`max_tokens` 从 320 提到 **1200**，否则额度被推理吃掉、`content` 为空。
- 实测：`/models` 200；设置里「测试连接」返回成功；提问「武汉为什么叫江城」得到 A2UI JSON（标题「江城由来」、正文、来源），界面渲染为统一 UI 卡。
- Key 只在设置面板填入、存本机 Storage，不进仓库；默认值为空。

## 视觉修正：图标重绘 · 左对话右展示屏 · 左下角还原（21:05）

- 子菜单图标改用图像模型生成的一套 12 个统一风格图标（4×3 拼图切格、去白底、PNG 透明），尺寸 24–28px；组头图标 24px。
- 双列改为「左对话 / 右展示屏」：左侧保留完整时间线（用户气泡 + 小豚文字回复），右侧固定展示最新一条带卡片的回复（A2UI 或本地卡）+ 本轮上下文，解决此前成对分列打断阅读顺序的问题；窄屏仍为单列、卡片内联。
- 左下角还原：小豚 112px、名字、身份行「武汉数命 SPU 城市 AI 接待员」、在线状态、资料室/日光/中EN/清除四个按钮；设置面板里的重复「通用」区已移除。

## 回退：恢复单列对话流（21:12）

- 按用户要求撤掉「左对话 / 右展示屏」双列，恢复单列时间线：用户气泡、小豚文字、卡片与证据都内联在同一条流里。
- 保留本轮其他成果：生成图标、田字侧边栏、左下角小豚与工具按钮、A2UI 渲染、真实模型接入。
- 删除 toTurns/toPairs/TurnView/StagePanel/ContextCard 等双列专用代码，避免死代码。

## 多智能体升级：回复渲染与知识覆盖（12-06）

- 并行智能体 A（渲染）：`src/a2ui.tsx` / `src/ui.tsx` 新增 link/timeline/route/compare/quote block，统一 `A2UISurface` 加 fadeInUp 与 hover/press/focus 反馈；link 用 `nsh/base` 的 `Link`（openWith="system"）+ safeHref(https/mailto)，不调用 window.open。
- 并行智能体 B（知识）：`src/data.ts` 新增 16 条事实（报名、观众、票务、交通、天气、住宿、美食、社区加入、台湾青年、联系方式等），`src/model.ts` 导出 `OFFICIAL_LINKS` 并在 system prompt/snippets 注入官网候选链接。
- 集成修复：`nsh.json` 的 capabilities 增加 `openUrl: { schemes: ["https","mailto"] }`；本地兜底 `answer()` 的赛事分支与关键词命中分支也生成 A2UI spec，含可点击官网链接。
- 实测：报名方式 → 1 个 `<a href>`；我是观众 → 3 个链接且不再返回「资料里没有写」；黄鹤楼怎么去 → 4 个链接；整页 no-data 计数 0。

## 旅游规划 / SPU 社区 / SAIG 三块体验修复（12-06 晚）

- 旅游规划：`ItineraryCard` 全部改为响应式读取（`chosen()` / `stopsForDay()`），Top10 作为可点选 chips 内嵌；天数与季节筛选真实生效；Day 页签按 `ceil(站点数/天数)` 分段显示不同点位；「换一换 / 换一条线路」直接换路线并回到 Day1；「问这条路线」改为 `send(详细介绍…)`，store 的路线分支按路线名／seed 返回对应详情与 tips。
- SPU 社区：卡片改为 8000㎡ / 6 栋 / 3.7km 统计块 + 「空间与服务 / 运行机制 / 怎么加入」三页签（响应式 `rows()`）；store 回答按「怎么走 / 怎么加入 / 概览」分流，不再对所有问题回同一段。
- SAIG：卡片改为统计块 + 四种身份（选手/观众/出单/摆摊）页签；store 回答按身份分流，观众答分时预约与碰卡、出单答三类订单与验收、摆摊答摊位与兑换券。
- 所有场景回答输出 A2UI spec（stats / timeline / link / source），不再是文字堆；官网链接可点击。
- 测试 8/8 通过（新增社区场景切换、SAIG 身份切换、Top10/Day/换一换）。

## 全模块交互修复（12-06 晚二）

- 修复旅游规划天数/季节筛选的快照 BUG：`const f = filters()` 改为 `const f = () => filters()`，标题、判据、Day 数、选中态全部响应式；4 天筛选现在显示 Day1–Day4。
- 超体 SPU 卡重做：四层页签（BDS/SPU/OPX/FDE），每层有可交互判据（BDS 任务分拣、SPU 五能力勾选、OPX 五级判定问句、FDE 四条件勾选），结果区显示当前位置与下一步。
- 数命科技卡重做：四项运营数据（300+/230万/3111/11）+ 四产品卡 + BIWEN 可运行演示器 + 官网入口。
- store 的 SPU/OPX/FDE/Mark/BIWEN 回答全部升级为 A2UI spec（stats/list/timeline/quote/link/source），不再纯文本堆砌。
- 回归测试 11/11 通过（新增天数筛选、四层页签、BIWEN 演示）。
