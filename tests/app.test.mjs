import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  CARD_WIDTH,
  CARD_HEIGHT,
  BACKUP_APP,
  BACKUP_VERSION,
  scenes,
  plannerOptions,
  exercisePlans,
  trainingDayFormulas,
  trainingVisuals,
  importedPosts,
  trainingVisualsForScene,
  matchesMovement,
  movementPublishCopy,
  createContent,
  createContentFromVisual,
  createContentFromImportedPost,
  importedPostCopy,
  importedPostShareText,
  matchesImportedPost,
  normalizeDeletedImportedPostIds,
  normalizeImportedPostSceneAssignments,
  importedPostWithConfirmedScene,
  activeImportedPosts,
  normalizeContent,
  safeTrainingEntry,
  safeOwnedSourceUrl,
  localDateKey,
  dailySceneFor,
  missionStage,
  recentMissionDays,
  safeOfferConfig,
  recommendScene,
  createTrainingPlan,
  scanRisks,
  fullCopy,
  publishChecklist,
  historyStatusGroup,
  matchesHistoryRecord,
  scenePerformance,
  createBackupBundle,
  parseBackupText,
  mergeContentRecords,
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

test("发布检查覆盖素材、风险和归因入口", () => {
  const content = createContent(scenes[3], "https://example.test/");
  assert.equal(publishChecklist(content).every(item => item.complete), true);

  content.selectedTitle = "七天瘦大腿";
  content.cards = content.cards.slice(0, 5);
  const pending = publishChecklist(content).filter(item => !item.complete).map(item => item.id);
  assert.ok(pending.includes("risk"));
  assert.ok(pending.includes("cards"));
});

test("训练入口只接受无账号信息的 HTTP 或 HTTPS URL", () => {
  const unsafe = safeTrainingEntry("javascript:alert(1)", scenes[0], "content-safe", "https://example.test/");
  const credentialed = safeTrainingEntry("https://user:pass@example.test/path", scenes[0], "content-safe", "https://example.test/");

  assert.equal(new URL(unsafe).protocol, "https:");
  assert.equal(new URL(unsafe).searchParams.get("content_id"), "content-safe");
  assert.equal(new URL(credentialed).username, "");
});

test("历史搜索可组合关键词、场景和状态", () => {
  const periodScene = scenes.find(item => item.sceneId === "period-normal-day");
  const content = createContent(periodScene, "https://example.test/");
  content.status = "素材已导出";

  assert.equal(historyStatusGroup(content.status), "exported");
  assert.equal(matchesHistoryRecord(content, "经期", periodScene.sceneId, "exported"), true);
  assert.equal(matchesHistoryRecord(content, "经期", scenes[0].sceneId, "exported"), false);
  assert.equal(matchesHistoryRecord(content, "不存在", "all", "all"), false);
});

test("场景排行按开始训练、访问和内容数汇总", () => {
  const first = createContent(scenes[0], "https://example.test/");
  const second = createContent(scenes[1], "https://example.test/");
  first.metrics = { visits: 3, offerClicks: 2, starts: 1, completes: 1 };
  second.metrics = { visits: 4, offerClicks: 3, starts: 2, completes: 1 };

  const ranking = scenePerformance([first, second]);
  assert.equal(ranking[0].sceneId, scenes[1].sceneId);
  assert.equal(ranking[0].startRate, 50);
  assert.equal(ranking[0].completeRate, 50);
});

test("版本化备份可解析并按更新时间安全合并", () => {
  const older = createContent(scenes[2], "https://example.test/");
  older.contentId = "same-content";
  older.updatedAt = "2026-08-25T00:00:00.000Z";
  const newer = normalizeContent({ ...older, selectedTitle: "更新后的标题", updatedAt: "2026-08-26T00:00:00.000Z", trainingEntry: "javascript:alert(1)" });
  const bundle = createBackupBundle([newer], "2026-08-26T01:00:00.000Z");

  assert.equal(bundle.app, BACKUP_APP);
  assert.equal(bundle.version, BACKUP_VERSION);
  const parsed = parseBackupText(JSON.stringify(bundle));
  const merged = mergeContentRecords([older], parsed);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].selectedTitle, "更新后的标题");
  assert.match(merged[0].trainingEntry, /^https:\/\//);
  assert.throws(() => parseBackupText("{broken"), /有效的 JSON/);
  assert.throws(() => parseBackupText(JSON.stringify({ app: "other", version: 1, records: [] })), /不受支持/);
});

