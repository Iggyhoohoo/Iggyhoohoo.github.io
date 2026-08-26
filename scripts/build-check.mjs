import { readFile, stat } from "node:fs/promises";
import assert from "node:assert/strict";

const files = ["index.html", "styles.css", "config.js", "app.js"];
const contents = {};

for (const file of files) {
  const info = await stat(new URL(`../${file}`, import.meta.url));
  assert.ok(info.size > 100, `${file} 不能为空`);
  contents[file] = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
}

assert.match(contents["index.html"], /styles\.css\?v=7/);
assert.match(contents["index.html"], /config\.js\?v=1/);
assert.match(contents["index.html"], /app\.js\?v=7/);
assert.match(contents["app.js"], /CARD_WIDTH = 1080/);
assert.match(contents["app.js"], /CARD_HEIGHT = 1440/);
assert.match(contents["app.js"], /当前网站未获权/);
assert.match(contents["app.js"], /每天只生成 1 个日更任务/);
assert.match(contents["app.js"], /生成我的今日训练/);
assert.match(contents["app.js"], /发布文案\.txt/);
assert.match(contents["app.js"], /动作图谱 · 原创示意/);
assert.match(contents["app.js"], /图片、动作介绍和草稿，都放在这里/);
assert.match(contents["app.js"], /围绕这个动作生成内容/);
for (const image of ["hip-thrust.jpg", "dumbbell-rdl.jpg", "lateral-raise.jpg"]) {
  const info = await stat(new URL(`../assets/training/${image}`, import.meta.url));
  assert.ok(info.size > 50_000, `${image} 必须是可用的训练图片`);
}
assert.doesNotMatch(Object.values(contents).join("\n"), /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/);
assert.doesNotMatch(Object.values(contents).join("\n"), /xiaohongshu.*(?:password|cookie)\s*[:=]/i);

console.log("Static production bundle verified: HTML, CSS, JS, training visuals, export size, capability notice, and secret scan passed.");
