import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  CARD_WIDTH,
  CARD_HEIGHT,
  scenes,
  createContent,
  normalizeContent,
  scanRisks,
  fullCopy,
  moveItem,
  nextTrainingEvent,
  crc32,
  zipFiles,
  snapshotData,
  restoreVersion
} = require("../app.js");

test("模板生成完整内容包和可归因训练入口", () => {
  const content = createContent(scenes[1], "https://example.test/workbench");
  const entry = new URL(content.trainingEntry);

  assert.equal(content.titles.length, 3);
  assert.equal(content.cards.length, 7);
  assert.equal(entry.searchParams.get("scene_id"), scenes[1].sceneId);
  assert.equal(entry.searchParams.get("source"), "xhs_content_workbench");
  assert.equal(entry.searchParams.get("content_id"), content.contentId);
  assert.equal(entry.searchParams.get("duration"), "20");
});

test("旧草稿可迁移到版本和评论引导字段", () => {
  const migrated = normalizeContent({ contentId: "legacy", sceneId: scenes[0].sceneId, titles: scenes[0].titles, cards: [{ title: "旧卡片", body: "正文" }] });
  assert.equal(migrated.contentId, "legacy");
  assert.equal(migrated.versions.length, 0);
  assert.ok(migrated.commentGuide.length > 0);
  assert.deepEqual(migrated.metrics, { visits: 0, offerClicks: 0, starts: 0, completes: 0 });
});

test("风险扫描覆盖减脂、医疗和绝对化代偿", () => {
  const ids = scanRisks("七天瘦大腿，保证完全没有代偿，还能治愈腰痛").map(item => item.id);
  assert.ok(ids.includes("rapid-loss"));
  assert.ok(ids.includes("spot-loss"));
  assert.ok(ids.includes("medical"));
  assert.ok(ids.includes("absolute-compensation"));
  assert.equal(scanRisks("根据当天状态调整重量").length, 0);
});

test("完整发布文案包含标题、话题、评论引导和入口", () => {
  const content = createContent(scenes[2], "https://example.test/");
  const copy = fullCopy(content);
  assert.match(copy, new RegExp(content.selectedTitle));
  assert.match(copy, /#她开练/);
  assert.match(copy, /评论区引导/);
  assert.match(copy, /scene_id=/);
});

test("卡片移动返回新顺序且不改原数组", () => {
  const source = ["a", "b", "c"];
  assert.deepEqual(moveItem(source, 2, 0), ["c", "a", "b"]);
  assert.deepEqual(source, ["a", "b", "c"]);
  assert.equal(moveItem(source, -1, 0), source);
});

test("训练事件去重并要求先开始再完成", () => {
  const initial = { offer: false, start: false, complete: false };
  assert.equal(nextTrainingEvent(initial, "complete").allowed, false);
  const started = nextTrainingEvent(initial, "start");
  assert.equal(started.allowed, true);
  assert.equal(nextTrainingEvent(started.events, "start").allowed, false);
  assert.equal(nextTrainingEvent(started.events, "complete").allowed, true);
});

test("版本恢复只恢复可编辑内容", () => {
  const content = createContent(scenes[0], "https://example.test/");
  const originalId = content.contentId;
  const data = snapshotData(content);
  content.versions = [{ id: "v1", label: "版本 1", createdAt: new Date().toISOString(), data }];
  content.selectedTitle = "后来修改";

  assert.equal(restoreVersion(content, "v1"), true);
  assert.equal(content.selectedTitle, data.selectedTitle);
  assert.equal(content.contentId, originalId);
  assert.equal(restoreVersion(content, "missing"), false);
});

test("导出画布尺寸和 ZIP 文件结构正确", async () => {
  assert.equal(CARD_WIDTH, 1080);
  assert.equal(CARD_HEIGHT, 1440);
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);

  const zip = zipFiles([{ name: "01.png", data: new Uint8Array([1, 2, 3, 4]) }]);
  const bytes = new Uint8Array(await zip.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
  assert.deepEqual([...bytes.slice(-22, -18)], [0x50, 0x4b, 0x05, 0x06]);
});