test("日更日期使用本地日历且每日选题稳定", () => {
  const date = new Date(2026, 7, 26, 23, 30, 0);
  assert.equal(localDateKey(date), "2026-08-26");
  assert.equal(dailySceneFor("2026-08-26").sceneId, dailySceneFor("2026-08-26").sceneId);
  assert.equal(recentMissionDays(date, 7).length, 7);
  assert.equal(recentMissionDays(date, 7).at(-1), "2026-08-26");
});

test("日更任务状态区分生成、素材准备和人工发布", () => {
  const content = createContent(scenes[0], "https://example.test/");
  assert.equal(missionStage(null), 0);
  assert.equal(missionStage(content), 1);
  content.status = "素材已导出";
  assert.equal(missionStage(content), 2);
  content.status = "已人工发布（本机标记）";
  assert.equal(missionStage(content), 3);
});

test("姐妹训练问答能匹配场景并生成动作与安全入口", () => {
  const answers = { goal: "glutes", duration: "20-30", place: "gym", equipment: "dumbbell", condition: "normal" };
  assert.equal(recommendScene(answers).sceneId, "glutes-20-min-low-quads");
  const plan = createTrainingPlan(answers, "plan-1", "https://example.test/");
  const entry = new URL(plan.trainingEntry);
  assert.equal(plan.exercises.length, 4);
  assert.ok(plan.exercises.every(exercise => /臀/.test(exercise.focus)));
  assert.equal(entry.searchParams.get("source"), "public_planner");
  assert.equal(entry.searchParams.get("content_id"), "plan-1");
  assert.equal(entry.searchParams.get("duration"), "20-30");
  assert.equal(plan.durationLabel, "20–30 分钟");
  assert.equal(entry.searchParams.has("condition"), false);
});

test("训练时间使用三档实用区间，不再按零散分钟拆分", () => {
  assert.deepEqual(plannerOptions.duration.map(([, label]) => label), ["20–30 分钟", "30–40 分钟", "50–60 分钟"]);
  const counts = plannerOptions.duration.map(([duration]) => createTrainingPlan({ goal: "glutes", duration, place: "gym", equipment: "machines", condition: "normal" }, `plan-${duration}`, "https://example.test/").exercises.length);
  assert.deepEqual(counts, [4, 5, 6]);
});

