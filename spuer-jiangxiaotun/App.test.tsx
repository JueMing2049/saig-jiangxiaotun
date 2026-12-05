import { expect, open, test } from "nsh/test";

test("首屏四项入口与 Top10 线路可见", async () => {
  const app = await open("./App.tsx");
  const texts = app.texts();
  expect(texts).toContain("光聚武汉");
  expect(texts).toContain("超体 SPU");
  expect(texts).toContain("数命科技");
  expect(texts).toContain("Top 10 经典线路");
  expect(texts).toContain("江汉揽胜");
});

test("三域可切换，四层坐标可见", async () => {
  const app = await open("./App.tsx");
  await app.press("超体 SPU");
  const texts = app.texts();
  expect(texts).toContain("四层进化坐标");
  expect(texts).toContain("BDS");
  expect(texts).toContain("FDE");
});

test("更多介绍触发唤豚并带入上下文", async () => {
  const app = await open("./App.tsx");
  await app.press("更多介绍 / 路线");
  const texts = app.texts();
  expect(texts).toContain("江小豚 · 引航中");
  expect(texts).toContain("上下文：武汉");
});

test("进入 SPU 泊位可见四问定层", async () => {
  const app = await open("./App.tsx");
  await app.press("超体 SPU");
  await app.press("SPU");
  expect(app.texts()).toContain("四问定层");
});

test("英文切换覆盖线路名", async () => {
  const app = await open("./App.tsx");
  await app.keyboard.press("mod+l");
  expect(app.texts()).toContain("River & Crane Panorama");
});

test("快捷键唤起引航员", async () => {
  const app = await open("./App.tsx");
  await app.keyboard.press("mod+k");
  expect(app.texts()).toContain("江小豚 · 引航中");
});
