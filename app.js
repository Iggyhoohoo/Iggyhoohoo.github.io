const STORAGE_KEY = "she-kailian-content-v1";
const palettes = ["#e9f0ea", "#f4efe5", "#e7eef2"];

const scenes = [
  scene("first-gym-visit", "第一次去健身房", "熟悉环境并完成全身入门训练", 35, "商业健身房", ["固定器械", "哑铃"], "第一次到陌生健身房，有一点紧张", ["路线简单", "重量保守"], ["第一次去健身房，我只做这 5 件事", "健身房新手不必把所有器械都试一遍", "第一次训练，先把这份路线存下来"]),
  scene("glutes-20-min-low-quads", "20 分钟练臀，少练大腿前侧", "完成髋伸与髋外展为主的臀部训练", 20, "健身房力量区", ["臀推凳", "绳索", "髋外展机"], "时间紧，蹲类动作常感到大腿前侧更累", ["减少蹲类训练量", "保留动作控制"], ["只有 20 分钟，臀部训练可以这样排", "不想今天大腿前侧太抢戏？试试这套顺序", "20 分钟练臀清单，动作少但每组有目的"]),
  scene("shoulders-low-trap-compensation", "练肩但不想斜方肌过度代偿", "用可控重量完成侧平举与推举练习", 30, "健身房力量区", ["哑铃", "绳索"], "容易耸肩，想把动作做得更稳", ["不承诺完全无代偿", "先降重量再调整"], ["练肩总耸肩？先别急着加重量", "肩部训练想更稳，可以先看这 3 点", "今天练肩，先给动作留一点余量"]),
  scene("equipment-occupied", "健身房器械被占", "用同类动作替换完成当天训练", 40, "高峰期健身房", ["哑铃", "弹力带", "空地"], "计划内器械正在被使用", ["不等待单一器械", "保留训练目标"], ["器械被占，不用站在旁边等", "高峰期健身房的替换动作清单", "计划被打乱时，我会先守住训练目标"]),
  scene("period-normal-day", "经期但当天状态正常", "按正常状态完成可调整的全身训练", 30, "健身房或家中", ["哑铃", "自重"], "经期当天精神和体感正常", ["根据当天感受调整", "不包装成医疗建议"], ["经期状态正常，训练可以这样留余量", "今天不是必须躺平，也不用硬撑", "经期训练，我只看当天这几个信号"]),
  scene("return-after-week-off", "休息一周后恢复训练", "用较低总量重新建立训练节奏", 35, "健身房", ["固定器械", "哑铃"], "休息一周，身体无明显异常", ["降低总量", "不追补缺席训练"], ["休息一周后，第一练别急着补课", "恢复训练先做减法", "停练一周，我会把第一天这样排"])
];

function scene(sceneId, contentTheme, trainingGoal, durationMinutes, environment, equipment, todayState, specialRequirements, titles) {
  return { sceneId, contentTheme, trainingGoal, durationMinutes, environment, equipment, todayState, specialRequirements, titles };
}

let state = { view: "workbench", selectedSceneId: scenes[0].sceneId, content: null, cardIndex: 0 };

function records() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; } }
function saveRecords(next) { localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, 80))); }
function upsert(content) { const next = [content, ...records().filter(item => item.contentId !== content.contentId)]; saveRecords(next); }
function id() { return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
function esc(value = "") { return String(value).replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char])); }
function toast(message) { const el = document.querySelector("#toast"); el.textContent = message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2800); }

