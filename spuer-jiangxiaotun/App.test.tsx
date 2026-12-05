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
  await app.press("介绍武汉");
  await app.waitFor("166");
});

test("点「旅游规划」，回复一张行程卡而不是跳页", async () => {
  const app = await open("./App.tsx");
  await app.press("旅游规划");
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
