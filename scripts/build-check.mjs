import { readFile, stat } from "node:fs/promises";
import assert from "node:assert/strict";

const files = ["index.html", "styles.css", "app.js"];
const contents = {};

for (const file of files) {
  const info = await stat(new URL(`../${file}`, import.meta.url));
  assert.ok(info.size > 100, `${file} 不能为空`);
  contents[file] = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
}

assert.match(contents["index.html"], /styles\.css\?v=2/);
assert.match(contents["index.html"], /app\.js\?v=2/);
assert.match(contents["app.js"], /CARD_WIDTH = 1080/);
assert.match(contents["app.js"], /CARD_HEIGHT = 1440/);
assert.match(contents["app.js"], /未配置小红书官方分享权限/);
assert.doesNotMatch(Object.values(contents).join("\n"), /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/);
assert.doesNotMatch(Object.values(contents).join("\n"), /xiaohongshu.*(?:password|cookie)\s*[:=]/i);

console.log("Static production bundle verified: HTML, CSS, JS, export size, capability notice, and secret scan passed.");