function createContent(s) {
  const contentId = id();
  const trainingEntry = new URL(location.href);
  trainingEntry.search = "";
  trainingEntry.hash = "";
  [["view","training"],["scene_id",s.sceneId],["source","xhs_content_workbench"],["content_id",contentId],["duration",String(s.durationMinutes)],["goal",s.trainingGoal]].forEach(([k,v]) => trainingEntry.searchParams.set(k,v));
  const cards = [
    [ `${s.durationMinutes} 分钟 · 可直接照做`, s.contentTheme, `目标：${s.trainingGoal}。今天不用把所有动作都做完。` ],
    [ "先定边界", "今天练什么，也要知道不练什么", `状态：${s.todayState}\n环境：${s.environment}` ],
    [ "01 · 热身", "先用一小段时间检查状态", "做 5–8 分钟低强度热身，再用轻重量完成第一组。明显疼痛或异常不适时停止。" ],
    [ "02 · 主训练", "动作少一点，每组更有目的", `${s.equipment.slice(0,2).join(" / ")}优先；选择能稳定完成 8–12 次的重量。` ],
    [ "03 · 继续完成", "后半程保持余量", "完成 2–3 个主动作，每个 2–3 组；组间休息 45–90 秒。" ],
    [ "动作提示", "三个不靠硬扛的检查点", "• 呼吸顺畅\n• 动作范围可控\n• 最后两次变慢，但不用牺牲动作" ],
    [ "备用方案", "器械变化也能继续", `${s.specialRequirements.join("；")}。打开她开练，入口会继承今天的场景条件。` ]
  ].map(([kicker,title,body]) => ({id:id(),kicker,title,body,footer:"感受因人而异，训练建议不是医疗诊断"}));
  const body = `${s.contentTheme}\n\n今天的目标：${s.trainingGoal}。\n建议时长：${s.durationMinutes} 分钟；环境：${s.environment}。\n\n先热身，再完成 2–3 个主动作。重量以动作稳定、呼吸顺畅为准，不需要为了追次数硬撑。器械被占时，优先找同类动作，不必守着等待。\n\n训练感受因人而异。出现明显疼痛、眩晕或异常不适时停止训练，并按需寻求专业帮助。\n\n免费训练入口：${trainingEntry}`;
  return { contentId, sceneId:s.sceneId, titles:[...s.titles], selectedTitle:s.titles[0], body, topics:["她开练","女生健身","训练计划","今日训练"], cards, trainingEntry:String(trainingEntry), offerTitle:`领取「${s.contentTheme}」训练清单`, offerSummary:"先用免费训练体验承接内容兴趣，不要求填写手机号。", ctaLabel:"免费开始这次训练", priceLabel:"免费体验", updatedAt:new Date().toISOString(), metrics:{visits:0,offerClicks:0,starts:0,completes:0}, status:"草稿" };
}

function render() {
  document.querySelectorAll("[data-nav]").forEach(btn => btn.classList.toggle("active", btn.dataset.nav === state.view));
  if (new URLSearchParams(location.search).get("view") === "training") return renderTraining();
  const app = document.querySelector("#app");
  app.innerHTML = state.view === "monetize" ? monetizeView() : state.view === "history" ? historyView() : state.view === "xhs" ? xhsView() : workbenchView();
  bindInputs();
}

function workbenchView() {
  const selected = scenes.find(s => s.sceneId === state.selectedSceneId);
  return `<section class="hero"><div><span class="badge dark">无 AI 密钥也可用 · 内容先承接</span><h1>把一篇健身笔记，<br>落到一次具体训练。</h1><p>生成标题、正文和 3:4 轮播卡，再绑定带场景参数的免费训练入口。导出和系统分享可用于小红书人工发布，但不会伪装成官方接入。</p><div class="actions"><button class="btn primary" data-action="scroll-scenes">选择场景开始</button><button class="btn" data-nav="monetize">查看内容转化</button></div></div><div class="card-preview"><div class="inner"><small>20 分钟 · 可直接照做</small><h3>只有 20 分钟，臀部训练可以这样排</h3><p>先定今天的目标，再选动作和替换方案。</p><footer>她开练 · 1 / 7</footer></div></div></section>
  <section class="section" id="scenes"><div class="section-head"><div><p class="eyebrow">六个训练场景</p><h2>先选今天为什么练</h2></div></div><div class="scene-grid">${scenes.map(s => `<button class="panel scene ${selected.sceneId===s.sceneId?"selected":""}" data-scene="${s.sceneId}"><small>${s.durationMinutes} 分钟</small><h3>${esc(s.contentTheme)}</h3><p>${esc(s.environment)} · ${esc(s.equipment.slice(0,2).join(" / "))}</p></button>`).join("")}</div><div class="actions"><button class="btn primary" data-action="generate">用当前场景生成完整内容包</button></div></section>${state.content ? editorView(state.content, selected) : ""}`;
}

