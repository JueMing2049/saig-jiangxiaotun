import { expect, open, test } from "nsh/test";

test("首屏以小豚为主体，左侧能力入口可见", async () => {
  const app = await open("./App.tsx");
  const texts = app.texts();
  expect(texts).toContain("江小豚");
  expect(texts).toContain("介绍武汉");
  expect(texts).toContain("旅游规划");
});

test("点「介绍武汉」，小豚用卡片回复", async () => {
  const app = await open("./App.tsx");
  await app.press("介绍武汉 >> nth=0");
  await app.waitFor("166");
});

test("点「旅游规划」，回复一张行程卡而不是跳页", async () => {
  const app = await open("./App.tsx");
  await app.press("旅游规划 >> nth=0");
  await app.waitFor("Day 1");
});

test("点「SPU 个体单元」，回复SPU 个体单元卡", async () => {
  const app = await open("./App.tsx");
  await app.press("SPU 个体单元");
  await app.waitFor("○");
});

test("英文切换覆盖左侧能力与卡片", async () => {
  const app = await open("./App.tsx");
  await app.keyboard.press("mod+l");
  await app.waitFor("Trip planner");
});

test("旅游规划：Top10、Day页签与换一换都可用", async () => {
  const app = await open("./App.tsx");
  await app.press("旅游规划 >> nth=0");
  await app.waitFor("你的 3 天武汉行程");
  expect(app.texts()).toContain("Top 10 经典线路 · 点选即换");
  await app.press("Day 2");
  await app.press("换一换");
  expect(app.texts()).toContain("浪漫赏花");
});

test("社区卡：空间/机制/加入三个场景切换", async () => {
  const app = await open("./App.tsx");
  await app.press("智民里 SPU 社区 >> nth=0");
  await app.waitFor("空间与服务");
  await app.press("运行机制");
  expect(app.texts()).toContain("AI 工坊组织人与智能体完成交付");
  await app.press("怎么加入");
  expect(app.texts()).toContain("考核后接单；具体流程以官网为准");
});

test("SAIG 卡：按身份切换内容", async () => {
  const app = await open("./App.tsx");
  await app.press("SAIG 比赛 >> nth=0");
  await app.waitFor("我是选手");
  await app.press("我是观众");
  expect(app.texts()).toContain("六大主题区，按容量分时预约");
});

test("旅游规划：天数筛选真实生效", async () => {
  const app = await open("./App.tsx");
  await app.press("旅游规划 >> nth=0");
  await app.waitFor("你的 3 天武汉行程");
  await app.press("4天");
  expect(app.texts()).toContain("你的 4 天武汉行程");
});

test("超体 SPU：四层页签可切换", async () => {
  const app = await open("./App.tsx");
  await app.press("SPU 个体单元");
  await app.waitFor("四层进化坐标");
  await app.press("OPX");
  expect(app.texts()).toContain("你离开两周业务照转吗？");
});

test("数命科技：BIWEN 演示可运行", async () => {
  const app = await open("./App.tsx");
  await app.press("产品总览");
  await app.waitFor("BIWEN 演示");
  await app.press("BIWEN 演示");
  expect(app.texts()).toContain("③ 三段验收：技术交付 / 流程变化 / 业务指标");
});

test("BDS 是什么不再被导向 SPU 卡", async () => {
  const app = await open("./App.tsx");
  await app.press("SPU 个体单元");
  await app.waitFor("四层进化坐标");
  await app.press("BDS 是什么");
  expect(app.texts()).toContain("BDS · 基础认知");
  expect(app.texts()).not.toContain("SPU · 个体单元");
});

test("BIWEN 是什么不再被导向 SPU 卡", async () => {
  const app = await open("./App.tsx");
  await app.type("composer", "BIWEN 是什么");
  await app.submit("composer");
  await app.waitFor("数命科技 · 组织交付");
  expect(app.texts()).toContain("数命科技 · 组织交付");
  expect(app.texts()).not.toContain("SPU · 个体单元");
});
