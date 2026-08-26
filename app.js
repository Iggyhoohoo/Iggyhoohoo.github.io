const STORAGE_KEY = "she-kailian-content-v1";
const MAX_RECORDS = 80;
const MAX_VERSIONS = 12;
const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1440;
const BACKUP_APP = "she-kailian-content-workbench";
const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
const palettes = ["#e9f0ea", "#f4efe5", "#e7eef2", "#f5e8e1"];

const scenes = [
  scene("first-gym-visit", "第一次去健身房", "熟悉环境并完成全身入门训练", 35, "商业健身房", ["固定器械", "哑铃"], "第一次到陌生健身房，有一点紧张", ["路线简单", "重量保守"], ["第一次去健身房，我只做这 5 件事", "健身房新手不必把所有器械都试一遍", "第一次训练，先把这份路线存下来"]),
  scene("glutes-20-min-low-quads", "20 分钟练臀，少练大腿前侧", "完成髋伸与髋外展为主的臀部训练", 20, "健身房力量区", ["臀推凳", "绳索", "髋外展机"], "时间紧，蹲类动作常感到大腿前侧更累", ["减少蹲类训练量", "保留动作控制"], ["只有 20 分钟，臀部训练可以这样排", "不想今天大腿前侧太抢戏？试试这套顺序", "20 分钟练臀清单，动作少但每组有目的"]),
  scene("shoulders-low-trap-compensation", "练肩但不想斜方肌过度代偿", "用可控重量完成侧平举与推举练习", 30, "健身房力量区", ["哑铃", "绳索"], "容易耸肩，想把动作做得更稳", ["不承诺完全无代偿", "先降重量再调整"], ["练肩总耸肩？先别急着加重量", "肩部训练想更稳，可以先看这 3 点", "今天练肩，先给动作留一点余量"]),
  scene("equipment-occupied", "健身房器械被占", "用同类动作替换完成当天训练", 40, "高峰期健身房", ["哑铃", "弹力带", "空地"], "计划内器械正在被使用", ["不等待单一器械", "保留训练目标"], ["器械被占，不用站在旁边等", "高峰期健身房的替换动作清单", "计划被打乱时，我会先守住训练目标"]),
  scene("period-normal-day", "经期但当天状态正常", "按正常状态完成可调整的全身训练", 30, "健身房或家中", ["哑铃", "自重"], "经期当天精神和体感正常", ["根据当天感受调整", "不包装成医疗建议"], ["经期状态正常，训练可以这样留余量", "今天不是必须躺平，也不用硬撑", "经期训练，我只看当天这几个信号"]),
  scene("return-after-week-off", "休息一周后恢复训练", "用较低总量重新建立训练节奏", 35, "健身房", ["固定器械", "哑铃"], "休息一周，身体无明显异常", ["降低总量", "不追补缺席训练"], ["休息一周后，第一练别急着补课", "恢复训练先做减法", "停练一周，我会把第一天这样排"])
];

const riskRules = [
  { id: "rapid-loss", label: "快速瘦身承诺", pattern: /(七天|一周|快速|立刻|马上).{0,6}(瘦|掉秤|减重)|躺着瘦/ },
  { id: "spot-loss", label: "局部减脂表述", pattern: /(局部减脂|只瘦|专瘦|瘦大腿|瘦小腹|瘦手臂)/ },
  { id: "medical", label: "医疗诊断或疗效", pattern: /(治愈|治疗|诊断|处方|药到病除|保证康复)/ },
  { id: "shame", label: "身材羞耻", pattern: /(胖就是|身材差|丑身材|赘肉羞耻|不瘦就)/ },
  { id: "absolute-compensation", label: "绝对化代偿承诺", pattern: /(一定|保证|完全|绝对|百分百).{0,8}(不代偿|没有代偿|零代偿)/ },
  { id: "guarantee", label: "结果保证", pattern: /(保证|一定能|百分百).{0,8}(瘦|塑形|见效|增肌)/ }
];

function scene(sceneId, contentTheme, trainingGoal, durationMinutes, environment, equipment, todayState, specialRequirements, titles) {
  return { sceneId, contentTheme, trainingGoal, durationMinutes, environment, equipment, todayState, specialRequirements, titles };
}

let state = {
  view: "workbench",
  selectedSceneId: scenes[0].sceneId,
  content: null,
  cardIndex: 0,
  generating: false,
  saveState: "已自动保存",
  trainingMessage: "",
  historyQuery: "",
  historySceneId: "all",
  historyStatus: "all"
};

function uid() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function esc(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
}

function deepClone(value) {
  return globalThis.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function formatTime(value) {
  if (!value) return "刚刚";
  try {
    return new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
  } catch {
    return "时间未知";
  }
}

function textValue(value, fallback = "", maxLength = 50000) {
  return typeof value === "string" ? value.slice(0, maxLength) : fallback;
}

function metricValue(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.min(Math.floor(number), 1000000000) : 0;
}

function isoValue(value, fallback) {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : fallback;
}

function normalizedCards(value, fallbackTitle) {
  const cards = Array.isArray(value) ? value.slice(0, 20).filter(card => card && typeof card === "object").map(card => ({
    id: textValue(card.id, uid(), 200),
    kicker: textValue(card.kicker, "训练卡片", 120),
    title: textValue(card.title, "未命名卡片", 300),
    body: textValue(card.body, "", 5000),
    footer: textValue(card.footer, "感受因人而异，训练建议不是医疗诊断", 300)
  })) : [];
  return cards.length ? cards : [{ id: uid(), kicker: "训练卡片", title: fallbackTitle, body: "补充与当前场景直接相关、可执行的一条信息。", footer: "感受因人而异，训练建议不是医疗诊断" }];
}

function normalizedSnapshot(data, sceneData) {
  const source = data && typeof data === "object" ? data : {};
  const titles = [...(Array.isArray(source.titles) ? source.titles.filter(value => typeof value === "string") : []), ...sceneData.titles].slice(0, 3).map(value => value.slice(0, 120));
  const selectedTitle = textValue(source.selectedTitle, titles[0], 120);
  return {
    titles,
    selectedTitle,
    body: textValue(source.body, "", 50000),
    topics: (Array.isArray(source.topics) ? source.topics : []).filter(value => typeof value === "string").slice(0, 30).map(value => value.slice(0, 100)),
    commentGuide: textValue(source.commentGuide, "你今天更需要哪一种训练替换方案？可以告诉我你的时间和器械。", 2000),
    cards: normalizedCards(source.cards, selectedTitle),
    offerTitle: textValue(source.offerTitle, `领取「${sceneData.contentTheme}」训练清单`, 300),
    offerSummary: textValue(source.offerSummary, "先用免费训练体验承接内容兴趣，不要求填写手机号。", 3000),
    ctaLabel: textValue(source.ctaLabel, "免费开始这次训练", 120),
    priceLabel: textValue(source.priceLabel, "免费体验", 120)
  };
}

function safeTrainingEntry(value, sceneData, contentId, baseHref) {
  const fallback = baseHref || (typeof location !== "undefined" ? location.href : "https://iggyhoohoo.github.io/");
  try {
    if (typeof value !== "string" || !value.trim()) throw new Error("missing URL");
    const url = new URL(value, fallback);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error("unsafe URL");
    return String(url);
  } catch {
    return trainingEntryFor(sceneData, contentId, fallback);
  }
}

function normalizeContent(item) {
  const source = item && typeof item === "object" ? item : {};
  const sceneData = scenes.find(sceneItem => sceneItem.sceneId === source.sceneId) || scenes[0];
  const now = new Date().toISOString();
  const contentId = textValue(source.contentId, uid(), 200);
  const editable = normalizedSnapshot(source, sceneData);
  const createdAt = isoValue(source.createdAt || source.updatedAt, now);
  const updatedAt = isoValue(source.updatedAt, createdAt);
  const allowedStatuses = ["草稿", "素材已导出", "已交给系统分享", "已人工发布（本机标记）", "已修改待重新导出"];
  const status = allowedStatuses.includes(source.status) ? source.status : "草稿";
  const versions = (Array.isArray(source.versions) ? source.versions : []).slice(0, MAX_VERSIONS).filter(version => version && typeof version === "object").map(version => ({
    id: textValue(version.id, uid(), 200),
    label: textValue(version.label, "历史版本", 120),
    createdAt: isoValue(version.createdAt, updatedAt),
    data: normalizedSnapshot(version.data, sceneData)
  }));
  return {
    contentId,
    sceneId: sceneData.sceneId,
    ...editable,
    trainingEntry: safeTrainingEntry(source.trainingEntry, sceneData, contentId),
    createdAt,
    updatedAt,
    publishedAt: source.publishedAt ? isoValue(source.publishedAt, null) : null,
    status,
    publishMethod: "manual_export",
    metrics: {
      visits: metricValue(source.metrics?.visits),
      offerClicks: metricValue(source.metrics?.offerClicks),
      starts: metricValue(source.metrics?.starts),
      completes: metricValue(source.metrics?.completes)
    },
    versions
  };
}

function records() {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map(normalizeContent) : [];
  } catch {
    return [];
  }
}