function editorView(c, s) {
  const card = c.cards[state.cardIndex] || c.cards[0];
  return `<section class="section" id="editor"><div class="section-head"><div><p class="eyebrow">编辑与预览</p><h2>发布前把内容改成你的版本</h2></div><span class="badge">场景：${esc(s.contentTheme)}</span></div><div class="builder"><div class="panel editor"><label class="label">最终标题</label><input class="field" data-field="selectedTitle" maxlength="60" value="${esc(c.selectedTitle)}"><label class="label">正文</label><textarea class="field" data-field="body" rows="13">${esc(c.body)}</textarea><label class="label">话题</label><input class="field" data-field="topics" value="${esc(c.topics.map(x=>`#${x}`).join(" "))}"><div class="editor-grid"><div><label class="label">内容承接标题</label><input class="field" data-field="offerTitle" value="${esc(c.offerTitle)}"></div><div><label class="label">价格标签</label><input class="field" data-field="priceLabel" value="${esc(c.priceLabel)}"></div></div><label class="label">承接说明</label><textarea class="field" data-field="offerSummary" rows="3">${esc(c.offerSummary)}</textarea><label class="label">行动按钮</label><input class="field" data-field="ctaLabel" value="${esc(c.ctaLabel)}"><div class="notice" style="margin-top:1rem">避免快速瘦身、局部减脂、医疗诊断、身材羞耻、虚构经历和收入承诺。当前入口不收款。</div><div class="actions"><button class="btn" data-action="save">保存本机草稿</button><button class="btn" data-action="copy">复制完整发布文案</button><button class="btn primary" data-action="download">导出当前 1080×1440 PNG</button><button class="btn" data-action="share">手机系统分享当前图片</button></div></div><div class="panel preview-wrap"><div class="card-preview" style="background:${palettes[state.cardIndex%palettes.length]}"><div class="inner"><small>${esc(card.kicker)}</small><h3>${esc(state.cardIndex===0?c.selectedTitle:card.title)}</h3><p>${esc(card.body)}</p><footer>她开练 · ${state.cardIndex+1} / ${c.cards.length}</footer></div></div><div class="thumbs">${c.cards.map((_,i)=>`<button class="${i===state.cardIndex?"active":""}" data-card="${i}">${i+1}</button>`).join("")}</div><p class="muted">训练入口：<a href="${esc(c.trainingEntry)}">${esc(c.trainingEntry)}</a></p></div></div></section>`;
}

function monetizeView() {
  const all=records(), visits=all.reduce((n,c)=>n+(c.metrics?.visits||0),0), clicks=all.reduce((n,c)=>n+(c.metrics?.offerClicks||0),0);
  return `<section class="section"><span class="badge">免费体验优先</span><h2>让内容先带来一个可量化的下一步。</h2><p class="muted">当前闭环是“人工发布包 → 带 content_id 的训练入口 → 免费体验 CTA → 浏览器本机转化记录”。它不冒充小红书官方回传，也不把点击当作收入。</p><div class="stats section"><div class="panel stat"><span>内容记录</span><strong>${all.length}</strong></div><div class="panel stat"><span>入口访问</span><strong>${visits}</strong></div><div class="panel stat"><span>CTA 意向</span><strong>${clicks}</strong></div><div class="panel stat"><span>意向率</span><strong>${visits?Math.round(clicks/visits*100):0}%</strong></div></div><div class="builder section"><div class="panel editor"><p class="eyebrow">当前可用</p><h2>免费场景训练承接</h2><p class="muted">内容种草 → 人工核对 → 用户在小红书 App 主动发布 → HTTPS 场景入口 → 免费训练体验。先验证哪种场景有人点击，再决定正式产品和定价。</p><button class="btn primary" data-nav="workbench">生成转化型内容</button></div><div class="panel editor"><p class="eyebrow">真实收款</p><h2>尚未配置</h2><p class="muted">需要商户主体、商品或服务说明、价格、交付和退款规则、正式支付链接。现在不会展示假收款成功。</p></div></div></section>`;
}

