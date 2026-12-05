# 目标

把《【方案】SPUer·江小豚-前期讨论稿-v0.1.html》（内部版本 v0.2）定稿为**可直接施工的开发文档**，并产出**影响地图**与**故事地图**；用户审阅确认后才进入实现。

实现目标：交付一个满足 SAIG 线上赛四项硬指标（介绍武汉、介绍数命 SPU 社区、武汉旅游规划、介绍 SPU 与 SAIG 比赛）、同时具备服务 SPUer 生态级／平台级潜力的「武汉数命 SPU 城市 AI 接待员」。技术选型为 NSH（TSX 模式），Web 为唯一发布面，工程目录统一为 `spuer-jiangxiaotun`。

原始请求（保留）：在 D:/SAIG-江小豚 工作区，以讨论稿为基础出开发文档（含影响地图和故事地图），审阅通过后再开发。

# 范围

## 用户指定需求来源与覆盖边界

边界：讨论稿全文 12 节 + 用户在对话中已明确的两项裁决（工程目录名 `spuer-jiangxiaotun`；BDS＝基础认知层，取自 `DSH-Spuer/light-wuhan/src/common/screen-data.js` 的 `SPU_LAYERS`）。设计稿参考、对标案例与赛事素材用于约束体验与事实，不逐条复述为需求；其必要约束已纳入下表的 S8–S11。

| 来源条目与位置 | 读取状态 | 需要保留的内容 | Spec 位置 | 验收 ID | 覆盖状态 | 理由或替代关系 |
| --- | --- | --- | --- | --- | --- | --- |
| S1：讨论稿 §01 需求解构·赛题四项覆盖表 | complete | 四功能各双入口；评委 3 分钟路径与用户纵深路径分离 | R1 | A1 | covered | 当前有效需求 |
| S2：讨论稿 §01 对标能力清单 12 项 | complete | 本地知识库、无据不答、快捷 chips、多轮、BYOK、朗读、来源公示、设置面板等一项不降级 | R1,R5,R9 | A1,A7,A9,A13 | covered | 当前有效需求 |
| S3：讨论稿 §01 生态级潜力·四包＋可信层 | complete | City/Persona/Event/Coordinate Pack；Evidence Layer 为公共底座 | R12 | A14 | covered | 作为架构约束，不做成独立产品 |
| S4：讨论稿 §02 D1 三层深度 | complete | 首屏即赛场／三域十二泊位／认知坐标卡逐层下潜，任一层入口≤1 次点击 | R1,R3 | A1,A3 | covered | 当前有效需求 |
| S5：讨论稿 §02 D2 三视角 | complete | Where/Who/What；顶栏只暴露三域，泊位在域内 | R3 | A3 | covered | 当前有效需求 |
| S6：讨论稿 §02 D3 引航员三态 | complete | 右下角泊靠/探头/全展；滚动避让；键盘唤起 | R4 | A4 | covered | 当前有效需求 |
| S7：讨论稿 §02 D4 智民里/社区机制/光谷三格分工 | complete | A3 讲空间、C4 讲机制、A2 讲产业与托管；禁止同义段落 | R8 | A8 | covered | 当前有效需求 |
| S8：讨论稿 §02 D5 证据优先三层 | complete | 结构化知识→规则生成→可选 BYOK；无据给替代入口；证据角标 | R5 | A7 | covered | 当前有效需求 |
| S9：讨论稿 §02 D6 技术选型 | complete | NSH TSX；Web 唯一发布；不引 Rust；D0 先跑通打包部署 | R10,R11 | A11,A12 | covered | 当前有效需求 |
| S10：讨论稿 §02 D7 双主题 | complete | 日光江城默认／夜江灯影可切；token 化只换色 | R6 | A5 | covered | 当前有效需求 |
| S11：讨论稿 §02 D8 舷窗卡 | complete | 外链必须有本地摘要＋状态＋新窗口＋返回保持 | R8 | A8 | covered | 当前有效需求 |
| S12：讨论稿 §03 三域十二泊位与 URL 直达 | complete | 三域导航规则、一屏一任务、每格独立 URL | R3 | A3 | covered | 当前有效需求 |
| S13：讨论稿 §04 六个原创交互与 token 表 | complete | 唤豚交接（点更多介绍/路线自动带入上下文）、水位线、证据角标、换一换、坐标卡、长辈模式开关 | R3,R4,R5,R7,R8 | A3,A4,A7,A8 | covered | 长辈模式本版只做 token 与开关位 |
| S14：讨论稿 §05 十二格规格 | complete | 每格任务/必含内容/交互/数据源/验收判据；Top10 线路 (手册 01–10)；BIWEN 拆解演示器离线可用 | R2,R8 | A2,A8 | covered | 当前有效需求 |
| S15：讨论稿 §06 四层进化坐标（v0.2） | complete | BDS/SPU/OPX/FDE 四层递进；每层判断标准；层内刻度；四问定层；卡输出位置/缺口/动作/证据；三伦理边界 | R7 | A6 | covered | BDS 已按数据源更正，旧「需求发现」读法作废 |
| S16：讨论稿 §07 技术方案 | complete | 目录分层、ui 层纪律、单所有者状态、List 虚拟化、UrlScheme、体积预算、部署配置 | R10,R11 | A11,A12 | covered | 当前有效需求 |
| S17：讨论稿 §08 知识层与可信契约 | complete | knowledge 条目 schema；四条回答铁律；无据不答 | R5 | A7 | covered | 当前有效需求 |
| S18：讨论稿 §09–§10 12 天排期与风险 | complete | D0–D12、G1–G5 关卡、现场离线兜底；R1–R10 风险对冲 | R11 | A11 | covered | 排期作为交付约束，不写进应用 |
| S19：讨论稿 §11 决策问 (v0.2 六问) | complete | 主题/LLM/双语/外链/小程序/IP 定位；本版给出默认，待审阅裁决 | R6,R9,R12 | A5,A9,A14 | needs-clarification | 用户已声明「审阅通过后开发」，审阅即裁决点 |
| S20：讨论稿 §12 事实与来源锚点 | complete | 官方资料优先；三处口径缺口（BDS 已解决、赛程 48h/16h、报名截止） | R5 | A7 | covered | 口径冲突在 UI 双写并标抓取日 |
| S21：用户裁决·工程目录 | complete | 工程目录统一 `spuer-jiangxiaotun` | R10 | A11 | covered | 对话中明确 |
| S22：用户裁决·BDS 定义 | complete | BDS＝基础认知层（depth 0），判据「知道自己能用 AI 做什么」 | R7 | A6 | covered | 数据源 screen-data.js SPU_LAYERS |
| S23：设计稿 01–05 与对标案例截图 | complete | 功能体验大体一致；UI 与交互须创新（江小豚右下角） | R3,R4 | A3,A4 | covered | 视觉为参考，非像素还原 |
| S24：README.md 与 .gitignore | complete | 53MB 赛事资料与对标截图不入库；仓库约定 | R12 | A15 | covered | 当前有效需求 |