function saveRecords(next) {
  if (typeof localStorage === "undefined") return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, MAX_RECORDS)));
    return true;
  } catch {
    return false;
  }
}

function upsert(content) {
  const normalized = normalizeContent(content);
  const next = [normalized, ...records().filter(item => item.contentId !== normalized.contentId)];
  return saveRecords(next);
}

function trainingEntryFor(sceneData, contentId, baseHref) {
  const fallback = "https://iggyhoohoo.github.io/";
  const base = baseHref || (typeof location !== "undefined" ? location.href : fallback);
  const trainingEntry = new URL(base, fallback);
  trainingEntry.search = "";
  trainingEntry.hash = "";
  [["view", "training"], ["scene_id", sceneData.sceneId], ["source", "xhs_content_workbench"], ["content_id", contentId], ["duration", String(sceneData.durationMinutes)], ["goal", sceneData.trainingGoal]].forEach(([key, value]) => trainingEntry.searchParams.set(key, value));
  return String(trainingEntry);
}

function createContent(sceneData, baseHref) {
  const contentId = uid();
  const trainingEntry = trainingEntryFor(sceneData, contentId, baseHref);
  const firstTitle = sceneData.titles[0];
  const cards = [
    [`${sceneData.durationMinutes} 分钟 · 可直接照做`, firstTitle, `目标：${sceneData.trainingGoal}。今天不用把所有动作都做完。`],
    ["先定边界", "今天练什么，也要知道不练什么", `状态：${sceneData.todayState}\n环境：${sceneData.environment}`],
    ["01 · 热身", "先用一小段时间检查状态", "做 5–8 分钟低强度热身，再用轻重量完成第一组。明显疼痛或异常不适时停止。"],
    ["02 · 主训练", "动作少一点，每组更有目的", `${sceneData.equipment.slice(0, 2).join(" / ")}优先；选择能稳定完成 8–12 次的重量。`],
    ["03 · 继续完成", "后半程保持余量", "完成 2–3 个主动作，每个 2–3 组；组间休息 45–90 秒。"],
    ["动作提示", "三个不靠硬扛的检查点", "• 呼吸顺畅\n• 动作范围可控\n• 最后两次变慢，但不用牺牲动作"],
    ["备用方案", "器械变化也能继续", `${sceneData.specialRequirements.join("；")}。打开她开练，入口会继承今天的场景条件。`]
  ].map(([kicker, title, body]) => ({ id: uid(), kicker, title, body, footer: "感受因人而异，训练建议不是医疗诊断" }));
  const body = `${sceneData.contentTheme}\n\n今天的目标：${sceneData.trainingGoal}。\n建议时长：${sceneData.durationMinutes} 分钟；环境：${sceneData.environment}。\n\n先热身，再完成 2–3 个主动作。重量以动作稳定、呼吸顺畅为准，不需要为了追次数硬撑。器械被占时，优先找同类动作，不必守着等待。\n\n训练感受因人而异。出现明显疼痛、眩晕或异常不适时停止训练，并按需寻求专业帮助。\n\n免费训练入口：${trainingEntry}`;
  const now = new Date().toISOString();
  return normalizeContent({ contentId, sceneId: sceneData.sceneId, titles: [...sceneData.titles], selectedTitle: firstTitle, body, topics: ["她开练", "女生健身", "训练计划", "今日训练"], commentGuide: "你今天更需要哪一种训练替换方案？可以告诉我你的时间和器械。", cards, trainingEntry, offerTitle: `领取「${sceneData.contentTheme}」训练清单`, offerSummary: "先用免费训练体验承接内容兴趣，不要求填写手机号。", ctaLabel: "免费开始这次训练", priceLabel: "免费体验", createdAt: now, updatedAt: now, status: "草稿", publishMethod: "manual_export", metrics: { visits: 0, offerClicks: 0, starts: 0, completes: 0 }, versions: [] });
}

function contentText(content) {
  if (!content) return "";
  return [content.selectedTitle, content.body, content.commentGuide, content.offerTitle, content.offerSummary, ...(content.topics || []), ...(content.cards || []).flatMap(card => [card.kicker, card.title, card.body])].join("\n");
}

function scanRisks(text) {
  return riskRules.filter(rule => rule.pattern.test(String(text || ""))).map(rule => ({ id: rule.id, label: rule.label }));
}

function fullCopy(content) {
  const topics = (content.topics || []).map(topic => `#${topic}`).join(" ");
  return `${content.selectedTitle}\n\n${content.body}\n\n${topics}\n\n评论区引导：${content.commentGuide}\n\n${content.offerTitle}：${content.trainingEntry}`;
}

function publishChecklist(content) {
  const risks = scanRisks(contentText(content));
  let entryReady = false;
  try {
    const entry = new URL(content.trainingEntry);
    entryReady = ["http:", "https:"].includes(entry.protocol)
      && entry.searchParams.get("scene_id") === content.sceneId
      && entry.searchParams.get("content_id") === content.contentId;
  } catch {
    entryReady = false;
  }
  return [
    { id: "title", label: "标题具体且已填写", complete: content.selectedTitle.trim().length >= 6 },
    { id: "body", label: "正文信息完整", complete: content.body.trim().length >= 120 },
    { id: "topics", label: "至少配置 2 个相关话题", complete: (content.topics || []).length >= 2 },
    { id: "cards", label: "轮播保持 6–8 张", complete: content.cards.length >= 6 && content.cards.length <= 8 },
    { id: "risk", label: "规则风险提醒已清零", complete: risks.length === 0 },
    { id: "entry", label: "训练入口包含场景和内容参数", complete: entryReady },
    { id: "offer", label: "免费承接标题和按钮已填写", complete: Boolean(content.offerTitle.trim() && content.ctaLabel.trim()) }
  ];
}

function historyStatusGroup(status) {
  const value = String(status || "草稿");
  if (value.startsWith("已人工发布")) return "published";
  if (value.includes("导出") || value.includes("分享")) return "exported";
  return "draft";
}

function matchesHistoryRecord(content, query = "", sceneId = "all", status = "all") {
  const sceneData = scenes.find(item => item.sceneId === content.sceneId);
  const haystack = [content.selectedTitle, content.body, ...(content.topics || []), sceneData?.contentTheme || "", content.status || ""].join(" ").toLocaleLowerCase("zh-CN");
  const matchesQuery = !query.trim() || haystack.includes(query.trim().toLocaleLowerCase("zh-CN"));
  const matchesScene = sceneId === "all" || content.sceneId === sceneId;
  const matchesStatus = status === "all" || historyStatusGroup(content.status) === status;
  return matchesQuery && matchesScene && matchesStatus;
}