function historyView() {
  const all=records();
  return `<section class="section"><div class="section-head"><div><p class="eyebrow">本机历史</p><h2>草稿与转化记录</h2></div><button class="btn primary" data-nav="workbench">新建内容</button></div>${all.length?`<div class="history-grid">${all.map(c=>`<article class="panel record"><span class="badge">${esc(c.status||"草稿")}</span><h3>${esc(c.selectedTitle)}</h3><p class="muted">${esc(scenes.find(s=>s.sceneId===c.sceneId)?.contentTheme||c.sceneId)}</p><div class="mini-stats"><div><strong>${c.metrics?.visits||0}</strong><span>访问</span></div><div><strong>${c.metrics?.offerClicks||0}</strong><span>意向</span></div><div><strong>${c.metrics?.starts||0}</strong><span>开始</span></div></div><button class="btn" data-open="${c.contentId}">继续编辑</button><a class="btn primary" href="${esc(c.trainingEntry)}">打开训练入口</a></article>`).join("")}</div>`:`<div class="panel editor"><h2>还没有内容记录</h2><p class="muted">先选择一个训练场景生成内容。</p></div>`}</section>`;
}

function xhsView() {
  return `<section class="section"><span class="badge">能力边界</span><h2>现在可以用于小红书人工发布，但不是官方自动发布。</h2><div class="builder"><div class="panel editor"><p class="eyebrow">真实可用</p><h2>导出与系统分享</h2><p class="muted">导出 1080×1440 PNG、复制完整文案和训练入口；手机支持时可打开设备系统分享面板，再由你选择小红书并最终确认。</p><div class="notice">系统分享不是小红书官方 SDK，无法确认是否发布成功，也不会读取账号或 Cookie。</div></div><div class="panel editor"><p class="eyebrow">尚未接入</p><h2>小红书官方分享</h2><p class="muted">还缺企业/应用审核、官方凭证、服务端签名、公网图片地址和真机验证。不会使用私有接口、模拟登录或自动点击发布。</p></div></div></section>`;
}

function renderTraining() {
  document.querySelector(".topbar").style.display="none";
  const q=new URLSearchParams(location.search), contentId=q.get("content_id")||"", sceneId=q.get("scene_id")||"", s=scenes.find(x=>x.sceneId===sceneId), all=records(), c=all.find(x=>x.contentId===contentId);
  if(c && !sessionStorage.getItem(`visit-${contentId}`)){ sessionStorage.setItem(`visit-${contentId}`,"1"); c.metrics.visits++; upsert(c); }
  document.querySelector("#app").innerHTML=`<section class="panel landing"><div class="landing-head"><span class="badge dark">她开练 · 场景训练入口</span><h1>${esc(s?.contentTheme||"训练场景已带入")}</h1><p>站内点击会记录在当前浏览器，但不是小红书官方数据。</p></div><div class="landing-body"><div class="offer"><span class="badge">${esc(c?.priceLabel||"免费体验")}</span><h2>${esc(c?.offerTitle||"领取这次训练清单")}</h2><p class="muted">${esc(c?.offerSummary||"先从当前场景的免费训练开始。")}</p><button class="btn primary" data-training="offer">${esc(c?.ctaLabel||"免费开始这次训练")}</button><p class="muted">当前入口不收款，点击不代表收入。</p></div><h2>继承的训练条件</h2><dl class="conditions">${[["scene_id",sceneId],["content_id",contentId],["duration",q.get("duration")||""],["goal",q.get("goal")||""]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><div class="actions"><button class="btn primary" data-training="start">体验开始训练</button><button class="btn" data-training="complete">体验完成训练</button><a class="btn" href="./">返回工作台</a></div><p id="training-status" class="muted"></p></div></section>`;
}