test("强化动作库包含 54 个唯一动作，并只绑定逐张核对的新图片", () => {
  assert.equal(trainingVisuals.length, 54);
  assert.equal(new Set(trainingVisuals.map(item => item.name)).size, trainingVisuals.length);
  trainingVisuals.forEach(item => {
    assert.match(item.image, /^\.\/assets\/training\/verified\/.+\.png$/);
    assert.doesNotMatch(item.image, /\/atlases\//);
    assert.ok(Number.isInteger(item.index));
    assert.ok(item.index >= 0 && item.index < item.columns * item.rows);
    assert.ok(item.intro.length >= 20);
    assert.match(item.prescription, /组/);
    assert.ok(["肩部", "背部", "臀腿"].includes(item.group));
    assert.ok(item.pattern.length > 0);
    assert.ok(item.alternative.length > 0);
    assert.ok(item.answers.goal);
    assert.ok(item.sceneIds.length > 0);
  });
  for (const sceneId of ["shoulder-strength-day", "back-width-day", "glutes-legs-a-strength", "glutes-legs-b-strength"]) {
    assert.deepEqual(trainingVisualsForScene(sceneId).map(item => item.name), exercisePlans[sceneId].map(([name]) => name));
  }
  const bulgarian = trainingVisuals.find(item => item.name === "保加利亚分腿蹲");
  const singleLegRdl = trainingVisuals.find(item => item.name === "单腿罗马尼亚硬拉");
  assert.match(bulgarian.pattern, /单腿膝髋/);
  assert.match(bulgarian.cue, /向下蹲.*前膝明显弯曲/);
  assert.match(singleLegRdl.pattern, /单腿髋铰链/);
  assert.match(singleLegRdl.cue, /向后推.*小腿基本稳定/);
});

test("动作库支持关键词分类筛选并生成完整发布文案", () => {
  const hipThrust = trainingVisuals.find(item => item.name === "杠铃臀推");
  assert.equal(matchesMovement(hipThrust, "臀", "臀腿"), true);
  assert.equal(matchesMovement(hipThrust, "划船", "all"), false);
  assert.equal(matchesMovement(hipThrust, "", "背部"), false);
  assert.equal(matchesMovement(hipThrust, "", "all", "glutes-a"), true);
  assert.equal(matchesMovement(hipThrust, "", "all", "shoulder-day"), false);
  const copy = movementPublishCopy(hipThrust);
  assert.match(copy, /杠铃臀推动作要点/);
  assert.match(copy, /建议组次/);
  assert.match(copy, /替代/);
  assert.match(copy, /#动作讲解/);
});

test("四套强化训练日严格按用户给定的动作公式生成", () => {
  assert.equal(trainingDayFormulas.length, 4);
  assert.deepEqual(trainingDayFormulas.map(item => item.id), ["shoulder-day", "back-day", "glutes-a", "glutes-b"]);
  assert.match(trainingDayFormulas[0].formula, /中束主动作 1 个×4组.*推举 1 个×2组/);
  assert.match(trainingDayFormulas[1].formula, /纵向拉 1 个×4组.*水平拉 1 个×4组.*背阔辅助 1 个×2组/);
  assert.match(trainingDayFormulas[2].formula, /重臀推 1 个.*单腿膝髋动作 1 个.*腿弯举.*髋外展.*髋内收/);
  assert.match(trainingDayFormulas[3].formula, /中等臀推 1 个.*深蹲 1 个.*单腿髋铰链 1 个.*腿弯举.*髋外展.*髋内收/);
  const knownNames = new Set(trainingVisuals.map(item => item.name));
  trainingDayFormulas.forEach(formula => formula.slots.forEach(slot => {
    assert.ok(slot.options.includes(slot.defaultName));
    assert.ok(slot.options.every(name => knownNames.has(name)), `${formula.title} 的可选动作都必须有已核对素材`);
  }));
});

test("强化训练日使用健身房全器械时不会把哑铃动作错误替换掉", () => {
  const shoulder = createTrainingPlan({ goal: "shoulder-day", duration: "50-60", place: "gym", equipment: "machines", condition: "normal" }, "plan-shoulder", "https://example.test/");
  assert.deepEqual(shoulder.exercises.map(item => item.name), exercisePlans["shoulder-strength-day"].map(([name]) => name));
  const glutesA = createTrainingPlan({ goal: "glutes-a", duration: "50-60", place: "gym", equipment: "machines", condition: "normal" }, "plan-glutes-a", "https://example.test/");
  assert.deepEqual(glutesA.exercises.map(item => item.name), exercisePlans["glutes-legs-a-strength"].map(([name]) => name));
  assert.doesNotMatch(glutesA.exercises.map(item => item.name).join(" "), /划船|下拉|推肩/);
});

test("动作素材可以生成聚焦单个动作的完整内容包", () => {
  const visual = trainingVisuals[0];
  const content = createContentFromVisual(visual, "https://example.test/");
  assert.equal(content.cards.length, 7);
  assert.equal(content.titles.length, 3);
  assert.match(content.selectedTitle, new RegExp(visual.name));
  assert.match(content.body, new RegExp(visual.intro));
  assert.match(content.body, new RegExp(visual.alternative));
  assert.equal(new URL(content.trainingEntry).searchParams.get("scene_id"), visual.primarySceneId);
  assert.equal(scanRisks([content.body, ...content.cards.map(card => card.body)].join("\n")).length, 0);
});

test("本人账号历史图文按日期完整导入且只使用本地图片", () => {
  assert.equal(importedPosts.length, 34);
  assert.equal(importedPosts.reduce((sum, post) => sum + post.images.length, 0), 67);
  assert.equal(importedPosts[0].date, "2026-08-01");
  assert.equal(importedPosts.at(-1).date, "2026-07-09");
  importedPosts.forEach(post => {
    assert.match(post.id, /^[0-9a-f]{24}$/);
    assert.match(post.sourceUrl, new RegExp(`^https://www\\.xiaohongshu\\.com/discovery/item/${post.id}$`));
    assert.equal(new URL(post.sourceUrl).search, "");
    assert.ok(post.images.length > 0);
    post.images.forEach(image => assert.match(image, new RegExp(`^\\./assets/library/xhs/${post.id}/\\d{2}\\.webp$`)));
  });
});

test("历史图文可复制原文、搜索并转成绑定原图的草稿", () => {
  const post = importedPosts.find(item => item.id === "6a5cd25c000000000a03809f");
  const content = createContentFromImportedPost(post, "https://example.test/");
  assert.equal(content.selectedTitle, post.title);
  assert.equal(content.body, post.body);
  assert.deepEqual(content.sourceImages, post.images);
  assert.equal(content.sourcePostId, post.id);
  assert.equal(content.cards.length, 7);
  assert.equal(new URL(content.trainingEntry).searchParams.get("scene_id"), post.sceneId);
  assert.match(importedPostCopy(post), /#臀腿训练/);
  assert.equal(matchesImportedPost(post, "大腿前侧", "glutes-20-min-low-quads"), true);
  assert.equal(matchesImportedPost(post, "大腿前侧", "shoulders-low-trap-compensation"), false);
});

test("历史图文转发内容包含原文和无分享参数的公开链接", () => {
  const post = importedPosts.find(item => item.id === "6a5cd25c000000000a03809f");
  const shareText = importedPostShareText(post);
  assert.match(shareText, /减少大腿前侧抢力/);
  assert.match(shareText, /#臀腿训练/);
  assert.match(shareText, new RegExp(`${post.sourceUrl}$`));
  assert.doesNotMatch(shareText, /[?&](?:share_id|xsec_)/);
});

test("历史图文移除列表只保留有效 ID 且可以生成可恢复的可见列表", () => {
  const removedId = importedPosts[0].id;
  assert.deepEqual(normalizeDeletedImportedPostIds([removedId, removedId, "unknown"]), [removedId]);
  const visible = activeImportedPosts([removedId]);
  assert.equal(visible.length, importedPosts.length - 1);
  assert.equal(visible.some(post => post.id === removedId), false);
  assert.equal(activeImportedPosts([]).length, importedPosts.length);
});

test("历史图文默认未分类，只有人工确认后才绑定训练场景", () => {
  const post = importedPosts[0];
  const confirmedSceneId = "first-gym-visit";
  const assignments = normalizeImportedPostSceneAssignments({
    [post.id]: confirmedSceneId,
    unknown: confirmedSceneId,
    [importedPosts[1].id]: "not-a-scene"
  });
  assert.deepEqual(assignments, { [post.id]: confirmedSceneId });
  assert.equal(importedPostWithConfirmedScene(post, {}).sceneId, "");
  assert.equal(importedPostWithConfirmedScene(post, assignments).sceneId, confirmedSceneId);
  const visible = activeImportedPosts([], assignments);
  assert.equal(visible.find(item => item.id === post.id).sceneId, confirmedSceneId);
  assert.equal(visible.find(item => item.id === importedPosts[1].id).sceneId, "");
  assert.equal(matchesImportedPost(visible[1], "", "unclassified"), true);
});

test("历史来源链接只接受无参数的公开笔记地址", () => {
  const clean = safeOwnedSourceUrl("https://www.xiaohongshu.com/discovery/item/6a5cd25c000000000a03809f?share_id=temporary#fragment");
  assert.equal(clean, "https://www.xiaohongshu.com/discovery/item/6a5cd25c000000000a03809f");
  assert.equal(safeOwnedSourceUrl("https://example.test/discovery/item/6a5cd25c000000000a03809f"), "");
});

test("身体状态只调整强度，不覆盖主训练目标或进入公开链接", () => {
  const answers = { goal: "full-body", duration: "30-40", place: "home", equipment: "none", condition: "period-normal" };
  const plan = createTrainingPlan(answers, "plan-sensitive", "https://example.test/");
  assert.equal(plan.sceneId, "full-body-balanced");
  assert.match(plan.reason, /不会因为状态选项换成别的部位/);
  assert.match(plan.conditionNote, /主目标不变/);
  assert.equal(new URL(plan.trainingEntry).search.includes("period"), false);
  assert.equal(new URL(plan.trainingEntry).searchParams.get("scene_id"), "full-body-balanced");
  assert.equal(new URL(plan.trainingEntry).searchParams.has("condition"), false);
});

test("练臀加经期正常只减少组数，不会混入哑铃划船", () => {
  const answers = { goal: "glutes", duration: "50-60", place: "gym", equipment: "machines", condition: "period-normal" };
  const plan = createTrainingPlan(answers, "plan-glutes-period", "https://example.test/");
  assert.equal(plan.sceneId, "glutes-20-min-low-quads");
  assert.equal(plan.exercises.length, 6);
  assert.equal(plan.title, "50–60 分钟 · 臀部训练");
  assert.ok(plan.exercises.every(exercise => /臀/.test(exercise.focus)));
  assert.doesNotMatch(plan.exercises.map(exercise => exercise.name).join(" "), /划船|下拉|推胸/);
  assert.ok(plan.exercises.filter(exercise => /组/.test(exercise.prescription)).every(exercise => !/^3 组/.test(exercise.prescription)));
});

test("十二类训练目标均映射到各自场景，分布不互相抢占", () => {
  const expected = {
    beginner: "first-gym-visit",
    glutes: "glutes-20-min-low-quads",
    legs: "legs-balanced-strength",
    back: "back-posture-strength",
    shoulders: "shoulders-low-trap-compensation",
    "chest-arms": "chest-arms-foundation",
    "full-body": "full-body-balanced",
    return: "return-after-week-off",
    "shoulder-day": "shoulder-strength-day",
    "back-day": "back-width-day",
    "glutes-a": "glutes-legs-a-strength",
    "glutes-b": "glutes-legs-b-strength"
  };
  const sceneIds = Object.entries(expected).map(([goal, sceneId]) => {
    const plan = createTrainingPlan({ goal, duration: "50-60", place: "gym", equipment: "machines", condition: "normal" }, `plan-${goal}`, "https://example.test/");
    assert.equal(plan.sceneId, sceneId);
    assert.ok(plan.exercises.length >= 3 && plan.exercises.length <= 6);
    return plan.sceneId;
  });
  assert.equal(new Set(sceneIds).size, 12);
});

test("付费承接配置只接受安全的公开链接", () => {
  assert.equal(safeOfferConfig({ checkoutUrl: "javascript:alert(1)" }).checkoutUrl, "");
  assert.equal(safeOfferConfig({ checkoutUrl: "https://pay.example.test/item", offerPrice: "¥39" }).checkoutUrl, "https://pay.example.test/item");
  assert.equal(safeOfferConfig({ checkoutUrl: "https://user:pass@pay.example.test/item" }).checkoutUrl, "");
});