function scenePerformance(allRecords) {
  return scenes.map(sceneData => {
    const sceneRecords = allRecords.filter(content => content.sceneId === sceneData.sceneId);
    const totals = sceneRecords.reduce((sum, content) => ({
      visits: sum.visits + (content.metrics?.visits || 0),
      clicks: sum.clicks + (content.metrics?.offerClicks || 0),
      starts: sum.starts + (content.metrics?.starts || 0),
      completes: sum.completes + (content.metrics?.completes || 0)
    }), { visits: 0, clicks: 0, starts: 0, completes: 0 });
    return {
      sceneId: sceneData.sceneId,
      title: sceneData.contentTheme,
      contentCount: sceneRecords.length,
      ...totals,
      startRate: totals.visits ? Math.round(totals.starts / totals.visits * 100) : 0,
      completeRate: totals.starts ? Math.round(totals.completes / totals.starts * 100) : 0
    };
  }).sort((a, b) => b.starts - a.starts || b.visits - a.visits || b.contentCount - a.contentCount || a.title.localeCompare(b.title, "zh-CN"));
}

function createBackupBundle(allRecords, exportedAt = new Date().toISOString()) {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt,
    recordCount: allRecords.length,
    records: allRecords.map(normalizeContent)
  };
}

function parseBackupText(text) {
  if (new TextEncoder().encode(String(text || "")).length > MAX_BACKUP_BYTES) throw new Error("备份文件超过 2 MB，请拆分后再导入");
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error("备份文件不是有效的 JSON");
  }
  if (!payload || payload.app !== BACKUP_APP || payload.version !== BACKUP_VERSION || !Array.isArray(payload.records)) throw new Error("备份格式或版本不受支持");
  if (payload.records.length > 500) throw new Error("备份记录超过 500 条，已停止导入");
  return payload.records.map(normalizeContent);
}

function mergeContentRecords(existing, incoming) {
  const merged = new Map(existing.map(content => [content.contentId, normalizeContent(content)]));
  incoming.map(normalizeContent).forEach(content => {
    const current = merged.get(content.contentId);
    const currentTime = Date.parse(current?.updatedAt || "") || 0;
    const incomingTime = Date.parse(content.updatedAt || "") || 0;
    if (!current || incomingTime >= currentTime) merged.set(content.contentId, content);
  });
  return [...merged.values()].sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0)).slice(0, MAX_RECORDS);
}

function snapshotData(content) {
  return deepClone({ titles: content.titles, selectedTitle: content.selectedTitle, body: content.body, topics: content.topics, commentGuide: content.commentGuide, cards: content.cards, offerTitle: content.offerTitle, offerSummary: content.offerSummary, ctaLabel: content.ctaLabel, priceLabel: content.priceLabel });
}

function saveVersion(content) {
  const nextNumber = (content.versions?.length || 0) + 1;
  content.versions = [{ id: uid(), label: `版本 ${nextNumber}`, createdAt: new Date().toISOString(), data: snapshotData(content) }, ...(content.versions || [])].slice(0, MAX_VERSIONS);
  content.updatedAt = new Date().toISOString();
  return content;
}

function restoreVersion(content, versionId) {
  const version = content.versions?.find(item => item.id === versionId);
  if (!version) return false;
  Object.assign(content, deepClone(version.data));
  content.status = "草稿";
  content.updatedAt = new Date().toISOString();
  return true;
}