## 目录结构

### 新建

- `DEVELOPMENT.md` — 开发文档（影响地图、故事地图、范围、验收映射），本 change 的用户审阅入口。
- `spuer-jiangxiaotun/` — NSH TSX 工程根目录。
  - `App.tsx` — mount 与根布局。
  - `src/theme/` — 语义 token（双主题），禁止表现层裸色值。
  - `src/ui/` — 应用自有样式层，每个控件包 `nsh/base` 对应件。
  - `src/store/` — session / dock / chat / card（单所有者）。
  - `src/data/` — knowledge / routes / policy / levels JSON 与纯函数规则生成器（框架无关）。
  - `src/features/wuhan|spu|tech|shell/` — 十二格与全站外壳。
  - `nsh.json` — 应用元数据与 web 配置。
- `docs/comet/changes/jiangxiaotun-agent/specs/jiangxiaotun-receptionist/spec.md` — 完整目标规格。

### 修改

- `README.md` — 同步工程目录、四层定义与构建说明。
- `.gitignore` — 维持素材排除规则，追加构建产物忽略。

### 明确不建

- 微信小程序与原生商店包（本次范围外）。
- 服务端 LLM 代理与真实 BIWEN 引擎对接（仅 BYOK 与本地规则演示器）。
- Rust crate（除非离线检索成为实测瓶颈）。
- 对 `D:/DSH-Spuer` 旧工程的任何修改（只做只读数据复用）。