function bindInputs(){ document.querySelectorAll("[data-field]").forEach(el=>el.addEventListener("input",e=>{ if(!state.content)return; const k=e.target.dataset.field; state.content[k]=k==="topics"?e.target.value.split(/[\s,#，]+/).filter(Boolean):e.target.value; state.content.updatedAt=new Date().toISOString(); upsert(state.content); })); }
function fullCopy(c){ return `${c.selectedTitle}\n\n${c.body}\n\n${c.topics.map(x=>`#${x}`).join(" ")}\n\n${c.offerTitle}：${c.trainingEntry}`; }
async function copyText(text){ try{await navigator.clipboard.writeText(text);}catch{const a=document.createElement("textarea");a.value=text;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();} }
function wrap(ctx,text,max){const lines=[];String(text).split("\n").forEach(p=>{let line="";for(const ch of p){if(ctx.measureText(line+ch).width>max&&line){lines.push(line);line=ch}else line+=ch}lines.push(line)});return lines;}
function cardBlob(c,index){const card=c.cards[index],canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1440;const x=canvas.getContext("2d"),bg=palettes[index%palettes.length];x.fillStyle=bg;x.fillRect(0,0,1080,1440);x.fillStyle="rgba(255,255,255,.78)";x.roundRect(70,70,940,1300,54);x.fill();x.fillStyle="#d97761";x.font="600 32px sans-serif";x.fillText(card.kicker,130,170);x.fillStyle="#18251f";x.font="700 70px sans-serif";wrap(x,index===0?c.selectedTitle:card.title,800).slice(0,4).forEach((l,i)=>x.fillText(l,130,310+i*90));x.font="400 39px sans-serif";wrap(x,card.body,800).slice(0,9).forEach((l,i)=>x.fillText(l,130,730+i*62));x.font="500 27px sans-serif";x.fillText(`她开练 · ${index+1} / ${c.cards.length}`,130,1310);return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("图片生成失败")),"image/png"));}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),500);}

document.addEventListener("click",async e=>{
  const nav=e.target.closest("[data-nav]"); if(nav){state.view=nav.dataset.nav;history.replaceState(null,"",location.pathname);render();scrollTo(0,0);return;}
  const sceneButton=e.target.closest("[data-scene]"); if(sceneButton){state.selectedSceneId=sceneButton.dataset.scene;render();return;}
  const cardButton=e.target.closest("[data-card]"); if(cardButton){state.cardIndex=Number(cardButton.dataset.card);render();return;}
  const open=e.target.closest("[data-open]"); if(open){state.content=records().find(c=>c.contentId===open.dataset.open);state.selectedSceneId=state.content.sceneId;state.cardIndex=0;state.view="workbench";render();setTimeout(()=>document.querySelector("#editor")?.scrollIntoView(),0);return;}
  const training=e.target.closest("[data-training]"); if(training){const q=new URLSearchParams(location.search),c=records().find(x=>x.contentId===q.get("content_id"));if(c){const k=training.dataset.training;c.metrics[k==="offer"?"offerClicks":k==="start"?"starts":"completes"]++;upsert(c);}document.querySelector("#training-status").textContent=training.dataset.training==="offer"?"已记录站内转化意向；这不是小红书官方回传，也没有扣款。":"体验事件已记录；不代表真实 App 训练结果。";return;}
  const action=e.target.closest("[data-action]")?.dataset.action; if(!action)return;
  if(action==="scroll-scenes"){document.querySelector("#scenes")?.scrollIntoView();return;}
  if(action==="generate"){const s=scenes.find(x=>x.sceneId===state.selectedSceneId);state.content=createContent(s);state.cardIndex=0;upsert(state.content);render();setTimeout(()=>document.querySelector("#editor")?.scrollIntoView(),0);toast("完整内容包已生成");return;}
  if(!state.content)return;
  if(action==="save"){upsert(state.content);toast("草稿已保存在当前浏览器");}
  if(action==="copy"){await copyText(fullCopy(state.content));toast("完整发布文案复制成功");}
  if(action==="download"){download(await cardBlob(state.content,state.cardIndex),`${state.content.contentId}-${state.cardIndex+1}.png`);toast("1080×1440 PNG 已导出");}
  if(action==="share"){try{const blob=await cardBlob(state.content,state.cardIndex),file=new File([blob],`${state.content.contentId}-${state.cardIndex+1}.png`,{type:"image/png"});if(!navigator.share||navigator.canShare&&!navigator.canShare({files:[file]}))throw new Error("当前浏览器不支持图片系统分享");await navigator.share({files:[file],title:state.content.selectedTitle,text:fullCopy(state.content)});toast("已交给系统分享面板；不代表已发布");}catch(err){toast(err.name==="AbortError"?"已取消分享，没有发布内容":err.message);}}
});

render();
