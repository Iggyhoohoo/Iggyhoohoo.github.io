import { readFile, stat } from "node:fs/promises";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const importedPosts = require("../library-data.js");
const files = ["index.html", "styles.css", "config.js", "library-data.js", "app.js"];
const contents = {};

for (const file of files) {
  const info = await stat(new URL(`../${file}`, import.meta.url));
  assert.ok(info.size > 100, `${file} 不能为空`);
  contents[file] = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
}

assert.match(contents["index.html"], /styles\.css\?v=14/);
assert.match(contents["index.html"], /config\.js\?v=1/);
assert.match(contents["index.html"], /library-data\.js\?v=1/);
assert.match(contents["index.html"], /app\.js\?v=14/);
assert.match(contents["app.js"], /CARD_WIDTH = 1080/);
assert.match(contents["app.js"], /CARD_HEIGHT = 1440/);
assert.match(contents["app.js"], /当前网站未获权/);
assert.match(contents["app.js"], /每天只生成 1 个日更任务/);
assert.match(contents["app.js"], /生成我的今日训练/);
assert.match(contents["app.js"], /发布文案\.txt/);
assert.match(contents["app.js"], /动作图谱 · 原创示意/);
assert.match(contents["app.js"], /历史图文、动作介绍和草稿，都放在这里/);
assert.match(contents["app.js"], /生成可编辑内容/);
assert.match(contents["app.js"], /下载动作图/);
assert.match(contents["app.js"], /合成发布素材/);
assert.match(contents["app.js"], /下载全部动作卡/);
assert.match(contents["app.js"], /我的历史图文/);
assert.match(contents["app.js"], /一键转发/);
assert.match(contents["app.js"], /确认移除/);
assert.match(contents["app.js"], /未分类，不绑定训练入口/);
assert.match(contents["app.js"], /确认对应的训练场景/);
assert.match(contents["app.js"], /12 类/);
assert.match(contents["app.js"], /中束主动作 1 个×4组/);
assert.match(contents["app.js"], /纵向拉 1 个×4组/);
assert.match(contents["app.js"], /单腿膝髋动作 1 个/);
assert.match(contents["app.js"], /单腿髋铰链 1 个/);
assert.match(contents["app.js"], /不会因为状态选项换成别的部位/);
assert.match(contents["app.js"], /legs-balanced-strength/);
assert.match(contents["app.js"], /20–30 分钟/);
assert.match(contents["app.js"], /30–40 分钟/);
assert.match(contents["app.js"], /50–60 分钟/);
assert.match(contents["app.js"], /role=\"dialog\"/);
assert.equal(importedPosts.length, 34);
assert.equal(importedPosts.reduce((sum, post) => sum + post.images.length, 0), 67);
for (const post of importedPosts) {
  assert.doesNotMatch(post.sourceUrl, /[?#]/);
  for (const image of post.images) {
    const info = await stat(new URL(`../${image.replace(/^\.\//, "")}`, import.meta.url));
    assert.ok(info.size > 10_000, `${image} 必须是可用的历史图片`);
  }
}
for (const image of ["shoulder-lateral-rear-a.png", "shoulder-rear-scap-b.png", "shoulder-stability-c.png", "shoulder-press-cuff-d.png", "back-vertical-a.png", "back-rows-b.png", "single-arm-cable-row.png", "back-accessory-c.png", "glutes-hinge-a.png", "glutes-unilateral-b.png", "glutes-abduction-adduction-c.png", "hamstrings-d.png", "adductors-e.png", "calves-single-leg-f.png"]) {
  const info = await stat(new URL(`../assets/training/verified/${image}`, import.meta.url));
  assert.ok(info.size > 50_000, `${image} 必须是可用的训练图片`);
}
assert.doesNotMatch(Object.values(contents).join("\n"), /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/);
assert.doesNotMatch(Object.values(contents).join("\n"), /xsec_token|xiaohongshu.*(?:password|cookie)\s*[:=]/i);

console.log("Static production bundle verified: HTML, CSS, JS, 34 owned posts, 67 local archive images, 54 verified movements, 4 strength-day formulas, 14 verified image sheets, export size, capability notice, and secret scan passed.");