# 关键决定（本版采用，审阅时可推翻）

- **K1** 三域十二泊位＝Where 光聚武汉／Who 超体SPU／What 数命科技；顶栏只有三域。
- **K2** 江小豚＝右下角三态引航员；「更多介绍／路线」按钮是唤豚动作，自动带入上下文。
- **K3** BDS＝基础认知层；超体SPU 四层是递进路径，不是四张并列卡片。
- **K4** 可信三层：本地结构化知识 → 规则生成器 → 可选 BYOK；无据不编，给替代入口。
- **K5** 双主题：日光江城为对外默认，夜江灯影可切；同一套语义 token。
- **K6** NSH TSX 模式、Web 唯一发布面；D0 先跑通 `nsh package --target web` 与公网 URL。
- **K7** 外链统一走舷窗卡（本地摘要＋状态＋新窗口＋返回保持）。
- **K8** 默认不接服务端 LLM（BYOK 可选）；默认双语只覆盖首屏＋四功能；默认不产小程序；江小豚定位为城市接待员视角的分身，与豚豚分工。
- **K9** 仓库名建议 `saig-jiangxiaotun`（`spuer-jiangxiaotun` 已被 2026-11-19 的既有项目占用）；工程目录名不受影响。
- **K10** 复用 `D:/DSH-Spuer/light-wuhan/src/common/screen-data.js` 的 `SPU_LAYERS` / `SHUMING` / `RECEPTIONIST_BY_SCREEN` 作为 `src/data/` 初稿，只读取不修改原工程。

# Open questions

以下为审阅时必须逐项裁决的默认项（已给出推荐，未裁决前不进入 Build）：

- Q1：仓库名 `saig-jiangxiaotun` 还是 `spuer-jiangxiaotun-app`？（推荐前者；后者仅作备选）
- Q2：默认主题日光江城还是夜江灯影？（推荐日光江城对外默认，夜江可切）
- Q3：LLM 默认关闭＋BYOK 可选，还是服务端代理？（推荐前者；后者需处理额度与幻觉）
- Q4：双语范围首屏＋四功能还是全站？（推荐前者，保住 D8–D10 打磨时间）
- Q5：外链走舷窗卡还是新窗口直跳？（推荐舷窗卡）
- Q6：小程序本次排除还是并行？（推荐排除，NSH 不产小程序）
- Q7：江小豚与豚豚关系——分身还是完全独立？（推荐分身，借势不越位）
- Q8：是否复用 DSH-Spuer 的 screen-data 作为数据初稿？（推荐复用，可省约一天）

# 验收示例

A1 四项赛题功能均可从首屏一次点击到达，并完成一次完整问答。
A2 Top10 线路数据完整，行程生成器可按天数／季节／预算／兴趣生成且保留必去锚点。
A3 三域十二泊位导航成立，「更多介绍／路线」触发唤豚并自动带入上下文，每格有独立 URL。
A4 引航员三态与避让成立，移动端不遮挡输入区，⌘/Ctrl+K 可唤起。
A5 双主题 token 化，切换只换语义色，正文对比度 ≥ 4.5:1。
A6 四层坐标按 BDS→SPU→OPX→FDE 递进，四问定层，输出含位置／缺口／动作／证据，三伦理边界到位。
A7 每条事实带来源与日期；无据不答并给替代入口；证据角标可展开来源卡。
A8 数命科技四格不与 A3 重复；BIWEN 演示器离线可用；外链为舷窗卡且返回保持状态。
A9 首屏＋四功能中英切换无溢出、无截断。
A10 NSH 工程目录与分层符合约定，features 不直接依赖 nsh/base，表现层无裸色值。
A11 `nsh check`／`nsh build`／`nsh test` 全绿，`nsh package --target web` 产物部署到公网 URL，静态托管配置正确。
A12 首屏 ≤1.5MB gzip、中端安卓 ≤3s 可交互；键盘全通、焦点可见、reduced motion 生效。
A13 坐标卡与对话仅存本机，BYOK Key 不上传，可一键清除。
A14 开发文档含影响地图与故事地图，且与本 brief／spec／验收项一一对应。
A15 赛事 PDF、对标截图与 .workbuddy 不入版本库。