function moveItem(items, from, to) {
  if (!Array.isArray(items) || from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function nextTrainingEvent(events, eventName) {
  const current = { offer: false, start: false, complete: false, ...(events || {}) };
  if (!Object.prototype.hasOwnProperty.call(current, eventName)) return { allowed: false, events: current, reason: "未知事件" };
  if (eventName === "complete" && !current.start) return { allowed: false, events: current, reason: "请先开始训练，再记录完成" };
  if (current[eventName]) return { allowed: false, events: current, reason: "本次会话已经记录过" };
  return { allowed: true, events: { ...current, [eventName]: true }, reason: "" };
}

function toast(message) {
  if (typeof document === "undefined") return;
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove("show"), 2800);
}

function progressView(active) {
  const steps = [["scene", "1", "选择场景"], ["edit", "2", "生成与编辑"], ["check", "3", "风险检查"], ["export", "4", "导出承接"]];
  const activeIndex = steps.findIndex(step => step[0] === active);
  return `<ol class="progress" aria-label="内容制作进度">${steps.map((step, index) => `<li class="${index < activeIndex ? "done" : index === activeIndex ? "current" : ""}"><span>${index < activeIndex ? "✓" : step[1]}</span><strong>${step[2]}</strong></li>`).join("")}</ol>`;
}

function render() {
  if (typeof document === "undefined") return;
  const query = new URLSearchParams(location.search);
  const isTraining = query.get("view") === "training";
  document.body.classList.toggle("training-mode", isTraining);
  document.querySelector(".topbar").hidden = isTraining;
  document.querySelectorAll("[data-nav]").forEach(button => {
    const active = button.dataset.nav === state.view;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  if (isTraining) return renderTraining();
  const app = document.querySelector("#app");
  app.innerHTML = state.view === "monetize" ? monetizeView() : state.view === "history" ? historyView() : state.view === "xhs" ? xhsView() : workbenchView();
  bindInputs();
  refreshDerived();
}

function workbenchView() {
  const selected = scenes.find(sceneItem => sceneItem.sceneId === state.selectedSceneId) || scenes[0];
  const contentScene = state.content ? scenes.find(sceneItem => sceneItem.sceneId === state.content.sceneId) || selected : selected;
  const stage = state.content ? (scanRisks(contentText(state.content)).length ? "check" : "export") : "scene";
  return `${progressView(stage)}<section class="hero"><div><span class="badge dark">无 AI 密钥也可用 · 内容先承接</span><h1>把一篇健身笔记，<br>落到一次具体训练。</h1><p>生成标题、正文和 3:4 轮播卡，再绑定带场景参数的免费训练入口。导出和系统分享可用于小红书人工发布，但不会伪装成官方接入。</p><div class="actions"><button class="btn primary" data-action="scroll-scenes">选择场景开始</button><button class="btn ghost" data-nav="monetize">查看内容转化</button></div></div><div class="card-preview hero-card" aria-hidden="true"><div class="inner"><small>20 分钟 · 可直接照做</small><h3>只有 20 分钟，臀部训练可以这样排</h3><p>先定今天的目标，再选动作和替换方案。</p><footer>她开练 · 1 / 7</footer></div></div></section>
  <section class="section" id="scenes"><div class="section-head"><div><p class="eyebrow">六个训练场景</p><h2>先选今天为什么练</h2></div><span class="badge">已选 ${esc(selected.durationMinutes)} 分钟</span></div><div class="scene-grid">${scenes.map(sceneItem => `<button type="button" class="panel scene ${selected.sceneId === sceneItem.sceneId ? "selected" : ""}" data-scene="${sceneItem.sceneId}" aria-pressed="${selected.sceneId === sceneItem.sceneId}"><span class="scene-check">${selected.sceneId === sceneItem.sceneId ? "已选择" : "选择"}</span><small>${sceneItem.durationMinutes} 分钟</small><h3>${esc(sceneItem.contentTheme)}</h3><p>${esc(sceneItem.environment)} · ${esc(sceneItem.equipment.slice(0, 2).join(" / "))}</p></button>`).join("")}</div>${sceneDetailView(selected)}<div class="actions"><button class="btn primary" data-action="generate" ${state.generating ? "disabled" : ""}>${state.generating ? "正在生成内容包…" : "用当前场景生成完整内容包"}</button></div></section>${state.content ? editorView(state.content, contentScene) : ""}`;
}

function sceneDetailView(sceneData) {
  return `<div class="panel scene-detail"><div><p class="eyebrow">当前场景</p><h3>${esc(sceneData.contentTheme)}</h3><p>${esc(sceneData.trainingGoal)}</p></div><dl><div><dt>环境</dt><dd>${esc(sceneData.environment)}</dd></div><div><dt>器械</dt><dd>${esc(sceneData.equipment.join("、"))}</dd></div><div><dt>今日状态</dt><dd>${esc(sceneData.todayState)}</dd></div><div><dt>特别要求</dt><dd>${esc(sceneData.specialRequirements.join("；"))}</dd></div></dl></div>`;
}

function riskView(content) {
  const risks = scanRisks(contentText(content));
  if (!risks.length) return `<div class="risk-state safe"><strong>当前未发现高风险表述</strong><p>仍建议发布前人工核对动作、场景和个人感受。</p></div>`;
  return `<div class="risk-state warning"><strong>发现 ${risks.length} 项需要人工核对</strong><ul>${risks.map(risk => `<li>${esc(risk.label)}</li>`).join("")}</ul><p>这是文本规则提醒，不是平台审核结果。</p></div>`;
}

function checklistView(content) {
  const items = publishChecklist(content);
  const completed = items.filter(item => item.complete).length;
  return `<div class="checklist-summary"><div><strong>${completed} / ${items.length}</strong><span>项已就绪</span></div><progress max="${items.length}" value="${completed}" aria-label="发布准备进度"></progress></div><ul class="publish-checklist">${items.map(item => `<li class="${item.complete ? "complete" : "pending"}"><span>${item.complete ? "✓" : "!"}</span><strong>${esc(item.label)}</strong></li>`).join("")}</ul><p class="field-help">这是一份本站发布前自检，不代表小红书平台审核通过。</p>`;
}

function editorView(content, sceneData) {
  state.cardIndex = Math.min(state.cardIndex, Math.max(0, content.cards.length - 1));
  const card = content.cards[state.cardIndex];
  const versions = content.versions || [];
  const publishReady = publishChecklist(content).every(item => item.complete);
  return `<section class="section" id="editor"><div class="section-head editor-heading"><div><p class="eyebrow">编辑与预览</p><h2>发布前，把内容改成你的版本</h2></div><div class="save-meta"><span class="badge">${esc(content.status)}</span><span class="muted" data-save-status>${esc(state.saveState)}</span></div></div>
  <div class="context-strip"><span>绑定场景：<strong>${esc(sceneData.contentTheme)}</strong></span><span>内容 ID：<code>${esc(content.contentId.slice(0, 12))}</code></span><span>更新：${formatTime(content.updatedAt)}</span></div>
  <div class="builder"><div class="panel editor"><section class="editor-block"><div class="block-head"><div><p class="eyebrow">标题</p><h3>从三个角度中选择</h3></div><span class="count" data-title-count>${content.selectedTitle.length} 字</span></div><div class="title-options">${content.titles.map((title, index) => `<button type="button" class="title-option ${title === content.selectedTitle ? "selected" : ""}" data-title-option="${index}" aria-pressed="${title === content.selectedTitle}"><small>方案 ${index + 1}</small><strong>${esc(title)}</strong></button>`).join("")}</div><label class="label" for="selected-title">最终标题</label><input id="selected-title" class="field" data-field="selectedTitle" maxlength="60" value="${esc(content.selectedTitle)}"><p class="field-help">建议保持具体、可验证；字数仅作内部编辑提示，不代表平台限制。</p></section>
  <section class="editor-block"><div class="block-head"><label class="label" for="body-copy">正文</label><span class="count" data-body-count>${content.body.length} 字</span></div><textarea id="body-copy" class="field" data-field="body" rows="13">${esc(content.body)}</textarea><label class="label" for="topics">话题</label><input id="topics" class="field" data-field="topics" value="${esc(content.topics.map(topic => `#${topic}`).join(" "))}"><div class="field-help" data-topic-count>${content.topics.length} 个话题</div><label class="label" for="comment-guide">评论区引导</label><textarea id="comment-guide" class="field" data-field="commentGuide" rows="3">${esc(content.commentGuide)}</textarea></section>
  <section class="editor-block"><div class="block-head"><div><p class="eyebrow">轮播卡 ${state.cardIndex + 1} / ${content.cards.length}</p><h3>编辑当前卡片</h3></div><span class="count" data-card-count>${card.body.length} 字</span></div><div class="card-toolbar"><button class="icon-btn" data-card-action="previous" ${state.cardIndex === 0 ? "disabled" : ""}>上一张</button><button class="icon-btn" data-card-action="next" ${state.cardIndex === content.cards.length - 1 ? "disabled" : ""}>下一张</button><button class="icon-btn" data-card-action="move-left" ${state.cardIndex === 0 ? "disabled" : ""}>前移</button><button class="icon-btn" data-card-action="move-right" ${state.cardIndex === content.cards.length - 1 ? "disabled" : ""}>后移</button><button class="icon-btn danger" data-card-action="delete" ${content.cards.length === 1 ? "disabled" : ""}>删除</button><button class="icon-btn" data-card-action="add">新增</button></div><label class="label" for="card-kicker">眉题</label><input id="card-kicker" class="field" data-card-field="kicker" maxlength="48" value="${esc(card.kicker)}"><label class="label" for="card-title">卡片标题</label><textarea id="card-title" class="field" data-card-field="title" rows="2">${esc(card.title)}</textarea><label class="label" for="card-body">卡片正文</label><textarea id="card-body" class="field" data-card-field="body" rows="6">${esc(card.body)}</textarea></section>
  <section class="editor-block"><div class="block-head"><div><p class="eyebrow">内容承接</p><h3>把兴趣落到下一步</h3></div><span class="badge">当前不收款</span></div><div class="editor-grid"><div><label class="label" for="offer-title">承接标题</label><input id="offer-title" class="field" data-field="offerTitle" value="${esc(content.offerTitle)}"></div><div><label class="label" for="price-label">价格标签</label><input id="price-label" class="field" data-field="priceLabel" value="${esc(content.priceLabel)}"></div></div><label class="label" for="offer-summary">承接说明</label><textarea id="offer-summary" class="field" data-field="offerSummary" rows="3">${esc(content.offerSummary)}</textarea><label class="label" for="cta-label">行动按钮</label><input id="cta-label" class="field" data-field="ctaLabel" value="${esc(content.ctaLabel)}"></section>
  <section class="editor-block"><div class="block-head"><div><p class="eyebrow">风险检查</p><h3>发布前人工确认</h3></div></div><div data-risk-panel>${riskView(content)}</div></section>
  <section class="editor-block"><div class="block-head"><div><p class="eyebrow">发布就绪检查</p><h3>先确认素材完整，再自行发布</h3></div></div><div data-publish-checklist>${checklistView(content)}</div></section>
  <section class="editor-block"><div class="block-head"><div><p class="eyebrow">草稿版本</p><h3>保留关键修改节点</h3></div><span class="count">${versions.length} 个版本</span></div><button class="btn" data-action="save-version">保存一个版本快照</button>${versions.length ? `<div class="version-list">${versions.slice(0, 5).map(version => `<div><span><strong>${esc(version.label)}</strong><small>${formatTime(version.createdAt)}</small></span><button class="text-btn" data-restore-version="${version.id}">恢复</button></div>`).join("")}</div>` : `<p class="field-help">自动保存不会制造大量版本；需要回退时再手动保存快照。</p>`}</section></div>
  <aside class="preview-column"><div class="panel preview-wrap"><div class="preview-header"><div><p class="eyebrow">3:4 实时预览</p><strong>${CARD_WIDTH} × ${CARD_HEIGHT}</strong></div><span class="badge">${state.cardIndex + 1} / ${content.cards.length}</span></div><div class="card-preview live-preview" data-preview-card style="background:${palettes[state.cardIndex % palettes.length]}"><div class="inner"><small data-preview-kicker>${esc(card.kicker)}</small><h3 data-preview-title>${esc(card.title)}</h3><p data-preview-body>${esc(card.body)}</p><footer>她开练 · <span data-preview-index>${state.cardIndex + 1} / ${content.cards.length}</span></footer></div></div><div class="thumbs" aria-label="轮播卡片">${content.cards.map((item, index) => `<button type="button" class="${index === state.cardIndex ? "active" : ""}" data-card="${index}" aria-label="查看第 ${index + 1} 张：${esc(item.title)}"><span>${index + 1}</span><small>${esc(item.title.slice(0, 10))}</small></button>`).join("")}</div></div>
  <div class="panel publish-panel"><div class="block-head"><div><p class="eyebrow">导出与人工发布</p><h3>素材准备好后再离开工作台</h3></div></div><div class="actions compact"><button class="btn" data-action="copy-title">复制标题</button><button class="btn" data-action="copy-body">复制正文</button><button class="btn" data-action="copy-topics">复制话题</button><button class="btn" data-action="copy-link">复制训练入口</button><button class="btn wide" data-action="copy">复制完整发布文案</button><button class="btn" data-action="download">导出当前 PNG</button><button class="btn primary" data-action="download-all">导出全部 PNG（ZIP）</button><button class="btn wide" data-action="share">手机系统分享当前图</button></div><div class="official-disabled" role="status"><strong>未配置小红书官方分享权限</strong><span>请导出内容后手动发布；系统分享也不代表已经发布。</span></div><div class="actions compact"><button class="btn" data-action="mark-exported">标记为素材已导出</button><button class="btn" data-action="mark-published" ${publishReady ? "" : "disabled title=\"请先完成发布就绪检查\""}>我已自行发布，仅标记本机记录</button></div></div>
  <div class="panel inherit-panel"><p class="eyebrow">用户点击后继承</p><dl class="conditions"><div><dt>scene_id</dt><dd>${esc(sceneData.sceneId)}</dd></div><div><dt>source</dt><dd>xhs_content_workbench</dd></div><div><dt>时间</dt><dd>${sceneData.durationMinutes} 分钟</dd></div><div><dt>目标</dt><dd>${esc(sceneData.trainingGoal)}</dd></div></dl><a class="btn primary wide" href="${esc(content.trainingEntry)}">打开训练入口预览</a><p class="entry-link">${esc(content.trainingEntry)}</p></div></aside></div></section>`;
}

function monetizeView() {
  const all = records();
  const totals = all.reduce((sum, content) => ({ visits: sum.visits + (content.metrics?.visits || 0), clicks: sum.clicks + (content.metrics?.offerClicks || 0), starts: sum.starts + (content.metrics?.starts || 0), completes: sum.completes + (content.metrics?.completes || 0) }), { visits: 0, clicks: 0, starts: 0, completes: 0 });
  const ranking = scenePerformance(all);
  const best = ranking.find(item => item.visits > 0 || item.starts > 0);
  const sampleNotice = totals.visits === 0
    ? "还没有入口访问。先人工发布 2–3 个不同场景的内容，再观察哪类内容有人行动。"
    : totals.visits < 10
      ? `当前只有 ${totals.visits} 次本机模拟访问，样本不足，不能据此判断平台流量或商业价值。`
      : `当前累计 ${totals.visits} 次本机模拟访问；仍需结合真实训练产品、渠道和用户反馈复核。`;
  return `<section class="section page-intro"><span class="badge">全部为本机模拟</span><h1>先验证哪种内容，能带来一次训练行动。</h1><p class="muted">当前闭环是“人工发布包 → 带 content_id 的训练入口 → 免费体验 CTA → 浏览器本机转化记录”。它不冒充小红书官方回传，也不把点击当作收入。</p></section><section class="stats section"><div class="panel stat"><span>内容记录</span><strong>${all.length}</strong></div><div class="panel stat"><span>入口访问</span><strong>${totals.visits}</strong></div><div class="panel stat"><span>训练开始</span><strong>${totals.starts}</strong></div><div class="panel stat"><span>训练完成</span><strong>${totals.completes}</strong></div></section><section class="funnel panel"><div><span>入口访问</span><strong>${totals.visits}</strong></div><i>→</i><div><span>CTA 意向</span><strong>${totals.clicks}</strong><small>${totals.visits ? Math.round(totals.clicks / totals.visits * 100) : 0}%</small></div><i>→</i><div><span>开始训练</span><strong>${totals.starts}</strong><small>${totals.clicks ? Math.round(totals.starts / totals.clicks * 100) : 0}%</small></div><i>→</i><div><span>完成训练</span><strong>${totals.completes}</strong><small>${totals.starts ? Math.round(totals.completes / totals.starts * 100) : 0}%</small></div></section><section class="notice sample-notice"><strong>${best ? `当前行动领先场景：${esc(best.title)}` : "先建立第一批场景样本"}</strong><p>${esc(sampleNotice)}</p></section><section class="panel ranking-panel section"><div class="section-head"><div><p class="eyebrow">按场景汇总</p><h2>内容与训练行动排行</h2></div><span class="badge">本机模拟</span></div><div class="ranking-list">${ranking.map((item, index) => `<article><span class="rank">${index + 1}</span><div class="ranking-title"><strong>${esc(item.title)}</strong><small>${item.contentCount} 篇内容</small></div><dl><div><dt>访问</dt><dd>${item.visits}</dd></div><div><dt>CTA</dt><dd>${item.clicks}</dd></div><div><dt>开始</dt><dd>${item.starts}</dd></div><div><dt>完成</dt><dd>${item.completes}</dd></div><div><dt>访问→开始</dt><dd>${item.startRate}%</dd></div><div><dt>开始→完成</dt><dd>${item.completeRate}%</dd></div></dl></article>`).join("")}</div><p class="field-help">排序优先看开始训练，其次看访问和内容数；它只是当前浏览器里的行为记录，不是小红书流量报表。</p></section><section class="builder section"><div class="panel editor"><div class="editor-block"><p class="eyebrow">当前可用</p><h2>免费场景训练承接</h2><p class="muted">先验证什么场景有人点击、开始和完成，再决定正式产品和定价。入口无需手机号，不收集健康档案。</p><button class="btn primary" data-nav="workbench">生成转化型内容</button></div></div><div class="panel editor"><div class="editor-block"><p class="eyebrow">真实收款</p><h2>尚未配置</h2><p class="muted">接入前至少要确认商户主体、商品或服务说明、价格、交付方式、退款规则和正式支付渠道。现在不会展示假订单或假收款成功。</p><ul class="plain-checklist"><li>商户与收款主体</li><li>服务内容和交付边界</li><li>价格、退款和售后规则</li><li>正式支付链接及回调验证</li></ul></div></div></section>`;
}

function historyResultsView(allRecords) {
  const filtered = allRecords.filter(content => matchesHistoryRecord(content, state.historyQuery, state.historySceneId, state.historyStatus));
  if (!filtered.length) return `<section class="panel empty-state compact-empty"><span>0</span><h2>${allRecords.length ? "没有匹配的内容" : "还没有内容记录"}</h2><p class="muted">${allRecords.length ? "调整关键词、场景或状态筛选。筛选不会修改草稿。" : "先选择一个训练场景生成内容。"}</p>${allRecords.length ? `<button class="btn" data-action="reset-history-filters">清除筛选</button>` : `<button class="btn primary" data-nav="workbench">选择场景</button>`}</section>`;
  return `<div class="history-grid">${filtered.map(content => { const sceneData = scenes.find(item => item.sceneId === content.sceneId); return `<article class="panel record"><div class="record-top"><span class="badge">${esc(content.status || "草稿")}</span><small>${formatTime(content.updatedAt)}</small></div><h3>${esc(content.selectedTitle)}</h3><p class="muted">${esc(sceneData?.contentTheme || content.sceneId)}</p><div class="mini-stats"><div><strong>${content.metrics?.visits || 0}</strong><span>访问</span></div><div><strong>${content.metrics?.starts || 0}</strong><span>开始</span></div><div><strong>${content.metrics?.completes || 0}</strong><span>完成</span></div></div><p class="field-help">${content.cards.length} 张卡片 · ${content.versions?.length || 0} 个版本 · 本机模拟</p><div class="actions compact"><button class="btn" data-open="${content.contentId}">继续编辑</button><button class="btn" data-duplicate="${content.contentId}">复制为新草稿</button><a class="btn primary" href="${esc(content.trainingEntry)}">训练入口</a></div></article>`; }).join("")}</div>`;
}

function historyView() {
  const all = records();
  const filteredCount = all.filter(content => matchesHistoryRecord(content, state.historyQuery, state.historySceneId, state.historyStatus)).length;
  return `<section class="section page-intro"><div class="section-head"><div><p class="eyebrow">本机历史</p><h1>草稿、版本与模拟转化</h1></div><button class="btn primary" data-nav="workbench">新建内容</button></div><p class="muted">数据只在当前浏览器中；可以导出 JSON 备份，再在另一台设备的工作台中合并导入。</p></section><section class="panel backup-panel section"><div><p class="eyebrow">工作台备份</p><h2>把本机草稿带走</h2><p class="muted">备份可能包含你编辑的文案和训练链接。文件只在浏览器本地生成或读取，不会上传到本站服务器。</p></div><div class="actions compact"><button class="btn primary" data-action="export-backup" ${all.length ? "" : "disabled"}>导出 JSON 备份</button><button class="btn" data-action="import-backup">导入并合并备份</button><input id="backup-input" class="visually-hidden" type="file" accept="application/json,.json" data-backup-input></div></section><section class="panel history-filters section" aria-label="历史内容筛选"><div><label class="label" for="history-query">搜索内容</label><input id="history-query" class="field" data-history-query value="${esc(state.historyQuery)}" placeholder="标题、正文、话题或场景"></div><div><label class="label" for="history-scene">场景</label><select id="history-scene" class="field" data-history-scene><option value="all">全部场景</option>${scenes.map(sceneData => `<option value="${sceneData.sceneId}" ${state.historySceneId === sceneData.sceneId ? "selected" : ""}>${esc(sceneData.contentTheme)}</option>`).join("")}</select></div><div><label class="label" for="history-status">状态</label><select id="history-status" class="field" data-history-status><option value="all">全部状态</option><option value="draft" ${state.historyStatus === "draft" ? "selected" : ""}>草稿/待重新导出</option><option value="exported" ${state.historyStatus === "exported" ? "selected" : ""}>已导出/系统分享</option><option value="published" ${state.historyStatus === "published" ? "selected" : ""}>已人工发布（本机标记）</option></select></div><div class="filter-result"><strong data-history-count>${filteredCount}</strong><span>条匹配内容</span></div></section><section id="history-results" class="section">${historyResultsView(all)}</section>`;
}

function xhsView() {
  return `<section class="section page-intro"><span class="badge">官方能力待验证</span><h1>现在可用于人工发布，尚未接入官方自动发布。</h1><p class="muted">这里展示的是能力边界，不是授权成功页面。</p></section><section class="capability-grid section"><article class="panel capability yes"><span>可用</span><h2>内容生成</h2><p>本地模板生成，无 AI 密钥也可运行；内容仍需人工核对。</p></article><article class="panel capability yes"><span>可用</span><h2>PNG 与文案导出</h2><p>导出 1080×1440 PNG、复制标题/正文/话题/训练入口。</p></article><article class="panel capability pending"><span>设备能力</span><h2>系统分享</h2><p>手机支持时打开系统分享面板，由你选择 App 并最终确认。不等于官方 SDK。</p></article><article class="panel capability no"><span>未接入</span><h2>服务器自动发布</h2><p>没有已验证的官方凭证和接口，不会模拟登录、读取 Cookie 或调用私有接口。</p></article><article class="panel capability no"><span>未接入</span><h2>官方数据回传</h2><p>访问和训练数据是本站本机模拟，不是小红书曝光、点击或发布结果。</p></article><article class="panel capability pending"><span>待申请/待验证</span><h2>小程序或场景关联</h2><p>没有发明小红书小程序路径协议；当前只生成普通 HTTPS 场景入口。</p></article></section><section class="notice section"><strong>当前未配置小红书官方分享权限，请导出内容后手动发布。</strong><p>接入仍需要企业/应用审核、官方凭证、服务端签名、媒体托管、受支持平台确认和真机验证。</p></section>`;
}

function getSessionEvents(contentId) {
  if (typeof sessionStorage === "undefined") return { offer: false, start: false, complete: false };
  try {
    return { offer: false, start: false, complete: false, ...JSON.parse(sessionStorage.getItem(`training-events-${contentId}`) || "{}") };
  } catch {
    return { offer: false, start: false, complete: false };
  }
}

function setSessionEvents(contentId, events) {
  if (typeof sessionStorage !== "undefined") sessionStorage.setItem(`training-events-${contentId}`, JSON.stringify(events));
}

function renderTraining() {
  const query = new URLSearchParams(location.search);
  const contentId = query.get("content_id") || "";
  const sceneId = query.get("scene_id") || "";
  const sceneData = scenes.find(item => item.sceneId === sceneId);
  const content = records().find(item => item.contentId === contentId);
  const visitKey = `visit-${contentId}`;
  if (content && contentId && !sessionStorage.getItem(visitKey)) {
    sessionStorage.setItem(visitKey, "1");
    content.metrics.visits += 1;
    upsert(content);
  }
  const events = getSessionEvents(contentId);
  document.querySelector("#app").innerHTML = `<section class="panel landing"><div class="landing-head"><span class="badge dark">她开练 · 场景训练入口</span><h1>${esc(sceneData?.contentTheme || "训练场景已带入")}</h1><p>当前入口继承内容场景；本站记录仅是本机模拟，不是小红书官方数据。</p></div><div class="landing-body">${!content ? `<div class="notice"><strong>当前设备没有找到原草稿</strong><p>链接参数仍可用于体验，但这台设备不会产生可回查的内容归因记录。</p></div>` : ""}<div class="offer"><span class="badge">${esc(content?.priceLabel || "免费体验")}</span><h2>${esc(content?.offerTitle || "领取这次训练清单")}</h2><p class="muted">${esc(content?.offerSummary || "先从当前场景的免费训练开始。")}</p><button class="btn primary" data-training="offer" ${events.offer ? "disabled" : ""}>${events.offer ? "本次已领取" : esc(content?.ctaLabel || "免费开始这次训练")}</button><p class="field-help">当前入口不收款，点击不代表收入。</p></div><div class="training-steps"><div class="${events.offer ? "done" : "active"}"><span>1</span><strong>领取清单</strong></div><div class="${events.start ? "done" : events.offer ? "active" : ""}"><span>2</span><strong>开始训练</strong></div><div class="${events.complete ? "done" : events.start ? "active" : ""}"><span>3</span><strong>完成训练</strong></div></div><h2>继承的训练条件</h2><dl class="conditions">${[["scene_id", sceneId], ["content_id", contentId], ["source", query.get("source") || ""], ["duration", query.get("duration") ? `${query.get("duration")} 分钟` : ""], ["goal", query.get("goal") || ""]].map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl><div class="actions"><button class="btn primary" data-training="start" ${events.start ? "disabled" : ""}>${events.start ? "本次已开始" : "体验开始训练"}</button><button class="btn" data-training="complete" ${events.complete ? "disabled" : ""}>${events.complete ? "本次已完成" : "体验完成训练"}</button><a class="btn" href="./">返回工作台</a></div><p id="training-status" class="training-status" role="status">${esc(state.trainingMessage)}</p></div></section>`;
}

function updateSaveStatus(message) {
  state.saveState = message;
  document.querySelectorAll("[data-save-status]").forEach(element => { element.textContent = message; });
}

function scheduleSave() {
  updateSaveStatus("正在自动保存…");
  clearTimeout(scheduleSave.timer);
  scheduleSave.timer = setTimeout(() => {
    const saved = upsert(state.content);
    updateSaveStatus(saved ? "已自动保存" : "保存失败，请复制内容备份");
  }, 450);
}

function refreshDerived() {
  if (!state.content || typeof document === "undefined") return;
  const content = state.content;
  const card = content.cards[state.cardIndex];
  const setText = (selector, value) => { const element = document.querySelector(selector); if (element) element.textContent = value; };
  setText("[data-title-count]", `${content.selectedTitle.length} 字`);
  setText("[data-body-count]", `${content.body.length} 字`);
  setText("[data-topic-count]", `${content.topics.length} 个话题`);
  if (card) {
    setText("[data-card-count]", `${card.body.length} 字`);
    setText("[data-preview-kicker]", card.kicker);
    setText("[data-preview-title]", card.title);
    setText("[data-preview-body]", card.body);
  }
  const riskPanel = document.querySelector("[data-risk-panel]");
  if (riskPanel) riskPanel.innerHTML = riskView(content);
  const checklistPanel = document.querySelector("[data-publish-checklist]");
  if (checklistPanel) checklistPanel.innerHTML = checklistView(content);
  const markPublishedButton = document.querySelector('[data-action="mark-published"]');
  if (markPublishedButton) {
    const ready = publishChecklist(content).every(item => item.complete);
    markPublishedButton.disabled = !ready;
    markPublishedButton.title = ready ? "" : "请先完成发布就绪检查";
  }
}

function refreshHistoryResults() {
  const all = records();
  const results = document.querySelector("#history-results");
  if (results) results.innerHTML = historyResultsView(all);
  const count = all.filter(content => matchesHistoryRecord(content, state.historyQuery, state.historySceneId, state.historyStatus)).length;
  const countElement = document.querySelector("[data-history-count]");
  if (countElement) countElement.textContent = String(count);
}

function bindInputs() {
  document.querySelectorAll("[data-field]").forEach(element => element.addEventListener("input", event => {
    if (!state.content) return;
    const key = event.target.dataset.field;
    const value = key === "topics" ? event.target.value.split(/[\s,#，]+/).filter(Boolean) : event.target.value;
    if (key === "selectedTitle") {
      const previous = state.content.selectedTitle;
      state.content.selectedTitle = value;
      if (state.content.cards[0]?.title === previous) state.content.cards[0].title = value;
    } else {
      state.content[key] = value;
    }
    state.content.status = state.content.status.startsWith("已人工发布") ? "已修改待重新导出" : "草稿";
    state.content.updatedAt = new Date().toISOString();
    refreshDerived();
    scheduleSave();
  }));
  document.querySelectorAll("[data-card-field]").forEach(element => element.addEventListener("input", event => {
    if (!state.content?.cards[state.cardIndex]) return;
    state.content.cards[state.cardIndex][event.target.dataset.cardField] = event.target.value;
    state.content.status = "草稿";
    state.content.updatedAt = new Date().toISOString();
    refreshDerived();
    scheduleSave();
  }));
  document.querySelector("[data-history-query]")?.addEventListener("input", event => { state.historyQuery = event.target.value; refreshHistoryResults(); });
  document.querySelector("[data-history-scene]")?.addEventListener("change", event => { state.historySceneId = event.target.value; refreshHistoryResults(); });
  document.querySelector("[data-history-status]")?.addEventListener("change", event => { state.historyStatus = event.target.value; refreshHistoryResults(); });
  document.querySelector("[data-backup-input]")?.addEventListener("change", async event => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error("备份文件超过 2 MB，请拆分后再导入");
      const imported = parseBackupText(await file.text());
      const merged = mergeContentRecords(records(), imported);
      if (!saveRecords(merged)) throw new Error("浏览器存储空间不足，导入失败");
      render();
      toast(`已合并 ${imported.length} 条备份记录，当前共 ${merged.length} 条`);
    } catch (error) {
      toast(error?.message || "备份导入失败");
    } finally {
      input.value = "";
    }
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function wrapText(context, text, maxWidth) {
  const lines = [];
  String(text).split("\n").forEach(paragraph => {
    let line = "";
    for (const char of paragraph) {
      if (context.measureText(line + char).width > maxWidth && line) { lines.push(line); line = char; } else line += char;
    }
    lines.push(line);
  });
  return lines;
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function cardBlob(content, index) {
  const card = content.cards[index];
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext("2d");
  context.fillStyle = palettes[index % palettes.length]; context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  context.fillStyle = "rgba(255,255,255,.82)"; roundedRect(context, 70, 70, 940, 1300, 54); context.fill();
  context.fillStyle = "#c76853"; context.font = '600 32px "PingFang SC", "Microsoft YaHei", sans-serif'; context.fillText(card.kicker, 130, 170);
  context.fillStyle = "#18251f"; context.font = '700 70px "PingFang SC", "Microsoft YaHei", sans-serif'; wrapText(context, card.title, 800).slice(0, 4).forEach((line, lineIndex) => context.fillText(line, 130, 310 + lineIndex * 90));
  context.fillStyle = "rgba(24,37,31,.78)"; context.font = '400 39px "PingFang SC", "Microsoft YaHei", sans-serif'; wrapText(context, card.body, 800).slice(0, 9).forEach((line, lineIndex) => context.fillText(line, 130, 730 + lineIndex * 62));
  context.strokeStyle = "rgba(24,37,31,.14)"; context.beginPath(); context.moveTo(130, 1265); context.lineTo(930, 1265); context.stroke();
  context.fillStyle = "rgba(24,37,31,.55)"; context.font = '500 27px "PingFang SC", "Microsoft YaHei", sans-serif'; context.fillText(`她开练 · ${index + 1} / ${content.cards.length}`, 130, 1320);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("图片生成失败")), "image/png"));
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let crcTable;
function crc32(bytes) {
  if (!crcTable) crcTable = Array.from({ length: 256 }, (_, index) => { let value = index; for (let bit = 0; bit < 8; bit += 1) value = (value & 1) ? 0xedb88320 ^ (value >>> 1) : value >>> 1; return value >>> 0; });
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipFiles(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  files.forEach(file => {
    const name = encoder.encode(file.name);
    const data = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data);
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true); lv.setUint16(8, 0, true); lv.setUint16(10, dosTime, true); lv.setUint16(12, dosDate, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true); lv.setUint16(28, 0, true); local.set(name, 30);
    localParts.push(local, data);
    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, dosTime, true); cv.setUint16(14, dosDate, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, name.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true); cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true); central.set(name, 46);
    centralParts.push(central);
    offset += local.length + data.length;
  });
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(4, 0, true); ev.setUint16(6, 0, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true); ev.setUint16(20, 0, true);
  return new Blob([...localParts, ...centralParts, end], { type: "application/zip" });
}

async function exportAllCards(content) {
  const files = [];
  for (let index = 0; index < content.cards.length; index += 1) {
    const blob = await cardBlob(content, index);
    files.push({ name: `${String(index + 1).padStart(2, "0")}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  download(zipFiles(files), `${content.contentId}-carousel.zip`);
  return files.length;
}

function duplicateContent(content) {
  const clone = normalizeContent(deepClone(content));
  const sceneData = scenes.find(item => item.sceneId === clone.sceneId) || scenes[0];
  clone.contentId = uid();
  clone.trainingEntry = trainingEntryFor(sceneData, clone.contentId);
  clone.body = clone.body.replace(content.trainingEntry, clone.trainingEntry);
  clone.status = "草稿"; clone.publishMethod = "manual_export"; clone.publishedAt = null;
  clone.metrics = { visits: 0, offerClicks: 0, starts: 0, completes: 0 }; clone.versions = [];
  clone.createdAt = new Date().toISOString(); clone.updatedAt = clone.createdAt;
  return clone;
}

async function runAction(button, task) {
  const previous = button?.textContent;
  if (button) button.disabled = true;
  try { await task(); } catch (error) { toast(error?.message || "操作失败，请重试"); }
  finally { if (button && document.contains(button)) { button.disabled = false; button.textContent = previous; } }
}

if (typeof document !== "undefined") {
  document.addEventListener("click", async event => {
    const nav = event.target.closest("[data-nav]");
    if (nav) { state.view = nav.dataset.nav; history.replaceState(null, "", location.pathname); render(); scrollTo(0, 0); return; }
    const sceneButton = event.target.closest("[data-scene]");
    if (sceneButton) { state.selectedSceneId = sceneButton.dataset.scene; render(); document.querySelector(`[data-scene="${state.selectedSceneId}"]`)?.focus(); return; }
    const titleOption = event.target.closest("[data-title-option]");
    if (titleOption && state.content) {
      const previous = state.content.selectedTitle;
      const next = state.content.titles[Number(titleOption.dataset.titleOption)];
      state.content.selectedTitle = next;
      if (state.content.cards[0]?.title === previous) state.content.cards[0].title = next;
      state.content.status = "草稿"; state.content.updatedAt = new Date().toISOString(); upsert(state.content); render(); document.querySelector("#selected-title")?.focus(); toast("已切换标题方案"); return;
    }
    const cardButton = event.target.closest("[data-card]");
    if (cardButton) { state.cardIndex = Number(cardButton.dataset.card); render(); document.querySelector("#card-title")?.focus(); return; }
    const cardAction = event.target.closest("[data-card-action]")?.dataset.cardAction;
    if (cardAction && state.content) {
      const cards = state.content.cards;
      if (cardAction === "previous") state.cardIndex = Math.max(0, state.cardIndex - 1);
      if (cardAction === "next") state.cardIndex = Math.min(cards.length - 1, state.cardIndex + 1);
      if (cardAction === "move-left" && state.cardIndex > 0) { state.content.cards = moveItem(cards, state.cardIndex, state.cardIndex - 1); state.cardIndex -= 1; }
      if (cardAction === "move-right" && state.cardIndex < cards.length - 1) { state.content.cards = moveItem(cards, state.cardIndex, state.cardIndex + 1); state.cardIndex += 1; }
      if (cardAction === "delete" && cards.length > 1) { cards.splice(state.cardIndex, 1); state.cardIndex = Math.min(state.cardIndex, cards.length - 1); toast("已删除卡片，草稿已自动保存"); }
      if (cardAction === "add") { cards.splice(state.cardIndex + 1, 0, { id: uid(), kicker: "新增卡片", title: "补充一个关键点", body: "写下与当前训练场景直接相关、可执行的一条信息。", footer: "感受因人而异，训练建议不是医疗诊断" }); state.cardIndex += 1; toast("已新增卡片"); }
      state.content.status = "草稿"; state.content.updatedAt = new Date().toISOString(); upsert(state.content); render(); return;
    }
    const openButton = event.target.closest("[data-open]");
    if (openButton) {
      state.content = records().find(content => content.contentId === openButton.dataset.open) || null;
      if (!state.content) return;
      state.selectedSceneId = state.content.sceneId; state.cardIndex = 0; state.view = "workbench"; render();
      setTimeout(() => document.querySelector("#editor")?.scrollIntoView({ behavior: "smooth" }), 0); return;
    }
    const duplicateButton = event.target.closest("[data-duplicate]");
    if (duplicateButton) {
      const original = records().find(content => content.contentId === duplicateButton.dataset.duplicate);
      if (!original) return;
      state.content = duplicateContent(original); state.selectedSceneId = state.content.sceneId; state.cardIndex = 0; state.view = "workbench"; upsert(state.content); render();
      setTimeout(() => document.querySelector("#editor")?.scrollIntoView({ behavior: "smooth" }), 0); toast("已复制为新的独立草稿"); return;
    }
    const restoreButton = event.target.closest("[data-restore-version]");
    if (restoreButton && state.content && restoreVersion(state.content, restoreButton.dataset.restoreVersion)) { state.cardIndex = 0; upsert(state.content); render(); toast("已恢复该版本，并保留原版本记录"); return; }
    const trainingButton = event.target.closest("[data-training]");
    if (trainingButton) {
      const query = new URLSearchParams(location.search);
      const contentId = query.get("content_id") || "";
      const eventName = trainingButton.dataset.training;
      const transition = nextTrainingEvent(getSessionEvents(contentId), eventName);
      if (!transition.allowed) { state.trainingMessage = transition.reason; renderTraining(); return; }
      setSessionEvents(contentId, transition.events);
      const content = records().find(item => item.contentId === contentId);
      if (content) { const metricKey = eventName === "offer" ? "offerClicks" : eventName === "start" ? "starts" : "completes"; content.metrics[metricKey] += 1; upsert(content); }
      state.trainingMessage = eventName === "offer" ? "已记录一次本机 CTA 意向；没有扣款，也不是小红书回传。" : eventName === "start" ? "本次体验已开始；这是本机模拟事件。" : "本次体验已完成；不代表真实 App 训练记录。";
      renderTraining(); return;
    }
    const actionButton = event.target.closest("[data-action]");
    const action = actionButton?.dataset.action;
    if (!action) return;
    if (action === "scroll-scenes") { document.querySelector("#scenes")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (action === "generate") {
      state.generating = true; render();
      try {
        await new Promise(resolve => setTimeout(resolve, 320));
        const sceneData = scenes.find(item => item.sceneId === state.selectedSceneId) || scenes[0];
        state.content = createContent(sceneData); state.cardIndex = 0; state.saveState = "已自动保存"; upsert(state.content); state.generating = false; render();
        setTimeout(() => document.querySelector("#editor")?.scrollIntoView({ behavior: "smooth" }), 0); toast("完整内容包已生成并保存");
      } catch { state.generating = false; render(); toast("生成失败，请重试；模板生成不需要 AI 密钥"); }
      return;
    }
    if (action === "export-backup") {
      const all = records();
      if (!all.length) { toast("当前没有可备份的内容记录"); return; }
      const bundle = createBackupBundle(all);
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
      download(blob, `she-kailian-backup-${new Date().toISOString().slice(0, 10)}.json`);
      toast(`已导出 ${all.length} 条本机记录；请妥善保管备份文件`);
      return;
    }
    if (action === "import-backup") { document.querySelector("[data-backup-input]")?.click(); return; }
    if (action === "reset-history-filters") {
      state.historyQuery = ""; state.historySceneId = "all"; state.historyStatus = "all"; render(); toast("筛选已清除"); return;
    }
    if (!state.content) return;
    await runAction(actionButton, async () => {
      if (action === "save-version") { saveVersion(state.content); upsert(state.content); render(); toast("版本快照已保存"); }
      if (action === "copy-title") { await copyText(state.content.selectedTitle); toast("标题复制成功"); }
      if (action === "copy-body") { await copyText(state.content.body); toast("正文复制成功"); }
      if (action === "copy-topics") { await copyText(state.content.topics.map(topic => `#${topic}`).join(" ")); toast("话题复制成功"); }
      if (action === "copy-link") { await copyText(state.content.trainingEntry); toast("训练入口复制成功"); }
      if (action === "copy") { await copyText(fullCopy(state.content)); toast("完整发布文案复制成功"); }
      if (action === "download") { download(await cardBlob(state.content, state.cardIndex), `${state.content.contentId}-${String(state.cardIndex + 1).padStart(2, "0")}.png`); state.content.status = "素材已导出"; state.content.updatedAt = new Date().toISOString(); upsert(state.content); render(); toast("当前 1080×1440 PNG 已导出"); }
      if (action === "download-all") { const count = await exportAllCards(state.content); state.content.status = "素材已导出"; state.content.updatedAt = new Date().toISOString(); upsert(state.content); render(); toast(`${count} 张 1080×1440 PNG 已打包导出`); }
      if (action === "share") {
        const blob = await cardBlob(state.content, state.cardIndex);
        const file = new File([blob], `${state.content.contentId}-${state.cardIndex + 1}.png`, { type: "image/png" });
        if (!navigator.share || (navigator.canShare && !navigator.canShare({ files: [file] }))) throw new Error("当前浏览器不支持图片系统分享，请使用 PNG 导出");
        try { await navigator.share({ files: [file], title: state.content.selectedTitle, text: fullCopy(state.content) }); state.content.status = "已交给系统分享"; state.content.updatedAt = new Date().toISOString(); upsert(state.content); render(); toast("已交给系统分享面板；不代表已经发布"); }
        catch (error) { if (error.name === "AbortError") toast("已取消分享，没有发布内容"); else throw error; }
      }
      if (action === "mark-exported") { state.content.status = "素材已导出"; state.content.updatedAt = new Date().toISOString(); upsert(state.content); render(); toast("已更新本机状态；没有向小红书发送内容"); }
      if (action === "mark-published") {
        if (publishChecklist(state.content).some(item => !item.complete)) { toast("请先完成发布就绪检查；没有向小红书发送内容"); return; }
        state.content.status = "已人工发布（本机标记）"; state.content.publishedAt = new Date().toISOString(); state.content.updatedAt = state.content.publishedAt; upsert(state.content); render(); toast("仅更新本机记录，未向小红书发起发布");
      }
    });
  });

  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CARD_WIDTH, CARD_HEIGHT, BACKUP_APP, BACKUP_VERSION, scenes, createContent, normalizeContent, trainingEntryFor, safeTrainingEntry, scanRisks, fullCopy, publishChecklist, historyStatusGroup, matchesHistoryRecord, scenePerformance, createBackupBundle, parseBackupText, mergeContentRecords, moveItem, nextTrainingEvent, crc32, zipFiles, snapshotData, restoreVersion };
}
