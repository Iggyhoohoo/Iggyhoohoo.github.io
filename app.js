const STORAGE_KEY = "she-kailian-content-v1";
const MAX_RECORDS = 80;
const MAX_VERSIONS = 12;
const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1440;
const BACKUP_APP = "she-kailian-content-workbench";
const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
const DAILY_MISSION_KEY = "she-kailian-daily-missions-v1";
const DAILY_MISSION_DAYS = 45;
const DELETED_IMPORTED_POSTS_KEY = "she-kailian-deleted-imported-posts-v1";
const IMPORTED_SCENE_ASSIGNMENTS_KEY = "she-kailian-imported-scene-assignments-v1";
const PUBLIC_SCENE_ALIASES = { "period-normal-day": "adaptive-full-body" };
const palettes = ["#e9f0ea", "#f4efe5", "#e7eef2", "#f5e8e1"];
const importedPosts = typeof window !== "undefined" && Array.isArray(window.SHE_KAILIAN_IMPORTED_POSTS)
  ? window.SHE_KAILIAN_IMPORTED_POSTS
  : typeof module !== "undefined" && module.exports
    ? require("./library-data.js")
    : [];

const scenes = [
  scene("first-gym-visit", "第一次去健身房", "熟悉环境并完成全身入门训练", 35, "商业健身房", ["固定器械", "哑铃"], "第一次到陌生健身房，有一点紧张", ["路线简单", "重量保守"], ["第一次去健身房，我只做这 5 件事", "健身房新手不必把所有器械都试一遍", "第一次训练，先把这份路线存下来"]),
  scene("glutes-20-min-low-quads", "20 分钟练臀，少练大腿前侧", "完成髋伸与髋外展为主的臀部训练", 20, "健身房力量区", ["臀推凳", "绳索", "髋外展机"], "时间紧，蹲类动作常感到大腿前侧更累", ["减少蹲类训练量", "保留动作控制"], ["只有 20 分钟，臀部训练可以这样排", "不想今天大腿前侧太抢戏？试试这套顺序", "20 分钟练臀清单，动作少但每组有目的"]),
  scene("legs-balanced-strength", "腿部均衡力量", "兼顾大腿前侧、后侧与小腿的腿部训练", 35, "健身房或家中", ["固定器械", "哑铃", "自重"], "状态正常，想完整练腿", ["同一关节模式不重复堆量", "保留 2 次余量"], ["练腿不只做深蹲，这样安排更均衡", "一套兼顾前后侧的腿部训练", "今天练腿，动作顺序可以这样排"]),
  scene("back-posture-strength", "背部基础力量", "完成下拉与水平拉为主的背部训练", 35, "健身房或家中", ["高位下拉", "绳索", "哑铃"], "想练背并保持动作稳定", ["肩膀不过度上提", "拉到可控范围"], ["背部训练先分清向下拉和向后拉", "想把背练得更稳，先排好这 5 个动作", "今天练背，不用每个动作都做到力竭"]),
  scene("shoulders-low-trap-compensation", "练肩但不想斜方肌过度代偿", "用可控重量完成侧平举与推举练习", 30, "健身房力量区", ["哑铃", "绳索"], "容易耸肩，想把动作做得更稳", ["不承诺完全无代偿", "先降重量再调整"], ["练肩总耸肩？先别急着加重量", "肩部训练想更稳，可以先看这 3 点", "今天练肩，先给动作留一点余量"]),
  scene("shoulder-strength-day", "肩部强化日", "以中束、后束、肩胛控制和肩袖稳定为主，保留少量推举", 55, "器械齐全的健身房", ["哑铃", "绳索", "长凳"], "状态正常，想完整练肩", ["限制前束和上斜方过度抢力", "中束主项优先"], ["肩日不是一直推，这 5 个位置要排清楚", "中束后束肩袖，一次肩日这样组合", "肩部强化日：主项、测试和稳定动作怎么排"]),
  scene("chest-arms-foundation", "胸臂基础训练", "用推举、屈伸和弯举完成胸臂训练", 35, "健身房或家中", ["推胸器械", "哑铃", "绳索"], "想练胸和手臂，保持动作可控", ["肩前侧不硬顶", "手腕保持中立"], ["胸臂训练不用塞满动作", "女生胸臂日可以这样排", "推、伸、弯举，一次练清胸和手臂"]),
  scene("full-body-balanced", "全身均衡训练", "用蹲、拉、推和核心完成全身训练", 35, "健身房或家中", ["固定器械", "哑铃", "自重"], "想让全身都活动到", ["覆盖主要动作模式", "不过度堆叠单一部位"], ["一套覆盖蹲拉推的全身训练", "不知道练哪里时，用这份全身清单", "全身训练不用每个部位都堆动作"]),
  scene("back-width-day", "背部展开强化日", "用纵向拉、水平拉和背阔辅助训练背阔展开与肩胛控制", 55, "器械齐全的健身房", ["高位下拉", "绳索", "哑铃"], "状态正常，想完整练背", ["不以堆背部厚度为目标", "肩膀不过度上提"], ["背日只抓 3 类动作，顺序更清楚", "纵向拉、水平拉、背阔辅助这样组合", "背部展开强化日：10 组怎么排"]),
  scene("glutes-legs-a-strength", "臀腿 A｜重臀推与单腿膝髋", "重臀推、保加利亚分腿蹲、腿弯举、髋外展和髋内收", 55, "器械齐全的健身房", ["臀推凳", "哑铃", "腿弯举机", "髋外展/内收机"], "状态正常，适合较重主项", ["单腿动作以向下蹲为主", "控制大腿前侧容量但不完全回避"], ["臀腿 A：重臀推后为什么接保加利亚", "单腿膝髋动作别再做成单腿硬拉", "臀腿 A 的 5 个动作公式"]),
  scene("glutes-legs-b-strength", "臀腿 B｜深蹲与单腿髋铰链", "中等臀推、深蹲、单腿罗马尼亚硬拉、腿弯举、髋外展和髋内收", 55, "器械齐全的健身房", ["臀推凳", "史密斯机", "哑铃", "髋外展/内收机"], "状态正常，想兼顾臀腿整体", ["单腿髋铰链以髋向后推为主", "小腿保持相对稳定"], ["臀腿 B：深蹲和单腿髋铰链怎么排", "单腿硬拉不是单腿蹲，先看小腿和髋", "臀腿 B 的 6 个动作公式"]),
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

const plannerOptions = {
  goal: [
    ["beginner", "新手全身", "熟悉器械和训练顺序"],
    ["glutes", "臀部", "髋伸、外展，不混入背部动作"],
    ["legs", "腿部", "兼顾大腿前侧与后侧"],
    ["back", "背部", "下拉、划船和肩胛控制"],
    ["shoulders", "肩部", "侧平举、推举和后束"],
    ["chest-arms", "胸臂", "推举、三头和二头"],
    ["full-body", "全身", "蹲、拉、推和核心"],
    ["return", "恢复", "停练后降低总量重启"],
    ["shoulder-day", "肩部强化", "中束、后束、肩胛和肩袖"],
    ["back-day", "背部展开", "纵向拉、水平拉和背阔辅助"],
    ["glutes-a", "臀腿 A", "重臀推＋单腿膝髋"],
    ["glutes-b", "臀腿 B", "中等臀推＋单腿髋铰链"]
  ],
  duration: [["20-30", "20–30 分钟", "时间紧，也能完成重点"], ["30-40", "30–40 分钟", "常规训练，包含热身和主项"], ["50-60", "50–60 分钟", "更完整的训练和收尾"]],
  place: [["gym", "健身房", "可以使用公共器械"], ["home", "在家", "需要更少器械"]],
  equipment: [["none", "徒手", "不依赖器械"], ["dumbbell", "哑铃/弹力带", "轻器械可用"], ["machines", "固定器械", "健身房器械可用"]],
  condition: [["normal", "状态正常", "按正常余量安排"], ["low", "今天有点累", "减少动作和组数"], ["period-normal", "经期但状态正常", "按体感保留调整空间"]]
};

const GOAL_SCENE_IDS = {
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

const exercisePlans = {
  "first-gym-visit": [
    ["低强度热身", "5–6 分钟", "慢走或单车；保持能正常说话的强度", "原地踏步", "体温与关节活动", "any"],
    ["坐姿腿举", "3 组 × 10 次", "先调座椅，再用能稳定完成的重量", "自重箱式深蹲", "腿部推蹬", "machines"],
    ["坐姿划船", "3 组 × 10 次", "肩膀放松，手肘向后带", "俯身毛巾拉背", "背部水平拉", "machines"],
    ["坐姿推胸", "2 组 × 10 次", "动作范围舒适，不锁死手肘", "斜板俯卧撑", "胸部水平推", "machines"],
    ["臀桥", "2 组 × 12 次", "脚掌踩稳，顶端不过度反弓腰", "地面臀桥", "臀部髋伸", "any"],
    ["死虫式", "2 组 × 8 次/侧", "腰背保持舒适，动作慢一点", "仰卧交替抬脚", "躯干稳定", "any"]
  ],
  "glutes-20-min-low-quads": [
    ["臀部激活", "4 分钟", "用轻松动作确认髋部活动范围", "徒手臀桥", "臀部热身", "any"],
    ["臀推", "3 组 × 10 次", "顶端停 1 秒，腰部不必过度反弓", "地面臀桥", "臀大肌 · 髋伸", "machines"],
    ["罗马尼亚硬拉", "3 组 × 10 次", "髋部向后，重量贴近腿", "徒手早安式", "臀部与大腿后侧", "dumbbell"],
    ["髋外展", "3 组 × 12 次", "动作慢一点，不借惯性弹开", "侧卧髋外展", "臀中肌 · 外展", "machines"],
    ["绳索后踢", "2 组 × 12 次/侧", "骨盆保持稳定，动作幅度不用大", "四点跪姿后抬腿", "臀大肌 · 单侧控制", "machines"],
    ["45° 髋伸", "2 组 × 12 次", "从髋部折叠和伸展，不用腰部甩动", "蛙式臀桥", "臀部收尾", "machines"]
  ],
  "legs-balanced-strength": [
    ["腿部动态热身", "5 分钟", "完成髋、膝和踝的舒适活动", "原地踏步加徒手髋铰链", "腿部热身", "any"],
    ["腿举", "3 组 × 10 次", "脚掌踩稳，膝盖沿脚尖方向移动", "自重深蹲", "大腿前侧与臀部", "machines"],
    ["罗马尼亚硬拉", "3 组 × 10 次", "髋向后，背部保持稳定", "徒手早安式", "大腿后侧", "dumbbell"],
    ["保加利亚分腿蹲", "2 组 × 8 次/侧", "先用小幅度，保持前脚踩稳", "后撤箭步蹲", "单侧腿部", "dumbbell"],
    ["坐姿腿弯举", "2 组 × 12 次", "控制回放，不让重量快速落下", "滑布腿弯举", "大腿后侧屈膝", "machines"],
    ["站姿提踵", "3 组 × 12 次", "顶端停顿，缓慢落下", "徒手提踵", "小腿", "any"]
  ],
  "back-posture-strength": [
    ["肩胛热身", "4 分钟", "缓慢完成肩胛上提、下沉与后缩", "站姿肩胛绕环", "肩胛活动", "any"],
    ["高位下拉", "3 组 × 10 次", "先让肩膀下沉，再把手肘带向身体两侧", "弹力带直臂下拉", "背阔肌 · 垂直拉", "machines"],
    ["坐姿划船", "3 组 × 10 次", "胸口保持稳定，手肘向后带", "单臂哑铃划船", "中背 · 水平拉", "machines"],
    ["胸托哑铃划船", "2 组 × 10 次", "胸口有支撑，不用腰部借力", "俯身反向划臂", "上背", "dumbbell"],
    ["绳索面拉", "2 组 × 12 次", "重量轻一点，手肘走舒适路径", "俯卧 W 抬手", "后肩与肩胛控制", "machines"],
    ["直臂下压", "2 组 × 12 次", "手臂微屈，用背部带动到身体两侧", "弹力带直臂下拉", "背阔肌收尾", "machines"]
  ],
  "shoulders-low-trap-compensation": [
    ["靠墙滑手", "2 组 × 8 次", "先感受肩胛自然转动", "站姿肩胛绕环", "肩胛热身", "any"],
    ["哑铃侧平举", "3 组 × 12 次", "降重量，手臂抬到舒适范围", "徒手侧平举停顿", "三角肌中束", "dumbbell"],
    ["坐姿推肩", "3 组 × 10 次", "保持呼吸，不用追求完全伸直", "半跪姿单臂推举", "三角肌前束", "machines"],
    ["反向飞鸟", "3 组 × 12 次", "胸口有支撑时更容易稳定", "俯身徒手反向飞鸟", "三角肌后束", "machines"],
    ["单臂绳索侧平举", "2 组 × 12 次/侧", "让手臂走舒适路径，不用耸肩硬抬", "侧卧侧平举", "中束单侧控制", "machines"],
    ["轻重量 Y 举", "2 组 × 10 次", "幅度以肩部舒适为准", "俯卧 Y 抬手", "肩胛上回旋", "dumbbell"]
  ],
  "chest-arms-foundation": [
    ["上肢动态热身", "4 分钟", "活动肩肘腕，先做一组轻重量", "墙面俯卧撑", "上肢热身", "any"],
    ["坐姿推胸", "3 组 × 10 次", "肩胛贴稳靠背，手腕保持中立", "斜板俯卧撑", "胸部", "machines"],
    ["上斜哑铃卧推", "3 组 × 10 次", "下放到肩部舒适的位置", "跪姿俯卧撑", "上胸与肱三头肌", "dumbbell"],
    ["绳索夹胸", "2 组 × 12 次", "手肘微屈，动作范围可控", "仰卧徒手合掌推压", "胸部内收", "machines"],
    ["绳索下压", "2 组 × 12 次", "上臂稳定在身体两侧", "窄距斜板俯卧撑", "肱三头肌", "machines"],
    ["哑铃弯举", "2 组 × 12 次", "手肘不向前跑，控制回放", "水瓶弯举", "肱二头肌", "dumbbell"]
  ],
  "full-body-balanced": [
    ["全身动态热身", "5 分钟", "用低强度活动检查今天的状态", "原地踏步与关节活动", "全身热身", "any"],
    ["腿举", "3 组 × 10 次", "脚掌踩稳，动作范围保持舒适", "自重深蹲", "下肢推", "machines"],
    ["罗马尼亚硬拉", "3 组 × 10 次", "髋向后，重量贴近腿", "徒手早安式", "髋伸", "dumbbell"],
    ["坐姿划船", "3 组 × 10 次", "肩膀放松，手肘向后带", "单臂哑铃划船", "上肢拉", "machines"],
    ["坐姿推胸", "2 组 × 10 次", "手腕保持中立，不锁死手肘", "斜板俯卧撑", "上肢推", "machines"],
    ["死虫式", "2 组 × 8 次/侧", "保持顺畅呼吸，动作慢一点", "仰卧交替抬脚", "躯干稳定", "any"]
  ],
  "equipment-occupied": [
    ["动态热身", "5 分钟", "先完成关节活动，不守着器械等", "原地活动", "全身热身", "any"],
    ["哑铃罗马尼亚硬拉", "3 组 × 10 次", "用髋伸替代被占用的后侧链器械", "徒手早安式", "髋伸", "dumbbell"],
    ["单臂哑铃划船", "3 组 × 10 次/侧", "用长凳或固定支撑稳定身体", "弹力带划船", "上肢拉", "dumbbell"],
    ["哑铃地板卧推", "3 组 × 10 次", "地面限制动作范围，保持手腕中立", "斜板俯卧撑", "上肢推", "dumbbell"]
  ],
  "period-normal-day": [
    ["轻松热身", "5–8 分钟", "边活动边确认今天的真实体感", "原地慢走", "全身热身", "any"],
    ["箱式深蹲", "2 组 × 10 次", "选择舒服的幅度和重量", "坐站练习", "下肢推", "dumbbell"],
    ["哑铃划船", "2 组 × 10 次/侧", "呼吸顺畅，不憋气硬撑", "弹力带划船", "上肢拉", "dumbbell"],
    ["臀桥", "2 组 × 12 次", "动作可控即可，不追求灼烧感", "髋部活动", "髋伸", "any"]
  ],
  "return-after-week-off": [
    ["低强度热身", "6 分钟", "用熟悉动作重新检查状态", "慢走加动态活动", "全身热身", "any"],
    ["腿举", "2 组 × 10 次", "使用停练前更轻的重量", "箱式深蹲", "下肢推", "machines"],
    ["坐姿划船", "2 组 × 10 次", "每组留出 2–3 次余量", "单臂哑铃划船", "上肢拉", "machines"],
    ["坐姿推胸", "2 组 × 10 次", "总量先减，不补缺席训练", "斜板俯卧撑", "上肢推", "machines"],
    ["臀桥", "2 组 × 10 次", "用熟悉幅度完成，不追求力竭", "地面臀桥", "髋伸", "any"],
    ["死虫式", "2 组 × 6 次/侧", "保持呼吸和躯干稳定", "仰卧交替抬脚", "躯干稳定", "any"]
  ],
  "shoulder-strength-day": [
    ["单臂绳索侧平举", "4 组 × 10–15 次/侧", "肩膀保持放松，手臂沿身体侧面抬到舒适高度", "哑铃侧平举", "中束主动作", "machines"],
    ["哑铃侧平举", "2 组 × 15–20 次（可选测试）", "只在主动作后仍能稳定控制时保留，不为完成次数耸肩", "取消测试组", "中束测试", "dumbbell"],
    ["胸托后束划船", "3 组 × 10–15 次", "胸口贴稳长凳，手肘向外打开，不把动作做成低肘背阔划船", "反向蝴蝶机飞鸟", "后束", "dumbbell"],
    ["绳索面拉外旋", "2 组 × 12–15 次", "拉向眉眼高度后让前臂转到接近竖直，重量保持轻", "轻重量 W 字上举", "肩胛/肩袖复合", "machines"],
    ["哑铃推肩", "2 组 × 8–12 次", "前臂保持接近竖直，保留余量，不用腰部后仰换取高度", "单臂绳索向上推举", "整体推举", "dumbbell"]
  ],
  "back-width-day": [
    ["高位下拉", "4 组 × 8–12 次", "先让肩胛下沉，再把手肘带向身体两侧，躯干不过度后仰", "单臂高位下拉", "纵向拉", "machines"],
    ["胸托哑铃划船", "4 组 × 8–12 次", "胸口保持支撑，手肘约 45° 向后，不用腰部借力", "坐姿划船", "水平拉", "dumbbell"],
    ["绳索直臂下压", "2 组 × 12–15 次", "肘角基本固定，肩关节带动绳索从头前划向大腿", "站姿绳索 Pullover", "背阔辅助", "machines"]
  ],
  "glutes-legs-a-strength": [
    ["杠铃臀推", "4 组 × 6–8 次", "脚掌踩稳，顶端躯干与大腿接近水平，不用腰部继续反弓", "中等负重臀推", "重臀推", "machines"],
    ["保加利亚分腿蹲", "3 组 × 8–10 次/侧", "身体主要向下移动，前膝明显弯曲；后脚只负责支撑", "反向弓步", "单腿膝髋", "dumbbell"],
    ["跪姿单腿弯举", "3 组 × 10–12 次/侧", "髋保持稳定，用膝屈把脚跟带向臀部", "滑垫腿弯举", "腘绳肌", "machines"],
    ["坐姿髋外展", "3 组 × 12–20 次", "垫片在膝外侧，双膝向外打开后控制回位", "站姿绳索髋外展", "臀中肌/侧臀", "machines"],
    ["坐姿髋内收", "3 组 × 12–15 次", "垫片在膝内侧，双腿向中间合拢后缓慢回位", "哥本哈根侧桥", "内收肌", "machines"]
  ],
  "glutes-legs-b-strength": [
    ["杠铃臀推", "3 组 × 10–12 次", "使用中等重量，顶端停顿但不追求腰部过度反弓", "地面臀桥", "中等臀推", "machines"],
    ["史密斯臀主导深蹲", "3 组 × 8–10 次", "双脚略放在杠铃前方，髋膝一起屈曲，保持脚掌踩稳", "哑铃杯式深蹲", "深蹲", "machines"],
    ["单腿罗马尼亚硬拉", "3 组 × 8–10 次/侧", "屁股主要向后推，支撑腿小腿基本稳定；不要主动向下蹲", "扶支撑单腿硬拉", "单腿髋铰链", "dumbbell"],
    ["滑垫腿弯举", "3 组 × 8–12 次", "臀部抬起，用脚跟把滑垫拉向身体，控制伸直", "臀桥走步腿弯举", "腘绳肌", "any"],
    ["站姿绳索髋外展", "3 组 × 12–15 次/侧", "脚尖朝前，腿向身体侧面打开，不把动作做成后踢", "坐姿髋外展", "臀中肌/侧臀", "machines"],
    ["坐姿髋内收", "3 组 × 12–15 次", "垫片在膝内侧，控制双腿向中间合拢和回位", "侧向弓步", "内收肌", "machines"]
  ]
};

const verifiedMovementSheets = [
  ["./assets/training/verified/shoulder-lateral-rear-a.png", 2, 2, [["哑铃侧平举"], ["单臂绳索侧平举"], ["杠铃提拉"], ["反向蝴蝶机飞鸟"]]],
  ["./assets/training/verified/shoulder-rear-scap-b.png", 2, 2, [["胸托后束划船"], ["绳索面拉"], ["绳索 Y 字上举"], ["俯卧 Y 字上举"]]],
  ["./assets/training/verified/shoulder-stability-c.png", 2, 2, [["肩胛俯卧撑"], ["肩胛引体"], ["单臂绳索外旋"], ["轻重量 W 字上举"]]],
  ["./assets/training/verified/shoulder-press-cuff-d.png", 2, 2, [["哑铃推肩"], ["杠铃实力推"], ["单臂绳索向上推举"], ["绳索面拉外旋"]]],
  ["./assets/training/verified/back-vertical-a.png", 2, 2, [["高位下拉"], ["单臂高位下拉"], ["引体向上"], ["反手引体向上"]]],
  ["./assets/training/verified/back-rows-b.png", 2, 2, [["坐姿划船"], [], ["支撑式单臂哑铃划船"], ["胸托哑铃划船"]]],
  ["./assets/training/verified/single-arm-cable-row.png", 1, 1, [["单臂绳索划船"]]],
  ["./assets/training/verified/back-accessory-c.png", 2, 2, [["澳式引体"], ["直杆直臂下压"], ["绳索仰卧拉过头"], ["绳索直臂下压", "站姿绳索 Pullover"]]],
  ["./assets/training/verified/glutes-hinge-a.png", 2, 2, [["杠铃臀推"], ["绳索后踢"], ["哑铃罗马尼亚硬拉"], ["单腿罗马尼亚硬拉"]]],
  ["./assets/training/verified/glutes-unilateral-b.png", 2, 2, [["保加利亚分腿蹲"], ["史密斯臀主导深蹲", "史密斯深蹲"], ["史密斯反向弓步"], ["台阶登阶（中等高度）"]]],
  ["./assets/training/verified/glutes-abduction-adduction-c.png", 2, 2, [["坐姿髋外展"], ["站姿绳索髋外展"], ["侧向台阶下蹲"], ["坐姿髋内收"]]],
  ["./assets/training/verified/hamstrings-d.png", 2, 2, [["跪姿单腿弯举"], ["直腿硬拉"], ["滑垫腿弯举"], ["臀桥走步腿弯举"]]],
  ["./assets/training/verified/adductors-e.png", 2, 2, [["史密斯宽距深蹲"], ["侧向弓步"], ["哥萨克深蹲"], ["哥本哈根侧桥"]]],
  ["./assets/training/verified/calves-single-leg-f.png", 2, 2, [["站姿提踵"], ["坐姿提踵"], ["反向弓步"], ["扶支撑单腿蹲"]]]
];

const verifiedAssetByName = Object.fromEntries(verifiedMovementSheets.flatMap(([image, columns, rows, cells]) => cells.flatMap((names, index) => names.map(name => [name, { image, columns, rows, index }]))));
const sceneGoalById = Object.fromEntries(Object.entries(GOAL_SCENE_IDS).map(([goal, sceneId]) => [sceneId, goal]));

function movementEquipment(name, requirement) {
  if (/臀推/.test(name)) return "长凳＋负重";
  if (/哑铃/.test(name)) return "哑铃/轻器械";
  if (/绳索|高位|坐姿|史密斯|弯举|髋外展|髋内收/.test(name) || requirement === "machines") return "固定器械/绳索";
  return requirement === "dumbbell" ? "哑铃/轻器械" : "徒手或低强度器械";
}

function movementIntro(name, focus, pattern) {
  return `${name}属于${pattern}，主要用于${focus}。图片只用于核对姿势与器械方向，不代表只有该部位参与。`;
}

function answersForMovement(sceneId, requirement) {
  const sceneData = scenes.find(item => item.sceneId === sceneId) || scenes[0];
  return {
    goal: sceneGoalById[sceneId] || "full-body",
    duration: sceneData.durationMinutes <= 30 ? "20-30" : sceneData.durationMinutes <= 40 ? "30-40" : "50-60",
    place: sceneData.environment === "在家" ? "home" : "gym",
    equipment: requirement === "machines" ? "machines" : requirement === "dumbbell" ? "dumbbell" : "none",
    condition: sceneId === "period-normal-day" ? "period-normal" : sceneId === "return-after-week-off" ? "low" : "normal"
  };
}

function movementSpec(name, group, pattern, focus, prescription, cue, alternative, requirement, primarySceneId) {
  return { name, group, pattern, focus, prescription, cue, alternative, requirement, primarySceneId };
}

const enhancedMovementSpecs = [
  movementSpec("哑铃侧平举", "肩部", "中束", "三角肌中束与动作控制", "3 组 × 12–15 次", "肩膀放松，手臂沿身体侧面抬到舒适高度，不转成推举", "单臂绳索侧平举", "dumbbell", "shoulder-strength-day"),
  movementSpec("单臂绳索侧平举", "肩部", "中束", "三角肌中束与单侧控制", "4 组 × 10–15 次/侧", "低位绳索从身体对侧牵拉，手臂向正侧面抬起", "哑铃侧平举", "machines", "shoulder-strength-day"),
  movementSpec("杠铃提拉", "肩部", "中束", "中束与上肢整体协同", "3 组 × 10–12 次", "采用宽握，手肘不要硬抬超过肩线，肩部不舒服时换侧平举", "哑铃侧平举", "dumbbell", "shoulder-strength-day"),
  movementSpec("反向蝴蝶机飞鸟", "肩部", "后束", "三角肌后束", "3 组 × 12–15 次", "面对胸垫，手臂向身体两侧打开，不把器械做成胸推", "胸托后束划船", "machines", "shoulder-strength-day"),
  movementSpec("胸托后束划船", "肩部", "后束", "三角肌后束与肩胛控制", "3 组 × 10–15 次", "胸口贴稳长凳，手肘明显向外打开；不要贴身拉向髋部", "反向蝴蝶机飞鸟", "dumbbell", "shoulder-strength-day"),
  movementSpec("绳索面拉", "肩部", "后束/肩胛", "后束与肩胛控制", "2–3 组 × 12–15 次", "绳索拉向眉眼高度，双手分开到太阳穴两侧", "轻重量 W 字上举", "machines", "shoulder-strength-day"),
  movementSpec("绳索 Y 字上举", "肩部", "肩胛控制", "肩胛上回旋", "2 组 × 10–15 次", "从双侧低位绳索向斜上方举成 Y，不转成侧平举", "俯卧 Y 字上举", "machines", "shoulder-strength-day"),
  movementSpec("俯卧 Y 字上举", "肩部", "肩胛控制", "肩胛上回旋与下斜方控制", "2 组 × 10–12 次", "胸口贴住斜凳，轻重量向斜上方举成 Y", "绳索 Y 字上举", "dumbbell", "shoulder-strength-day"),
  movementSpec("肩胛俯卧撑", "肩部", "肩胛控制", "肩胛前伸与回收", "2 组 × 8–12 次", "保持肘关节伸直，只让肩胛骨带动胸廓靠近和远离地面", "墙面肩胛俯卧撑", "any", "shoulder-strength-day"),
  movementSpec("肩胛引体", "肩部", "肩胛控制", "肩胛下沉控制", "2 组 × 6–10 次", "悬垂时肘关节保持伸直，只用肩胛下沉把身体抬高少量", "弹力带肩胛下拉", "any", "shoulder-strength-day"),
  movementSpec("单臂绳索外旋", "肩部", "肩袖稳定", "肩袖外旋控制", "2 组 × 12–15 次/侧", "手肘弯曲 90° 并贴近身体，前臂向外旋转；不要做成划船", "弹力带外旋", "machines", "shoulder-strength-day"),
  movementSpec("绳索面拉外旋", "肩部", "肩胛/肩袖复合", "后束、肩胛与肩袖", "2 组 × 12–15 次", "先拉向眉眼高度，再让前臂转到接近竖直的门框位置", "轻重量 W 字上举", "machines", "shoulder-strength-day"),
  movementSpec("轻重量 W 字上举", "肩部", "肩袖稳定", "肩袖与肩胛控制", "2 组 × 10–15 次", "胸口有支撑，手肘弯曲形成 W，只用很轻重量", "单臂绳索外旋", "dumbbell", "shoulder-strength-day"),
  movementSpec("哑铃推肩", "肩部", "整体推举", "肩部整体推举", "2 组 × 8–12 次", "前臂接近竖直，向上推举；不要把动作做成坐姿胸推", "单臂绳索向上推举", "dumbbell", "shoulder-strength-day"),
  movementSpec("杠铃实力推", "肩部", "整体推举", "肩部整体推举", "2–3 组 × 6–10 次", "膝盖保持伸直，杠铃从上胸垂直推过头顶，不借腿弹起", "哑铃推肩", "dumbbell", "shoulder-strength-day"),
  movementSpec("单臂绳索向上推举", "肩部", "整体推举", "肩部与肩胛上回旋", "2 组 × 10–12 次/侧", "半跪姿保持躯干稳定，从肩前向上推，不向后划", "哑铃推肩", "machines", "shoulder-strength-day"),

  movementSpec("高位下拉", "背部", "纵向拉", "背阔展开与肩胛下沉", "4 组 × 8–12 次", "躯干近乎直立，手肘向下走，横杆拉向上胸", "单臂高位下拉", "machines", "back-width-day"),
  movementSpec("单臂高位下拉", "背部", "纵向拉", "单侧背阔与肩胛控制", "3 组 × 10–12 次/侧", "高位把手向同侧髋部方向拉，避免转成水平划船", "高位下拉", "machines", "back-width-day"),
  movementSpec("引体向上", "背部", "纵向拉", "背阔与上肢拉力", "3 组 × 4–8 次", "正握悬垂后让手肘向身体两侧下行，避免踢腿借力", "高位下拉", "any", "back-width-day"),
  movementSpec("反手引体向上", "背部", "纵向拉", "背阔与肘屈协同", "3 组 × 4–8 次", "反握与肩同宽，身体保持稳定，不用摆动换高度", "反手高位下拉", "any", "back-width-day"),
  movementSpec("坐姿划船", "背部", "水平拉", "背阔与中背衔接", "4 组 × 8–12 次", "脚掌踩稳，手柄拉向下肋，躯干不过度前后摇摆", "单臂绳索划船", "machines", "back-width-day"),
  movementSpec("单臂绳索划船", "背部", "水平拉", "单侧背阔与肩胛控制", "3 组 × 10–12 次/侧", "只用一只手握单柄，手肘水平向后拉向下肋", "支撑式单臂哑铃划船", "machines", "back-width-day"),
  movementSpec("支撑式单臂哑铃划船", "背部", "水平拉", "单侧背阔与躯干稳定", "3 组 × 8–12 次/侧", "一手一膝支撑长凳，哑铃沿身体拉向髋部", "单臂绳索划船", "dumbbell", "back-width-day"),
  movementSpec("胸托哑铃划船", "背部", "水平拉", "背阔与中背衔接", "4 组 × 8–12 次", "胸口贴稳斜凳，手肘约 45° 拉向下肋", "坐姿划船", "dumbbell", "back-width-day"),
  movementSpec("澳式引体", "背部", "水平拉", "水平拉与躯干稳定", "3 组 × 8–12 次", "身体保持直线，胸口拉向固定横杆；不是俯卧撑", "坐姿划船", "any", "back-width-day"),
  movementSpec("直杆直臂下压", "背部", "背阔辅助", "背阔与肩关节伸展", "2 组 × 12–15 次", "肘角基本固定，用肩关节把直杆从头前划向大腿", "绳索直臂下压", "machines", "back-width-day"),
  movementSpec("绳索直臂下压", "背部", "背阔辅助", "背阔与肩关节伸展", "2 组 × 12–15 次", "双手握绳，手臂接近伸直，从头前划向大腿两侧", "直杆直臂下压", "machines", "back-width-day"),
  movementSpec("绳索仰卧拉过头", "背部", "背阔辅助", "背阔拉长位控制", "2 组 × 10–15 次", "头靠近低位绳索，仰卧从头后把绳索拉到胸口上方", "站姿绳索 Pullover", "machines", "back-width-day"),
  movementSpec("站姿绳索 Pullover", "背部", "背阔辅助", "背阔与肩关节伸展", "2 组 × 12–15 次", "躯干稳定，手臂接近伸直，从头前以弧线拉到大腿", "绳索直臂下压", "machines", "back-width-day"),

  movementSpec("杠铃臀推", "臀腿", "臀大肌缩短位", "臀大肌髋伸", "3–4 组 × 6–12 次", "上背靠凳、杠铃在髋褶，顶端躯干与大腿接近水平", "地面臀桥", "machines", "glutes-legs-a-strength"),
  movementSpec("绳索后踢", "臀腿", "臀大肌缩短位", "臀大肌单侧髋伸", "3 组 × 12–15 次/侧", "脚踝连接低位绳索，腿向正后方伸展；不要向侧面抬", "四点跪姿后抬腿", "machines", "glutes-legs-a-strength"),
  movementSpec("哑铃罗马尼亚硬拉", "臀腿", "双腿髋铰链", "臀大肌与腘绳肌拉长位", "3 组 × 8–12 次", "屁股向后推、哑铃贴腿、小腿近乎竖直；不要向下蹲", "徒手早安式", "dumbbell", "glutes-legs-b-strength"),
  movementSpec("单腿罗马尼亚硬拉", "臀腿", "单腿髋铰链", "臀大肌、臀中肌与单腿稳定", "3 组 × 8–10 次/侧", "屁股向后推，自由腿向后延伸，支撑腿小腿基本稳定", "扶支撑单腿硬拉", "dumbbell", "glutes-legs-b-strength"),
  movementSpec("保加利亚分腿蹲", "臀腿", "单腿膝髋", "臀腿整体与单腿力量", "3 组 × 8–10 次/侧", "身体主要向下蹲，前膝明显弯曲，后脚只作支撑", "反向弓步", "dumbbell", "glutes-legs-a-strength"),
  movementSpec("史密斯臀主导深蹲", "臀腿", "深蹲", "臀大肌与腿部整体", "3 组 × 8–10 次", "双脚略放在杠铃前方，髋膝一起弯曲，脚掌保持稳定", "哑铃杯式深蹲", "machines", "glutes-legs-b-strength"),
  movementSpec("史密斯深蹲", "臀腿", "腿部整体", "臀腿整体", "3 组 × 8–12 次", "采用中等站距，膝盖沿脚尖方向弯曲，保持全脚掌受力", "哑铃杯式深蹲", "machines", "glutes-legs-b-strength"),
  movementSpec("史密斯反向弓步", "臀腿", "单腿膝髋", "臀腿整体与单腿力量", "3 组 × 8–10 次/侧", "前脚保持原位，后脚向后落地并下沉，不把后脚放在长凳上", "反向弓步", "machines", "glutes-legs-a-strength"),
  movementSpec("台阶登阶（中等高度）", "臀腿", "单腿膝髋", "臀腿整体与单腿力量", "3 组 × 8–10 次/侧", "工作脚完整踩在中等高度台面，主动站起，不用后脚蹬地", "反向弓步", "dumbbell", "glutes-legs-a-strength"),
  movementSpec("坐姿髋外展", "臀腿", "髋外展", "臀中肌与侧臀", "3 组 × 12–20 次", "垫片在膝外侧，双膝向外打开后控制回位", "站姿绳索髋外展", "machines", "glutes-legs-a-strength"),
  movementSpec("站姿绳索髋外展", "臀腿", "髋外展", "臀中肌与单腿稳定", "3 组 × 12–15 次/侧", "脚踝连接低位绳索，腿向正侧面抬起；不要向后踢", "坐姿髋外展", "machines", "glutes-legs-b-strength"),
  movementSpec("侧向台阶下蹲", "臀腿", "单腿膝髋", "臀中肌与单腿控制", "3 组 × 8–12 次/侧", "一脚留在矮台上，支撑腿屈膝，另一侧脚跟向地面靠近", "扶支撑单腿蹲", "any", "glutes-legs-b-strength"),
  movementSpec("跪姿单腿弯举", "臀腿", "膝屈", "腘绳肌", "3 组 × 10–12 次/侧", "膝部和髋部保持在垫上，用脚跟把滚垫卷向臀部", "滑垫腿弯举", "machines", "glutes-legs-a-strength"),
  movementSpec("直腿硬拉", "臀腿", "双腿髋铰链", "腘绳肌与臀大肌拉长位", "3 组 × 8–12 次", "膝盖保持微屈但比 RDL 更直，髋向后推，不锁死膝盖", "哑铃罗马尼亚硬拉", "dumbbell", "glutes-legs-b-strength"),
  movementSpec("滑垫腿弯举", "臀腿", "膝屈", "腘绳肌", "3 组 × 8–12 次", "仰卧抬髋，双脚跟踩滑垫，把脚跟拉向臀部再控制伸直", "臀桥走步腿弯举", "any", "glutes-legs-b-strength"),
  movementSpec("臀桥走步腿弯举", "臀腿", "膝屈", "腘绳肌与髋伸稳定", "3 组 × 6–10 步", "保持臀桥，用脚跟小步向外走再走回，不让骨盆落地", "滑垫腿弯举", "any", "glutes-legs-b-strength"),
  movementSpec("坐姿髋内收", "臀腿", "髋内收", "大腿内收肌", "3 组 × 12–15 次", "垫片在膝内侧，双腿向中间合拢后缓慢回位", "哥本哈根侧桥", "machines", "glutes-legs-a-strength"),
  movementSpec("史密斯宽距深蹲", "臀腿", "髋内收/深蹲", "内收肌与臀腿整体", "3 组 × 8–12 次", "双脚宽于肩、脚尖略外，膝盖沿脚尖方向下蹲", "侧向弓步", "machines", "glutes-legs-b-strength"),
  movementSpec("侧向弓步", "臀腿", "髋内收/单腿膝髋", "内收肌与臀腿整体", "3 组 × 8–10 次/侧", "向侧面迈步，工作腿屈膝坐髋，另一腿保持伸直", "哥萨克深蹲", "dumbbell", "glutes-legs-b-strength"),
  movementSpec("哥萨克深蹲", "臀腿", "髋内收/深蹲", "内收肌、髋部活动与单腿控制", "3 组 × 6–10 次/侧", "宽站距向一侧深蹲，另一腿伸直且脚尖可抬起", "侧向弓步", "any", "glutes-legs-b-strength"),
  movementSpec("哥本哈根侧桥", "臀腿", "髋内收/侧桥", "内收肌与躯干稳定", "2–3 组 × 20–30 秒/侧", "上侧腿搭在长凳，下侧腿离地，身体保持侧桥直线", "坐姿髋内收", "any", "glutes-legs-a-strength"),
  movementSpec("反向弓步", "臀腿", "单腿膝髋", "臀腿整体与单腿力量", "3 组 × 8–10 次/侧", "前脚留在原位，后脚向后迈并下沉，前膝明显弯曲", "保加利亚分腿蹲", "dumbbell", "glutes-legs-a-strength"),
  movementSpec("站姿提踵", "臀腿", "小腿", "腓肠肌", "3 组 × 10–15 次", "膝盖保持伸直，前脚掌踩稳，脚跟抬高后缓慢落下", "徒手提踵", "machines", "glutes-legs-b-strength"),
  movementSpec("坐姿提踵", "臀腿", "小腿", "比目鱼肌", "3 组 × 12–20 次", "膝盖弯曲约 90°，垫片压在大腿，脚跟完成抬起和回落", "坐姿负重提踵", "machines", "glutes-legs-b-strength"),
  movementSpec("扶支撑单腿蹲", "臀腿", "单腿膝髋", "单腿力量与稳定", "3 组 × 6–10 次/侧", "一手扶固定支撑，支撑腿主动屈膝下蹲，自由腿向前伸", "侧向台阶下蹲", "any", "glutes-legs-b-strength")
];

function formulaSlot(role, sets, defaultName, options) {
  return { role, sets, defaultName, options };
}

const trainingDayFormulas = [
  {
    id: "shoulder-day",
    title: "肩日",
    sceneId: "shoulder-strength-day",
    goal: "shoulder-day",
    formula: "中束主动作 1 个×4组＋中束测试 0–1 个×2组＋后束 1 个×3组＋肩胛/肩袖复合动作 1 个×2组＋推举 1 个×2组",
    note: "中束、后束、肩胛控制和肩袖稳定优先，限制前束、上斜方与手臂过度参与。",
    slots: [
      formulaSlot("中束主动作", "4 组", "单臂绳索侧平举", ["单臂绳索侧平举", "哑铃侧平举", "杠铃提拉"]),
      formulaSlot("中束测试（可选）", "0–1 个 × 2 组", "哑铃侧平举", ["哑铃侧平举", "单臂绳索侧平举"]),
      formulaSlot("后束", "3 组", "胸托后束划船", ["反向蝴蝶机飞鸟", "胸托后束划船", "绳索面拉"]),
      formulaSlot("肩胛/肩袖复合", "2 组", "绳索面拉外旋", ["绳索面拉外旋", "轻重量 W 字上举", "单臂绳索外旋", "绳索 Y 字上举", "俯卧 Y 字上举", "肩胛俯卧撑", "肩胛引体"]),
      formulaSlot("整体推举", "2 组", "哑铃推肩", ["哑铃推肩", "杠铃实力推", "单臂绳索向上推举"])
    ]
  },
  {
    id: "back-day",
    title: "背日",
    sceneId: "back-width-day",
    goal: "back-day",
    formula: "纵向拉 1 个×4组＋水平拉 1 个×4组＋背阔辅助 1 个×2组",
    note: "以背阔展开、肩背衔接和肩胛控制为主，不用大量重复划船堆背部厚度。",
    slots: [
      formulaSlot("纵向拉", "4 组", "高位下拉", ["高位下拉", "单臂高位下拉", "引体向上", "反手引体向上", "肩胛引体"]),
      formulaSlot("水平拉", "4 组", "胸托哑铃划船", ["坐姿划船", "单臂绳索划船", "支撑式单臂哑铃划船", "胸托哑铃划船", "澳式引体"]),
      formulaSlot("背阔辅助", "2 组", "绳索直臂下压", ["直杆直臂下压", "绳索直臂下压", "绳索仰卧拉过头", "站姿绳索 Pullover"])
    ]
  },
  {
    id: "glutes-a",
    title: "臀腿 A",
    sceneId: "glutes-legs-a-strength",
    goal: "glutes-a",
    formula: "重臀推 1 个＋单腿膝髋动作 1 个＋腿弯举＋髋外展＋髋内收",
    note: "单腿主项身体主要向下蹲，前膝明显弯曲；默认使用保加利亚分腿蹲。",
    slots: [
      formulaSlot("重臀推", "4 组", "杠铃臀推", ["杠铃臀推"]),
      formulaSlot("单腿膝髋", "3 组", "保加利亚分腿蹲", ["保加利亚分腿蹲", "史密斯反向弓步", "台阶登阶（中等高度）", "反向弓步", "侧向台阶下蹲", "扶支撑单腿蹲"]),
      formulaSlot("腿弯举", "3 组", "跪姿单腿弯举", ["跪姿单腿弯举", "滑垫腿弯举", "臀桥走步腿弯举"]),
      formulaSlot("髋外展", "3 组", "坐姿髋外展", ["坐姿髋外展", "站姿绳索髋外展"]),
      formulaSlot("髋内收", "3 组", "坐姿髋内收", ["坐姿髋内收", "史密斯宽距深蹲", "侧向弓步", "哥萨克深蹲", "哥本哈根侧桥"])
    ]
  },
  {
    id: "glutes-b",
    title: "臀腿 B",
    sceneId: "glutes-legs-b-strength",
    goal: "glutes-b",
    formula: "中等臀推 1 个＋深蹲 1 个＋单腿髋铰链 1 个＋腿弯举＋髋外展＋髋内收",
    note: "单腿髋铰链以屁股向后推为主，支撑腿小腿基本稳定；默认使用单腿罗马尼亚硬拉。",
    slots: [
      formulaSlot("中等臀推", "3 组", "杠铃臀推", ["杠铃臀推"]),
      formulaSlot("深蹲", "3 组", "史密斯臀主导深蹲", ["史密斯臀主导深蹲", "史密斯深蹲", "史密斯宽距深蹲"]),
      formulaSlot("单腿髋铰链", "3 组", "单腿罗马尼亚硬拉", ["单腿罗马尼亚硬拉"]),
      formulaSlot("腿弯举", "3 组", "滑垫腿弯举", ["跪姿单腿弯举", "滑垫腿弯举", "臀桥走步腿弯举"]),
      formulaSlot("髋外展", "3 组", "站姿绳索髋外展", ["坐姿髋外展", "站姿绳索髋外展"]),
      formulaSlot("髋内收", "3 组", "坐姿髋内收", ["坐姿髋内收", "史密斯宽距深蹲", "侧向弓步", "哥萨克深蹲", "哥本哈根侧桥"])
    ]
  }
];

function formulaMovementNames(formulaId) {
  const formula = trainingDayFormulas.find(item => item.id === formulaId);
  return new Set(formula?.slots.flatMap(slot => slot.options) || []);
}

function buildTrainingVisuals() {
  return enhancedMovementSpecs.map((spec, index) => {
    const asset = verifiedAssetByName[spec.name];
    if (!asset) throw new Error(`强化动作「${spec.name}」缺少已核验图片`);
    const sceneIds = Object.entries(exercisePlans).filter(([, plan]) => plan.some(([name]) => name === spec.name)).map(([sceneId]) => sceneId);
    if (!sceneIds.includes(spec.primarySceneId)) sceneIds.unshift(spec.primarySceneId);
    return {
      id: `verified-movement-${String(index + 1).padStart(2, "0")}`,
      ...asset,
      alt: `训练者正确示范${spec.name}的关键动作位置`,
      ...spec,
      tag: `${spec.group} · ${spec.pattern}`,
      intro: movementIntro(spec.name, spec.focus, spec.pattern),
      equipment: movementEquipment(spec.name, spec.requirement),
      level: "动作学习",
      sceneIds: [...new Set(sceneIds)],
      answers: answersForMovement(spec.primarySceneId, spec.requirement)
    };
  });
}

const trainingVisuals = buildTrainingVisuals();
const featuredTrainingVisuals = ["杠铃臀推", "单腿罗马尼亚硬拉", "哑铃侧平举"].map(name => trainingVisuals.find(item => item.name === name)).filter(Boolean);

function trainingVisualsForScene(sceneId) {
  return (exercisePlans[sceneId] || []).map(([name]) => trainingVisuals.find(item => item.name === name)).filter(Boolean);
}

function scene(sceneId, contentTheme, trainingGoal, durationMinutes, environment, equipment, todayState, specialRequirements, titles) {
  return { sceneId, contentTheme, trainingGoal, durationMinutes, environment, equipment, todayState, specialRequirements, titles };
}

let state = {
  view: "home",
  selectedSceneId: scenes[0].sceneId,
  content: null,
  cardIndex: 0,
  generating: false,
  saveState: "已自动保存",
  trainingMessage: "",
  historyQuery: "",
  historySceneId: "all",
  historyStatus: "all",
  archiveQuery: "",
  archiveSceneId: "all",
  movementQuery: "",
  movementGroup: "all",
  movementFormulaId: "all",
  archiveDetailId: "",
  archiveImageIndex: 0,
  archiveDeleteTargetId: "",
  deletedImportedPostIds: deletedImportedPostIds(),
  importedPostSceneAssignments: importedPostSceneAssignments(),
  libraryTab: importedPosts.length ? "archive" : "movements",
  dailyContentId: null,
  plannerAnswers: { goal: "beginner", duration: "30-40", place: "gym", equipment: "machines", condition: "normal" },
  plannerResult: null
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
    priceLabel: textValue(source.priceLabel, "免费体验", 120),
    sourcePostId: textValue(source.sourcePostId, "", 24),
    sourceDate: /^\d{4}-\d{2}-\d{2}$/.test(source.sourceDate || "") ? source.sourceDate : "",
    sourceUrl: safeOwnedSourceUrl(source.sourceUrl),
    sourceImages: (Array.isArray(source.sourceImages) ? source.sourceImages : [])
      .filter(value => typeof value === "string" && /^\.\/assets\/library\/xhs\/[0-9a-f]{24}\/\d{2}\.webp$/.test(value))
      .slice(0, 20)
  };
}

function safeOwnedSourceUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "www.xiaohongshu.com" || !/^\/discovery\/item\/[0-9a-f]{24}$/.test(url.pathname)) return "";
    url.search = "";
    url.hash = "";
    return String(url);
  } catch {
    return "";
  }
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

function normalizeDeletedImportedPostIds(value) {
  const knownIds = new Set(importedPosts.map(post => post.id));
  return [...new Set(Array.isArray(value) ? value : [])]
    .filter(id => typeof id === "string" && knownIds.has(id))
    .slice(0, importedPosts.length);
}

function deletedImportedPostIds() {
  if (typeof localStorage === "undefined") return [];
  try {
    return normalizeDeletedImportedPostIds(JSON.parse(localStorage.getItem(DELETED_IMPORTED_POSTS_KEY) || "[]"));
  } catch {
    return [];
  }
}

function saveDeletedImportedPostIds(ids) {
  const normalized = normalizeDeletedImportedPostIds(ids);
  if (typeof localStorage === "undefined") return normalized;
  try {
    localStorage.setItem(DELETED_IMPORTED_POSTS_KEY, JSON.stringify(normalized));
  } catch {
    return state.deletedImportedPostIds;
  }
  return normalized;
}

function normalizeImportedPostSceneAssignments(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const knownPostIds = new Set(importedPosts.map(post => post.id));
  const knownSceneIds = new Set(scenes.map(sceneData => sceneData.sceneId));
  return Object.fromEntries(Object.entries(value).filter(([postId, sceneId]) => knownPostIds.has(postId) && knownSceneIds.has(sceneId)));
}

function importedPostSceneAssignments() {
  if (typeof localStorage === "undefined") return {};
  try {
    return normalizeImportedPostSceneAssignments(JSON.parse(localStorage.getItem(IMPORTED_SCENE_ASSIGNMENTS_KEY) || "{}"));
  } catch {
    return {};
  }
}

function saveImportedPostSceneAssignments(assignments) {
  const normalized = normalizeImportedPostSceneAssignments(assignments);
  if (typeof localStorage === "undefined") return normalized;
  try {
    localStorage.setItem(IMPORTED_SCENE_ASSIGNMENTS_KEY, JSON.stringify(normalized));
  } catch {
    return state.importedPostSceneAssignments;
  }
  return normalized;
}

function importedPostWithConfirmedScene(post, assignments = state.importedPostSceneAssignments) {
  if (!post) return null;
  const normalized = normalizeImportedPostSceneAssignments(assignments);
  return { ...post, sceneId: normalized[post.id] || "" };
}

function activeImportedPosts(deletedIds = state.deletedImportedPostIds, assignments = state.importedPostSceneAssignments) {
  const deleted = new Set(normalizeDeletedImportedPostIds(deletedIds));
  return importedPosts.filter(post => !deleted.has(post.id)).map(post => importedPostWithConfirmedScene(post, assignments));
}

function upsert(content) {
  const normalized = normalizeContent(content);
  const next = [normalized, ...records().filter(item => item.contentId !== normalized.contentId)];
  return saveRecords(next);
}

function localDateKey(date = new Date()) {
  const local = new Date(date);
  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, "0");
  const day = String(local.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromKey(dateKey) {
  const [year, month, day] = String(dateKey).split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function dailySceneFor(dateKey) {
  const date = dateFromKey(dateKey);
  const seed = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return scenes[Math.abs(seed) % scenes.length];
}

function dailyMissions() {
  if (typeof localStorage === "undefined") return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_MISSION_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveDailyMissions(missions) {
  if (typeof localStorage === "undefined") return false;
  try {
    const entries = Object.entries(missions).sort(([a], [b]) => b.localeCompare(a)).slice(0, DAILY_MISSION_DAYS);
    localStorage.setItem(DAILY_MISSION_KEY, JSON.stringify(Object.fromEntries(entries)));
    return true;
  } catch {
    return false;
  }
}

function ensureDailyDraft(dateKey = localDateKey()) {
  const missions = dailyMissions();
  const all = records();
  const existing = all.find(content => content.contentId === missions[dateKey]);
  if (existing) return existing;
  const draft = createContent(dailySceneFor(dateKey));
  upsert(draft);
  missions[dateKey] = draft.contentId;
  saveDailyMissions(missions);
  return draft;
}

function missionStage(content) {
  const status = content?.status || "";
  if (status.startsWith("已人工发布")) return 3;
  if (status.includes("导出") || status.includes("分享")) return 2;
  return content ? 1 : 0;
}

function recentMissionDays(endDate = new Date(), count = 7) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(endDate);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (count - index - 1));
    return localDateKey(date);
  });
}

function safeOfferConfig(raw = globalThis.SHE_KAILIAN_CONFIG) {
  const source = raw && typeof raw === "object" ? raw : {};
  let checkoutUrl = "";
  try {
    const url = new URL(String(source.checkoutUrl || ""));
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) checkoutUrl = String(url);
  } catch {
    checkoutUrl = "";
  }
  return {
    name: textValue(source.offerName, "7 天连续训练计划", 120),
    price: textValue(source.offerPrice, "价格待确认", 80),
    summary: textValue(source.offerSummary, "每天一份清楚、可调整的训练安排。", 300),
    checkoutUrl
  };
}

function recommendScene(answers) {
  const input = { goal: "beginner", duration: "30-40", place: "gym", equipment: "machines", condition: "normal", ...(answers || {}) };
  const sceneId = GOAL_SCENE_IDS[input.goal] || GOAL_SCENE_IDS.beginner;
  return scenes.find(sceneData => sceneData.sceneId === sceneId) || scenes[0];
}

function plannerOptionLabel(field, value) {
  return plannerOptions[field]?.find(([optionValue]) => optionValue === value)?.[1] || value;
}

function durationPlanDetails(value, fallbackMinutes = 35) {
  const ranges = {
    "20-30": { label: "20–30 分钟", minutes: 25 },
    "30-40": { label: "30–40 分钟", minutes: 35 },
    "50-60": { label: "50–60 分钟", minutes: 55 }
  };
  if (ranges[value]) return ranges[value];
  const minutes = Number(value) || fallbackMinutes;
  return { label: `${minutes} 分钟`, minutes };
}

function adjustedPrescription(prescription, condition) {
  if (!/\d+\s*组/.test(prescription) || condition === "normal") return prescription;
  return prescription.replace(/^(\d+)\s*组/, (_, raw) => {
    const groups = Number(raw);
    if (condition === "low") return `${Math.max(1, Math.min(2, groups - 1))} 组`;
    if (condition === "period-normal" && groups >= 3) return `${groups - 1} 组`;
    return `${groups} 组`;
  });
}

function exerciseCountForDuration(duration, condition) {
  const base = duration <= 25 ? 4 : duration <= 40 ? 5 : 6;
  return condition === "low" ? Math.max(3, base - 1) : base;
}

function planExercisesFor(sceneId, answers, duration) {
  const input = { place: "gym", equipment: "machines", condition: "normal", ...(answers || {}) };
  const exerciseCount = exerciseCountForDuration(duration, input.condition);
  return (exercisePlans[sceneId] || []).slice(0, exerciseCount).map(([name, prescription, cue, alternative, focus = "训练动作", required = "any"]) => {
    const lacksRequiredEquipment = input.equipment === "none"
      ? required !== "any"
      : input.equipment === "dumbbell"
        ? required === "machines"
        : false;
    const useAlternative = lacksRequiredEquipment || (required === "machines" && input.place === "home");
    return {
      name: useAlternative ? alternative : name,
      prescription: adjustedPrescription(prescription, input.condition),
      cue,
      alternative: useAlternative ? name : alternative,
      focus,
      usedAlternative: useAlternative
    };
  });
}

function createTrainingPlan(answers, planId = uid(), baseHref) {
  const normalizedAnswers = { goal: "beginner", duration: "30-40", place: "gym", equipment: "machines", condition: "normal", ...(answers || {}) };
  const sceneData = recommendScene(normalizedAnswers);
  const durationDetails = durationPlanDetails(normalizedAnswers.duration, sceneData.durationMinutes);
  const requestedDuration = durationDetails.minutes;
  const goalLabel = plannerOptionLabel("goal", normalizedAnswers.goal);
  const conditionNote = normalizedAnswers.condition === "low"
    ? "今天有点累：主目标不变，少做 1 个动作，并把工作组压到 1–2 组。"
    : normalizedAnswers.condition === "period-normal"
      ? "经期但状态正常：主目标不变，3 组动作调整为 2 组；任何不适都可以停止。"
      : "状态正常：每组保留约 2 次余量，不要求做到力竭。";
  const equipmentLabel = plannerOptionLabel("equipment", normalizedAnswers.equipment);
  const placeLabel = plannerOptionLabel("place", normalizedAnswers.place);
  const equipmentNote = `${placeLabel} · ${equipmentLabel}：不具备条件的动作已换成同目标替代动作。`;
  const exercises = planExercisesFor(sceneData.sceneId, normalizedAnswers, requestedDuration);
  const entry = trainingEntryFor(sceneData, planId, baseHref, "public_planner", normalizedAnswers.duration, PUBLIC_SCENE_ALIASES[sceneData.sceneId] || sceneData.sceneId);
  return {
    planId,
    sceneId: sceneData.sceneId,
    title: `${durationDetails.label} · ${goalLabel}训练`,
    focus: sceneData.trainingGoal,
    reason: `先锁定“${goalLabel}”作为主训练，再按时间、器械和状态调整；不会因为状态选项换成别的部位。`,
    conditionNote,
    equipmentNote,
    durationMinutes: requestedDuration,
    durationLabel: durationDetails.label,
    answers: normalizedAnswers,
    exercises,
    trainingEntry: entry
  };
}

function trainingEntryFor(sceneData, contentId, baseHref, source = "xhs_content_workbench", duration = sceneData.durationMinutes, sceneId = sceneData.sceneId) {
  const fallback = "https://iggyhoohoo.github.io/";
  const base = baseHref || (typeof location !== "undefined" ? location.href : fallback);
  const trainingEntry = new URL(base, fallback);
  trainingEntry.search = "";
  trainingEntry.hash = "";
  [["view", "training"], ["scene_id", sceneId], ["source", source], ["content_id", contentId], ["duration", String(duration)], ["goal", sceneData.trainingGoal]].forEach(([key, value]) => trainingEntry.searchParams.set(key, value));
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

function createContentFromVisual(visual, baseHref) {
  const sceneData = scenes.find(item => item.sceneId === (visual?.primarySceneId || visual?.sceneIds?.[0])) || scenes[0];
  const content = createContent(sceneData, baseHref);
  const titles = [
    `${visual.name}怎么安排？先看这 3 个细节`,
    `${visual.name}做不稳时，先别急着加重量`,
    `今天练${visual.focus}，把${visual.name}这样放进计划`
  ];
  const footer = "感受因人而异，训练建议不是医疗诊断";
  content.titles = titles;
  content.selectedTitle = titles[0];
  content.body = `${visual.name}\n\n${visual.intro}\n\n建议组次：${visual.prescription}。\n动作提示：${visual.cue}\n器械不合适时，可以改为${visual.alternative}。\n\n动作感受会因重量、活动范围和个人状态不同而变化，不需要为了追次数硬撑。出现明显疼痛、眩晕或异常不适时停止训练，并按需寻求专业帮助。\n\n免费训练入口：${content.trainingEntry}`;
  content.topics = ["她开练", "女生健身", visual.name, visual.focus, "动作讲解"];
  content.commentGuide = `你做${visual.name}时，更需要动作提示还是器械替代方案？`;
  content.cards = [
    [`${visual.tag} · 可直接照做`, titles[0], `${visual.prescription}，先理解动作，再决定今天用什么重量。`],
    ["动作介绍", `${visual.name}主要在做什么`, visual.intro],
    ["建议安排", `${visual.prescription}`, `器械：${visual.equipment}\n难度：${visual.level}\n关注方向：${visual.focus}`],
    ["动作提示", "先把这一点做稳", visual.cue],
    ["替代动作", "器械不合适也能继续", `可以改为：${visual.alternative}。替代动作保留相近训练方向，但不要求动作完全相同。`],
    ["训练边界", "不追求绝对孤立发力", "彩色区域只是关注方向的视觉提示，不代表只有该区域参与；代偿情况需要结合动作表现观察，不能由图片判断。"],
    ["完整计划", "把单个动作放回今天的训练", `对应场景：${sceneData.contentTheme}。打开她开练后，会继续继承时间、目标和器械条件。`]
  ].map(([kicker, title, body]) => ({ id: uid(), kicker, title, body, footer }));
  content.updatedAt = new Date().toISOString();
  return normalizeContent(content);
}

function importedPostCopy(post) {
  const topics = (post?.topics || []).map(topic => `#${topic}`).join(" ");
  return [post?.title, post?.body, topics].filter(Boolean).join("\n\n");
}

function importedPostShareText(post) {
  return [importedPostCopy(post), safeOwnedSourceUrl(post?.sourceUrl)].filter(Boolean).join("\n\n");
}

function createContentFromImportedPost(post, baseHref) {
  const sceneData = scenes.find(item => item.sceneId === post?.sceneId) || scenes[0];
  const content = createContent(sceneData, baseHref);
  const sourceTitle = textValue(post?.title, "历史内容", 120);
  const sourceBody = textValue(post?.body, "", 50000);
  const sections = sourceBody.split(/\n{2,}/).map(value => value.trim()).filter(Boolean).slice(0, 4);
  const footer = "历史原文由账号所有者授权导入；改写后仍需人工核对";
  content.titles = [
    sourceTitle,
    `${sourceTitle}｜今天怎么练`,
    `从「${sourceTitle.slice(0, 28)}」接一份训练计划`
  ];
  content.selectedTitle = sourceTitle;
  content.body = sourceBody;
  content.topics = [...new Set(post?.topics || [])].slice(0, 20);
  content.commentGuide = "你更想先看动作拆解，还是直接拿一份今天能完成的训练计划？";
  const cardSeeds = [
    ["历史内容 · 可继续编辑", sourceTitle, sourceBody || "这篇原笔记没有单独正文，可结合原图继续编辑。"],
    ...sections.map((section, index) => [`原文重点 ${String(index + 1).padStart(2, "0")}`, sourceTitle, section]),
    ["原图素材", `保留 ${post?.images?.length || 0} 张历史图片`, "原图已绑定在草稿上，可在编辑页单独查看和打包下载；文字轮播仍可继续新增、删除和排序。"],
    ["对应训练", sceneData.contentTheme, `入口会继承 ${sceneData.durationMinutes} 分钟、${sceneData.environment}和当前训练目标。`],
    ["发布边界", "复用不等于照搬", "先核对原文中的个人经历、重量、日期和动作描述；训练建议不是医疗诊断，也不承诺绝对没有代偿。"],
    ["下一步", "把内容兴趣接到一次具体训练", `对应场景：${sceneData.contentTheme}。发布前确认标题、正文、原图和训练入口都属于同一个主题。`]
  ];
  content.cards = cardSeeds.slice(0, 7).map(([kicker, title, body]) => ({ id: uid(), kicker, title, body, footer }));
  while (content.cards.length < 7) content.cards.splice(content.cards.length - 2, 0, { id: uid(), kicker: "内容复用", title: "补充一个可执行重点", body: "从原文或原图中选择一个具体动作、顺序或替代方案，避免重复灌水。", footer });
  content.sourcePostId = post?.id || "";
  content.sourceDate = post?.date || "";
  content.sourceUrl = safeOwnedSourceUrl(post?.sourceUrl);
  content.sourceImages = Array.isArray(post?.images) ? [...post.images] : [];
  content.updatedAt = new Date().toISOString();
  return normalizeContent(content);
}

function matchesImportedPost(post, query = "", sceneId = "all") {
  if (sceneId === "unclassified" && post.sceneId) return false;
  if (!["all", "unclassified"].includes(sceneId) && post.sceneId !== sceneId) return false;
  const keyword = String(query || "").trim().toLocaleLowerCase("zh-CN");
  if (!keyword) return true;
  const sceneData = scenes.find(item => item.sceneId === post.sceneId);
  return [post.title, post.body, ...(post.topics || []), sceneData?.contentTheme || ""].join("\n").toLocaleLowerCase("zh-CN").includes(keyword);
}

function formatArchiveDate(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${Number(match[2])} 月 ${Number(match[3])} 日` : "日期待核对";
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
  return deepClone({ titles: content.titles, selectedTitle: content.selectedTitle, body: content.body, topics: content.topics, commentGuide: content.commentGuide, cards: content.cards, offerTitle: content.offerTitle, offerSummary: content.offerSummary, ctaLabel: content.ctaLabel, priceLabel: content.priceLabel, sourcePostId: content.sourcePostId, sourceDate: content.sourceDate, sourceUrl: content.sourceUrl, sourceImages: content.sourceImages });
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

function movementImageMarkup(item, className = "", decorative = false) {
  const column = item.index % item.columns;
  const row = Math.floor(item.index / item.columns);
  const x = item.columns <= 1 ? 0 : column / (item.columns - 1) * 100;
  const y = item.rows <= 1 ? 0 : row / (item.rows - 1) * 100;
  const accessibility = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${esc(item.alt)}"`;
  return `<div class="movement-image ${esc(className)}" ${accessibility} style="--movement-image:url('${esc(item.image)}');--movement-size-x:${item.columns * 100}%;--movement-size-y:${item.rows * 100}%;--movement-x:${x}%;--movement-y:${y}%"></div>`;
}

function trainingVisualCard(item, index = 0) {
  return `<article class="training-visual-card"><figure class="training-shot">${movementImageMarkup(item, "training-image")}` + `<figcaption><span>${esc(item.tag)}</span><strong>${esc(item.name)}</strong></figcaption></figure><div class="training-data"><div class="training-data-top"><div><small>建议组次</small><strong>${esc(item.prescription)}</strong></div><span>${esc(item.focus)}</span></div><p>${esc(item.cue)}</p><div class="replacement"><small>器械不合适时</small><strong>${esc(item.alternative)}</strong></div><button class="btn visual-cta" data-action="quick-plan" data-visual-id="${esc(item.id)}">按这个目标生成我的计划</button></div></article>`;
}

function trainingAtlasView() {
  return `<section class="section training-atlas"><div class="atlas-heading"><div><p class="eyebrow">动作图谱 · 原创示意</p><h2>先看懂动作，再决定今天怎么练</h2><p>先展示 3 个代表动作；完整的 ${trainingVisuals.length} 个动作、介绍和下载工具都在内容库。</p></div><button class="btn atlas-cta" data-action="open-movements">打开完整动作库</button></div><div class="training-visual-grid">${featuredTrainingVisuals.map(trainingVisualCard).join("")}</div><p class="atlas-note">图片用于辨认动作和器械位置，不代表唯一发力区域或训练效果保证。</p></section>`;
}

function homeView() {
  return `<section class="home-hero"><div class="home-copy"><span class="badge dark">她开练 · 内容到训练</span><h1>你负责分享，<br>她们从这里开练。</h1><p>一个入口服务两件事：主理人每天准备一篇小红书内容；训练用户回答几个问题，马上拿到今天能做的计划。</p></div><div class="role-grid"><article class="role-card creator-role"><span class="role-number">01</span><p class="eyebrow">给我自己用</p><h2>今天发一条</h2><p>打开即准备今日草稿，编辑、导出图片包、复制完整文案，再去小红书确认发布。</p><ul><li>每天只生成 1 个日更任务</li><li>自动检查风险和素材完整度</li><li>记录连续发布进度</li></ul><button class="btn primary wide" data-action="enter-creator">进入我的日更运营台</button></article><article class="role-card member-role"><span class="role-number">02</span><p class="eyebrow">给姐妹们用</p><h2>看动作，选计划</h2><p>先从动作图里看目标区域、组次和替代方案，再补充时间、地点与今天的状态。</p><div class="member-visual-teaser" aria-hidden="true">${featuredTrainingVisuals.map(item => movementImageMarkup(item, "teaser-image", true)).join("")}</div><button class="btn primary wide" data-action="enter-planner">我是来选训练的</button></article></div></section>${trainingAtlasView()}<section class="section clarity-strip" aria-label="产品工作方式"><div><strong>1 条 / 天</strong><span>主理人日更任务</span></div><div><strong>12 类</strong><span>含 4 套强化训练日</span></div><div><strong>3:4</strong><span>轮播图片直接导出</span></div><div><strong>人工确认</strong><span>当前小红书发布方式</span></div></section><section class="section"><div class="section-head"><div><p class="eyebrow">两条清楚的路径</p><h2>内容负责找到人，训练负责留下人</h2></div></div><div class="journey-grid"><article class="panel journey-card"><span>主理人</span><h3>今日草稿 → 发布素材 → 小红书确认</h3><p>工作台每天只突出当日任务；其他场景和历史素材放进内容库，需要时再选。</p></article><article class="panel journey-card"><span>训练用户</span><h3>选择条件 → 获得计划 → 免费开始</h3><p>用户看到的是自己的训练问题，不会看到内容 ID、发布适配器或运营术语。</p></article><article class="panel journey-card"><span>变现</span><h3>免费体验 → 连续计划 → 正式收款入口</h3><p>当前先验证有人愿意开始训练；商品、价格和支付链接配置后，再开启真实付费按钮。</p></article></div></section>`;
}

function creatorView() {
  const today = localDateKey();
  const content = ensureDailyDraft(today);
  state.dailyContentId = content.contentId;
  const sceneData = scenes.find(item => item.sceneId === content.sceneId) || scenes[0];
  const stage = missionStage(content);
  const all = records();
  const missions = dailyMissions();
  const week = recentMissionDays(new Date(), 7).map(dateKey => {
    const record = all.find(item => item.contentId === missions[dateKey]);
    const date = dateFromKey(dateKey);
    return { dateKey, record, day: new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(date), number: date.getDate() };
  });
  const generatedCount = week.filter(item => item.record).length;
  const publishedCount = week.filter(item => missionStage(item.record) === 3).length;
  const readyCount = publishChecklist(content).filter(item => item.complete).length;
  const offer = safeOfferConfig();
  const dayLabel = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date());
  return `<section class="creator-hero"><div><span class="badge dark">${esc(dayLabel)}</span><p class="creator-kicker">今天只做一件事</p><h1>${stage === 3 ? "今天已经发完了。" : "把今天这条发出去。"}</h1><p>${stage === 1 ? "今日内容已经自动准备好。先看一遍，再一次准备图片和文案。" : stage === 2 ? "图片和文案已准备。下一步是去小红书预览并由你确认发布。" : "本机已记录今天完成；明天再打开会准备下一条。"}</p><div class="actions"><button class="btn primary" data-action="open-daily">${stage === 3 ? "查看今天内容" : "继续编辑今天内容"}</button>${stage < 2 ? `<button class="btn ghost" data-action="prepare-daily" ${readyCount < 7 ? "disabled" : ""}>一键准备发布素材</button>` : `<button class="btn ghost" data-action="mark-daily-published" ${stage === 3 ? "disabled" : ""}>我已在小红书发布</button>`}</div></div><aside class="today-ticket"><span>今日选题</span><strong>${esc(content.selectedTitle)}</strong><p>${esc(sceneData.contentTheme)} · ${sceneData.durationMinutes} 分钟</p><div><b>${readyCount}/7</b><small>发布检查</small></div></aside></section><section class="section dashboard-grid"><div class="panel mission-panel"><div class="section-head"><div><p class="eyebrow">今日发布任务</p><h2>三步完成，不在按钮里迷路</h2></div><span class="badge">${esc(content.status)}</span></div><ol class="mission-steps"><li class="done"><span>✓</span><div><strong>内容已经生成</strong><p>标题、正文、7 张轮播卡和训练入口已准备。</p></div></li><li class="${stage >= 2 ? "done" : "current"}"><span>${stage >= 2 ? "✓" : "2"}</span><div><strong>准备完整发布包</strong><p>ZIP 中包含全部 PNG 和发布文案；支持时也会尝试复制文案。</p></div></li><li class="${stage >= 3 ? "done" : stage >= 2 ? "current" : ""}"><span>${stage >= 3 ? "✓" : "3"}</span><div><strong>到小红书确认发布</strong><p>当前没有官方 AppKey，仍需你在发布器内预览并确认。</p></div></li></ol><div class="actions"><button class="btn primary" data-action="${stage < 2 ? "prepare-daily" : "open-daily"}" ${stage < 2 && readyCount < 7 ? "disabled" : ""}>${stage < 2 ? "下载发布包（图片＋文案）" : "打开内容和发布助手"}</button><button class="btn" data-nav="history">查看全部内容</button></div></div><aside class="panel week-panel"><p class="eyebrow">最近 7 天</p><div class="week-score"><strong>${publishedCount}</strong><span>/ 7 天已发布</span></div><div class="week-row">${week.map(item => `<div class="${missionStage(item.record) === 3 ? "published" : item.record ? "generated" : ""}"><small>${esc(item.day)}</small><strong>${item.number}</strong><span>${missionStage(item.record) === 3 ? "✓" : item.record ? "·" : ""}</span></div>`).join("")}</div><p class="field-help">本周准备 ${generatedCount} 条、人工发布 ${publishedCount} 条；只统计当前浏览器的本机记录。</p></aside></section><section class="section dashboard-grid"><div class="panel business-panel"><p class="eyebrow">内容之后怎么变现</p><h2>把读者送到“帮我选训练”</h2><p class="muted">每篇内容都绑定一个训练场景。姐妹先免费拿到当日计划，再看到你的连续训练产品。</p><div class="actions"><button class="btn primary" data-nav="planner">体验姐妹端</button><button class="btn" data-nav="analytics">查看本机转化</button></div></div><div class="panel business-panel"><p class="eyebrow">真实付费入口</p><h2>${offer.checkoutUrl ? "已经配置" : "还差商品和收款链接"}</h2><p class="muted">${offer.checkoutUrl ? `当前承接产品：${esc(offer.name)} · ${esc(offer.price)}。` : "先确定卖什么、多少钱、如何交付和退款，再配置正式支付链接。现在不会制造假订单。"}</p><div class="setup-pills"><span class="${offer.name ? "done" : ""}">产品</span><span class="${offer.price !== "价格待确认" ? "done" : ""}">价格</span><span class="${offer.checkoutUrl ? "done" : ""}">收款</span></div></div></section><section class="notice section"><strong>小红书发布现状</strong><p>官方客户端分享能力已确认，但当前网站还没有审核通过的 AppKey。今天可用的是“自动准备内容 + 一键准备素材 + 你在小红书确认发布”，不是服务器静默发布。</p><button class="text-btn" data-nav="xhs">查看官方能力边界</button></section>`;
}

function plannerOptionGroup(field, label) {
  return `<fieldset class="planner-question planner-${esc(field)}"><legend>${esc(label)}</legend><div class="choice-grid">${plannerOptions[field].map(([value, title, description]) => `<button type="button" class="choice-card ${state.plannerAnswers[field] === value ? "selected" : ""}" data-plan-field="${field}" data-plan-value="${value}" aria-pressed="${state.plannerAnswers[field] === value}"><strong>${esc(title)}</strong><span>${esc(description)}</span></button>`).join("")}</div></fieldset>`;
}

function planResultView(result) {
  const offer = safeOfferConfig();
  const sceneData = scenes.find(item => item.sceneId === result.sceneId) || scenes[0];
  const visualItems = trainingVisualsForScene(result.sceneId);
  const visualRail = visualItems.length ? `<div class="plan-visual-rail" aria-label="匹配动作示意">${visualItems.map(item => `<article>${movementImageMarkup(item, "plan-image")}<div><span>${esc(item.tag)}</span><strong>${esc(item.name)}</strong><small>${esc(item.prescription)} · 替代：${esc(item.alternative)}</small></div></article>`).join("")}</div>` : "";
  return `<section class="section plan-result" id="plan-result"><div class="section-head"><div><p class="eyebrow">今天适合这样练</p><h2>${esc(result.title)}</h2><p class="muted">${esc(result.reason)}</p></div><span class="badge">约 ${esc(result.durationLabel || `${result.durationMinutes} 分钟`)}</span></div><div class="plan-logic" aria-label="计划匹配说明"><div><small>主训练目标</small><strong>${esc(result.focus)}</strong></div><div><small>状态怎么影响计划</small><strong>${esc(result.conditionNote)}</strong></div><div><small>器械怎么适配</small><strong>${esc(result.equipmentNote)}</strong></div></div>${visualRail}<div class="plan-result-grid"><div class="panel exercise-panel"><ol class="exercise-list">${result.exercises.map((exercise, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span><div><em class="exercise-focus">${esc(exercise.focus)}</em><strong>${esc(exercise.name)}</strong><b>${esc(exercise.prescription)}</b><p>${esc(exercise.cue)}</p><small>${exercise.usedAlternative ? "当前已替换；原动作" : "没有条件时可换"}：${esc(exercise.alternative)}</small></div></li>`).join("")}</ol><div class="notice subtle"><strong>按今天的体感调整</strong><p>训练建议不是医疗诊断。出现明显疼痛、眩晕或异常不适时停止，并按需寻求专业帮助。</p></div><div class="actions"><a class="btn primary" href="${esc(result.trainingEntry)}">免费开始今天训练</a><button class="btn" data-action="reset-plan">重新选择</button></div></div><aside class="panel paid-offer"><span class="badge">连续训练</span><h3>${esc(offer.name)}</h3><p>${esc(offer.summary)}</p><div class="offer-price">${esc(offer.price)}</div><ul><li>根据时间和器械安排每天任务</li><li>每次训练都有替代动作</li><li>先完成免费体验，再决定是否加入</li></ul>${offer.checkoutUrl ? `<a class="btn primary wide" href="${esc(offer.checkoutUrl)}" target="_blank" rel="noopener noreferrer">查看并加入计划</a>` : `<button class="btn primary wide" disabled>正式收款入口待配置</button>`}<p class="field-help">${offer.checkoutUrl ? "支付和交付以正式商品页说明为准。" : "当前不收款，也不会显示假订单或假支付成功。"}</p></aside></div><div class="context-strip"><span>匹配场景：<strong>${esc(sceneData.contentTheme)}</strong></span><span>来源：姐妹自选训练</span><span>数据：当前浏览器本机体验</span></div></section>`;
}

function plannerView() {
  return `<section class="planner-hero"><div><span class="badge dark">给今天的你</span><h1>先选练哪里，<br>再按今天的条件调整。</h1><p>训练目标决定动作类型；时间、地点、器械和状态只会调整数量、组次与替代动作，不会把练臀变成练背。全程不用注册。</p></div><div class="planner-promise"><strong>12 类</strong><span>含肩、背、臀腿 A/B 强化日</span><small>感受因人而异，不替代医疗建议</small></div></section><section class="section planner-form" aria-label="训练计划选择">${plannerOptionGroup("goal", "1. 今天的主训练目标是什么？")}${plannerOptionGroup("duration", "2. 你有多少时间？")}${plannerOptionGroup("place", "3. 在哪里练？")}${plannerOptionGroup("equipment", "4. 手边有什么？")}${plannerOptionGroup("condition", "5. 今天状态怎么样？")}<div class="planner-submit"><div><strong>主目标已锁定，其他条件只做调整</strong><span>经期或身体状态不会进入公开链接，也不会替你做医疗判断。</span></div><button class="btn primary" data-action="generate-plan">生成我的今日训练</button></div></section>${state.plannerResult ? planResultView(state.plannerResult) : ""}`;
}

function render() {
  if (typeof document === "undefined") return;
  const query = new URLSearchParams(location.search);
  const isTraining = query.get("view") === "training";
  document.body.classList.toggle("training-mode", isTraining);
  document.querySelector(".topbar").hidden = isTraining;
  document.querySelectorAll("[data-nav]").forEach(button => {
    const currentNav = state.view === "workbench" ? "creator" : state.view === "analytics" ? "creator" : state.view;
    const active = button.dataset.nav === currentNav;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  if (isTraining) return renderTraining();
  const app = document.querySelector("#app");
  app.innerHTML = state.view === "home" ? homeView() : state.view === "creator" ? creatorView() : state.view === "planner" ? plannerView() : state.view === "analytics" ? monetizeView() : state.view === "history" ? historyView() : state.view === "xhs" ? xhsView() : workbenchView();
  document.body.classList.toggle("modal-open", Boolean(state.archiveDetailId || state.archiveDeleteTargetId));
  bindInputs();
  refreshDerived();
  if (state.archiveDeleteTargetId) setTimeout(() => document.querySelector('[data-action="cancel-delete-imported"]')?.focus(), 0);
  else if (state.archiveDetailId) setTimeout(() => document.querySelector(".archive-dialog-close")?.focus(), 0);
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

function sourceAssetsView(content) {
  if (!content.sourceImages?.length) return "";
  return `<section class="panel source-assets" aria-label="历史原图参考"><div class="source-assets-head"><div><p class="eyebrow">历史原图 · 本地素材</p><h3>${content.sourceImages.length} 张图片已绑定到这份草稿</h3><p>图片来自你本人账号的公开笔记，当前已保存为本站本地资源。编辑文字不会覆盖原图。</p></div><div class="actions compact"><button class="btn" data-action="copy-source-original">复制历史原文</button><button class="btn primary" data-action="download-source-images">下载历史原图包</button>${content.sourceUrl ? `<a class="btn" href="${esc(content.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看原笔记</a>` : ""}</div></div><div class="source-image-rail">${content.sourceImages.map((image, index) => `<a href="${esc(image)}" target="_blank" rel="noopener noreferrer" aria-label="打开第 ${index + 1} 张历史原图"><img src="${esc(image)}" alt="《${esc(content.selectedTitle)}》第 ${index + 1} 张历史原图" loading="lazy" decoding="async"><span>${index + 1}</span></a>`).join("")}</div><p class="field-help">历史图片按原比例保存；文字卡片导出仍保持 1080×1440。发布前请确认要使用原图还是新生成的文字轮播。</p></section>`;
}

function editorView(content, sceneData) {
  state.cardIndex = Math.min(state.cardIndex, Math.max(0, content.cards.length - 1));
  const card = content.cards[state.cardIndex];
  const versions = content.versions || [];
  const publishReady = publishChecklist(content).every(item => item.complete);
  return `<section class="section" id="editor"><div class="section-head editor-heading"><div><p class="eyebrow">编辑与预览</p><h2>发布前，把内容改成你的版本</h2></div><div class="save-meta"><span class="badge">${esc(content.status)}</span><span class="muted" data-save-status>${esc(state.saveState)}</span></div></div>
  <div class="context-strip"><span>绑定场景：<strong>${esc(sceneData.contentTheme)}</strong></span><span>内容 ID：<code>${esc(content.contentId.slice(0, 12))}</code></span><span>更新：${formatTime(content.updatedAt)}</span>${content.sourceDate ? `<span>历史来源：<strong>${esc(formatArchiveDate(content.sourceDate))}</strong></span>` : ""}</div>${sourceAssetsView(content)}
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

function movementLibraryCard(item, index) {
  const relatedScenes = item.sceneIds.map(sceneId => scenes.find(sceneData => sceneData.sceneId === sceneId)?.contentTheme).filter(Boolean);
  return `<article class="panel library-movement-card">` +
    `<figure>${movementImageMarkup(item, "library-movement-image")}<span>${String(index + 1).padStart(2, "0")}</span><figcaption>${esc(item.group)} · ${esc(item.pattern)}</figcaption></figure>` +
    `<div class="movement-copy"><div class="movement-title-row"><div><p class="eyebrow">${esc(item.focus)}</p><h2>${esc(item.name)}</h2></div><span>${esc(item.prescription)}</span></div><div class="verified-movement-label"><span aria-hidden="true">✓</span> 图片名称、器械与动作方向已核对</div><p class="muted movement-intro">${esc(item.intro)}</p>` +
    `<dl class="movement-facts"><div><dt>器械</dt><dd>${esc(item.equipment)}</dd></div><div><dt>难度</dt><dd>${esc(item.level)}</dd></div></dl>` +
    `<details class="movement-details"><summary>查看动作要点与适用场景</summary><div class="movement-guide"><div><small>动作提示</small><p>${esc(item.cue)}</p></div><div><small>替代动作</small><p>${esc(item.alternative)}</p></div></div><div class="movement-scenes"><small>可用于</small>${relatedScenes.map(title => `<span>${esc(title)}</span>`).join("")}</div></details>` +
    `<div class="movement-downloads"><button class="btn" data-action="download-movement-image" data-visual-id="${esc(item.id)}">下载动作图</button><button class="btn primary" data-action="download-movement-pack" data-visual-id="${esc(item.id)}">合成发布素材</button></div>` +
    `<div class="movement-secondary"><button class="text-btn" data-action="use-visual-content" data-visual-id="${esc(item.id)}">生成可编辑内容</button><button class="text-btn" data-action="quick-plan" data-visual-id="${esc(item.id)}">生成训练计划</button></div></div></article>`;
}

function matchesMovement(item, query = "", group = "all", formulaId = "all") {
  if (group !== "all" && item.group !== group) return false;
  if (formulaId !== "all" && !formulaMovementNames(formulaId).has(item.name)) return false;
  const keyword = String(query || "").trim().toLocaleLowerCase("zh-CN");
  if (!keyword) return true;
  const sceneTitles = item.sceneIds.map(sceneId => scenes.find(sceneData => sceneData.sceneId === sceneId)?.contentTheme || "");
  return [item.name, item.group, item.pattern, item.focus, item.equipment, item.cue, item.alternative, ...sceneTitles].join(" ").toLocaleLowerCase("zh-CN").includes(keyword);
}

function trainingFormulaCard(formula) {
  const active = state.movementFormulaId === formula.id;
  return `<article class="formula-card ${active ? "active" : ""}"><div class="formula-card-head"><div><span>${esc(formula.title)}</span><h3>${esc(formula.formula)}</h3></div><i>${formula.slots.length} 个位置</i></div><p>${esc(formula.note)}</p><ol>${formula.slots.map(slot => `<li><span>${esc(slot.role)} · ${esc(slot.sets)}</span><strong>${esc(slot.defaultName)}</strong></li>`).join("")}</ol><details><summary>查看每个位置的可选动作</summary>${formula.slots.map(slot => `<div class="formula-options"><strong>${esc(slot.role)}</strong><span>${slot.options.map(esc).join(" / ")}</span></div>`).join("")}</details><div class="formula-actions"><button class="btn ${active ? "primary" : ""}" data-action="filter-formula" data-formula-id="${esc(formula.id)}">${active ? "正在查看这些动作" : "查看这一日的动作"}</button><button class="btn primary" data-action="quick-formula-plan" data-formula-id="${esc(formula.id)}">生成完整训练日</button></div></article>`;
}

function trainingFormulaView() {
  return `<section class="training-formulas" aria-labelledby="training-formulas-title"><div class="formula-heading"><div><p class="eyebrow">强化训练日 · 固定公式</p><h2 id="training-formulas-title">先锁定动作角色，再从同类动作里替换</h2><p class="muted">组数和动作类型按公式生成，不会在臀腿日插入划船，也不会拿胸推图冒充肩推。</p></div><span>4 套</span></div><div class="formula-grid">${trainingDayFormulas.map(trainingFormulaCard).join("")}</div><div class="pattern-contrast" aria-label="单腿动作模式区别"><article><span>单腿膝髋</span><h3>保加利亚分腿蹲</h3><p>身体主要向下蹲，前膝明显弯曲，后脚只作支撑。</p></article><strong aria-hidden="true">≠</strong><article><span>单腿髋铰链</span><h3>单腿罗马尼亚硬拉</h3><p>屁股主要向后推，自由腿向后延伸，支撑腿小腿基本稳定。</p></article></div></section>`;
}

function movementLibraryResultsView() {
  const filtered = trainingVisuals.filter(item => matchesMovement(item, state.movementQuery, state.movementGroup, state.movementFormulaId));
  if (!filtered.length) return `<section class="panel empty-state compact-empty"><span>0</span><h2>没有匹配的动作</h2><p class="muted">换一个动作名、训练部位或器械关键词。</p><button class="btn" data-action="reset-movement-filters">清除筛选</button></section>`;
  return `<div class="movement-library-grid">${filtered.map(movementLibraryCard).join("")}</div>`;
}

function movementLibraryView() {
  const groups = [...new Set(trainingVisuals.map(item => item.group))];
  const filteredCount = trainingVisuals.filter(item => matchesMovement(item, state.movementQuery, state.movementGroup, state.movementFormulaId)).length;
  return `<section class="section library-panel" role="tabpanel" aria-label="动作素材"><div class="library-summary movement-summary"><div><p class="eyebrow">强化动作素材库 · 原创图片</p><h2>${trainingVisuals.length} 个动作，都有经核对的图片、介绍和发布素材</h2><p class="muted">图片已按动作名称、器械和运动方向逐张核对。可下载清晰动作图，或合成 3 张 1080×1440 发布卡与配套文案。</p></div><div class="movement-summary-actions"><strong>${trainingVisuals.length}</strong><span>个强化动作</span><button class="btn primary" data-action="download-all-movements" data-busy-label="正在合成…">下载全部动作卡</button></div></div>${trainingFormulaView()}` +
    `<section class="panel movement-filters" aria-label="筛选动作"><div><label class="label" for="movement-query">搜索动作</label><input id="movement-query" class="field" type="search" value="${esc(state.movementQuery)}" placeholder="例如：单腿髋铰链、后束、髋内收" data-movement-query></div><div><label class="label" for="movement-group">训练分类</label><select id="movement-group" class="field" data-movement-group><option value="all">全部分类</option>${groups.map(group => `<option value="${esc(group)}" ${state.movementGroup === group ? "selected" : ""}>${esc(group)}</option>`).join("")}</select></div><div><label class="label" for="movement-formula">训练日公式</label><select id="movement-formula" class="field" data-movement-formula><option value="all">全部公式</option>${trainingDayFormulas.map(formula => `<option value="${esc(formula.id)}" ${state.movementFormulaId === formula.id ? "selected" : ""}>${esc(formula.title)}</option>`).join("")}</select></div><div class="filter-result"><strong data-movement-count>${filteredCount}</strong><span>个匹配动作</span></div></section>` +
    `<section id="movement-results">${movementLibraryResultsView()}</section><p class="field-help movement-boundary">动作图用于内容制作与动作辨认，不等于个体化医学建议；发布前仍应检查动作名称、介绍和训练场景是否一致。</p></section>`;
}

function importedPostCard(post, index) {
  const sceneData = scenes.find(item => item.sceneId === post.sceneId);
  const sceneLabel = sceneData?.contentTheme || "未分类";
  const excerpt = post.body ? `${post.body.slice(0, 92)}${post.body.length > 92 ? "…" : ""}` : "这篇笔记没有单独正文，主要内容在图片与话题中。";
  return `<article class="panel archive-card" data-action="view-imported-post" data-imported-id="${post.id}"><button class="archive-cover" type="button" data-action="view-imported-post" data-imported-id="${post.id}" aria-label="查看《${esc(post.title)}》详情"><img src="${esc(post.images[0])}" alt="《${esc(post.title)}》封面" width="1080" height="1440" loading="${index < 6 ? "eager" : "lazy"}" decoding="async"><span>${post.images.length} 张</span><i>点击查看</i></button><div class="archive-copy"><div class="archive-meta"><time datetime="${esc(post.date)}">${esc(formatArchiveDate(post.date))}${post.edited ? " · 曾编辑" : ""}</time><span class="${sceneData ? "confirmed" : "unclassified"}">${esc(sceneLabel)}</span></div><h2><button type="button" data-action="view-imported-post" data-imported-id="${post.id}">${esc(post.title)}</button></h2><p class="archive-excerpt">${esc(excerpt)}</p><div class="archive-topics">${post.topics.slice(0, 4).map(topic => `<span>#${esc(topic)}</span>`).join("")}</div><div class="archive-card-actions"><button class="btn primary" data-action="view-imported-post" data-imported-id="${post.id}">查看详情</button><button class="btn" data-action="share-imported-post" data-imported-id="${post.id}">一键转发</button><button class="text-btn danger-text" data-action="request-delete-imported" data-imported-id="${post.id}">移除</button></div></div></article>`;
}

function importedPostsResultsView() {
  const active = activeImportedPosts();
  const filtered = active.filter(post => matchesImportedPost(post, state.archiveQuery, state.archiveSceneId));
  if (!filtered.length) return `<section class="panel empty-state compact-empty"><span>0</span><h2>${active.length ? "没有匹配的历史图文" : "内容库里的历史图文已全部移除"}</h2><p class="muted">${active.length ? "换一个关键词或训练场景。筛选不会修改已导入素材。" : "移除只影响当前浏览器，可以随时恢复。"}</p>${active.length ? "" : `<button class="btn primary" data-action="restore-deleted-imported">恢复已移除内容</button>`}</section>`;
  return `<div class="archive-grid">${filtered.map(importedPostCard).join("")}</div>`;
}

function importedPostsLibraryView() {
  const active = activeImportedPosts();
  const filteredCount = active.filter(post => matchesImportedPost(post, state.archiveQuery, state.archiveSceneId)).length;
  const imageCount = active.reduce((sum, post) => sum + post.images.length, 0);
  const confirmedCount = active.filter(post => post.sceneId).length;
  const deletedCount = importedPosts.length - active.length;
  return `<div role="tabpanel" aria-label="我的历史图文"><section class="section library-panel archive-summary"><div class="library-summary"><div><p class="eyebrow">本人账号历史图文 · 2026.07.09–08.01</p><h2>历史内容不再自动猜场景</h2><p class="muted">默认全部显示“未分类”。打开详情并由你确认训练场景后，才允许转成绑定训练入口的草稿。</p></div><div><strong>${confirmedCount} / ${active.length}</strong><span>篇已确认场景 · ${imageCount} 张图</span>${deletedCount ? `<button class="text-btn" data-action="restore-deleted-imported">恢复已移除 ${deletedCount} 篇</button>` : ""}</div></div></section><section class="panel archive-filters section" aria-label="历史图文筛选"><div><label class="label" for="archive-query">搜索历史图文</label><input id="archive-query" class="field" data-archive-query value="${esc(state.archiveQuery)}" placeholder="标题、正文、话题或训练场景"></div><div><label class="label" for="archive-scene">训练场景</label><select id="archive-scene" class="field" data-archive-scene><option value="all">全部场景</option><option value="unclassified" ${state.archiveSceneId === "unclassified" ? "selected" : ""}>未分类</option>${scenes.map(sceneData => `<option value="${sceneData.sceneId}" ${state.archiveSceneId === sceneData.sceneId ? "selected" : ""}>${esc(sceneData.contentTheme)}</option>`).join("")}</select></div><div class="filter-result"><strong data-archive-count>${filteredCount}</strong><span>篇匹配内容</span></div></section><section id="archive-results" class="section">${importedPostsResultsView()}</section><p class="field-help section">场景选择只保存在当前浏览器。未确认场景的历史内容仍可查看、转发和下载，但不会生成带错误训练入口的草稿。</p></div>`;
}

function importedPostDetailView() {
  const post = activeImportedPosts().find(item => item.id === state.archiveDetailId);
  if (!post) return "";
  const sceneData = scenes.find(item => item.sceneId === post.sceneId);
  const imageIndex = Math.min(Math.max(state.archiveImageIndex, 0), post.images.length - 1);
  return `<div class="archive-dialog-backdrop" data-action="close-imported-detail"><section class="archive-dialog" role="dialog" aria-modal="true" aria-labelledby="archive-dialog-title" data-dialog-panel><button class="archive-dialog-close" type="button" data-action="close-imported-detail" aria-label="关闭详情">×</button><div class="archive-detail-media"><div class="archive-detail-main"><img src="${esc(post.images[imageIndex])}" alt="《${esc(post.title)}》第 ${imageIndex + 1} 张图片" width="1080" height="1440"><span>${imageIndex + 1} / ${post.images.length}</span></div>${post.images.length > 1 ? `<div class="archive-detail-thumbs" aria-label="选择图片">${post.images.map((image, index) => `<button type="button" class="${index === imageIndex ? "active" : ""}" data-action="select-imported-image" data-imported-id="${post.id}" data-image-index="${index}" aria-label="查看第 ${index + 1} 张图片" aria-pressed="${index === imageIndex}"><img src="${esc(image)}" alt="" loading="${index < 4 ? "eager" : "lazy"}" decoding="async"><span>${index + 1}</span></button>`).join("")}</div>` : ""}</div><div class="archive-detail-copy"><div class="archive-meta"><time datetime="${esc(post.date)}">${esc(formatArchiveDate(post.date))}${post.edited ? " · 曾编辑" : ""}</time><span class="${sceneData ? "confirmed" : "unclassified"}">${esc(sceneData?.contentTheme || "未分类")}</span></div><h2 id="archive-dialog-title">${esc(post.title)}</h2><div class="archive-scene-editor"><label class="label" for="imported-scene-${post.id}">确认对应的训练场景</label><select id="imported-scene-${post.id}" class="field" data-imported-scene data-imported-id="${post.id}"><option value="">未分类，不绑定训练入口</option>${scenes.map(item => `<option value="${item.sceneId}" ${post.sceneId === item.sceneId ? "selected" : ""}>${esc(item.contentTheme)}</option>`).join("")}</select><p>${sceneData ? `已确认：转成草稿后会绑定「${esc(sceneData.contentTheme)}」训练入口。` : "请按这篇内容真正承接的训练需求选择；不要仅凭标题关键词猜测。"}</p></div><div class="archive-detail-body">${esc(post.body || "这篇笔记没有单独正文，主要内容在图片与话题中。")}</div><div class="archive-topics">${post.topics.map(topic => `<span>#${esc(topic)}</span>`).join("")}</div><div class="archive-detail-actions"><button class="btn primary" data-action="use-imported-post" data-imported-id="${post.id}" ${sceneData ? "" : `disabled title="请先确认训练场景"`}>${sceneData ? "转成可编辑草稿" : "先确认场景再转成草稿"}</button><button class="btn share-btn" data-action="share-imported-post" data-imported-id="${post.id}">一键转发</button><button class="btn" data-action="copy-imported-post" data-imported-id="${post.id}">复制原文</button><button class="btn" data-action="download-imported-images" data-imported-id="${post.id}">下载图片包</button><a class="btn" href="${esc(post.sourceUrl)}" target="_blank" rel="noopener noreferrer">查看原笔记</a></div><p class="archive-share-note">一键转发会打开手机系统分享面板；是否选择小红书并发送，仍由你确认。</p><button class="text-btn danger-text archive-delete" data-action="request-delete-imported" data-imported-id="${post.id}">从当前内容库移除</button></div></section></div>`;
}

function importedPostDeleteConfirmView() {
  const post = importedPosts.find(item => item.id === state.archiveDeleteTargetId);
  if (!post) return "";
  return `<div class="archive-dialog-backdrop confirm-backdrop" data-action="cancel-delete-imported"><section class="archive-confirm" role="alertdialog" aria-modal="true" aria-labelledby="archive-confirm-title" data-dialog-panel><span class="confirm-mark">!</span><h2 id="archive-confirm-title">移除这篇内容？</h2><p>《${esc(post.title)}》会从当前浏览器的内容库隐藏，但不会删除小红书原笔记，也可以稍后恢复。</p><div class="actions"><button class="btn" data-action="cancel-delete-imported">取消</button><button class="btn danger-btn" data-action="confirm-delete-imported" data-imported-id="${post.id}">确认移除</button></div></section></div>`;
}

function contentRecordsLibraryView(all, filteredCount) {
  return `<div role="tabpanel" aria-label="内容记录"><section class="panel backup-panel section"><div><p class="eyebrow">工作台备份</p><h2>把本机草稿带走</h2><p class="muted">备份可能包含你编辑的文案和训练链接。文件只在浏览器本地生成或读取，不会上传到本站服务器。</p></div><div class="actions compact"><button class="btn primary" data-action="export-backup" ${all.length ? "" : "disabled"}>导出 JSON 备份</button><button class="btn" data-action="import-backup">导入并合并备份</button><input id="backup-input" class="visually-hidden" type="file" accept="application/json,.json" data-backup-input></div></section><section class="panel history-filters section" aria-label="历史内容筛选"><div><label class="label" for="history-query">搜索内容</label><input id="history-query" class="field" data-history-query value="${esc(state.historyQuery)}" placeholder="标题、正文、话题或场景"></div><div><label class="label" for="history-scene">场景</label><select id="history-scene" class="field" data-history-scene><option value="all">全部场景</option>${scenes.map(sceneData => `<option value="${sceneData.sceneId}" ${state.historySceneId === sceneData.sceneId ? "selected" : ""}>${esc(sceneData.contentTheme)}</option>`).join("")}</select></div><div><label class="label" for="history-status">状态</label><select id="history-status" class="field" data-history-status><option value="all">全部状态</option><option value="draft" ${state.historyStatus === "draft" ? "selected" : ""}>草稿/待重新导出</option><option value="exported" ${state.historyStatus === "exported" ? "selected" : ""}>已导出/系统分享</option><option value="published" ${state.historyStatus === "published" ? "selected" : ""}>已人工发布（本机标记）</option></select></div><div class="filter-result"><strong data-history-count>${filteredCount}</strong><span>条匹配内容</span></div></section><section id="history-results" class="section">${historyResultsView(all)}</section></div>`;
}

function historyView() {
  const all = records();
  const activeArchiveCount = activeImportedPosts().length;
  const filteredCount = all.filter(content => matchesHistoryRecord(content, state.historyQuery, state.historySceneId, state.historyStatus)).length;
  const tabContent = state.libraryTab === "archive" ? importedPostsLibraryView() : state.libraryTab === "movements" ? movementLibraryView() : contentRecordsLibraryView(all, filteredCount);
  return `<section class="section page-intro library-intro"><div class="section-head"><div><p class="eyebrow">内容与动作素材库</p><h1>历史图文、动作介绍和草稿，都放在这里。</h1></div><button class="btn primary" data-nav="workbench">新建内容</button></div><p class="muted">先复用你账号里的历史图文，也可以从动作素材生成新内容；编辑后的草稿和版本继续保存在内容记录中。</p></section><div class="library-tabs" role="tablist" aria-label="素材库分类"><button role="tab" aria-selected="${state.libraryTab === "archive"}" class="${state.libraryTab === "archive" ? "active" : ""}" data-library-tab="archive"><span>我的历史图文</span><strong>${activeArchiveCount}</strong></button><button role="tab" aria-selected="${state.libraryTab === "movements"}" class="${state.libraryTab === "movements" ? "active" : ""}" data-library-tab="movements"><span>动作素材</span><strong>${trainingVisuals.length}</strong></button><button role="tab" aria-selected="${state.libraryTab === "content"}" class="${state.libraryTab === "content" ? "active" : ""}" data-library-tab="content"><span>内容记录</span><strong>${all.length}</strong></button></div>${tabContent}${importedPostDetailView()}${importedPostDeleteConfirmView()}`;
}

function xhsView() {
  return `<section class="section page-intro"><span class="badge">官方分享能力已确认 · 当前网站未获权</span><h1>可以申请“带素材进入发布器”，不能假装后台自动发笔记。</h1><p class="muted">2026-08-26 重新核验小红书官方分享开放平台。官方提供 Web、iOS、Android、HarmonyOS 客户端分享能力，但需要企业/应用登记、AppKey 和平台审核，用户仍需在小红书 App 内确认发布。</p></section><section class="capability-grid section"><article class="panel capability yes"><span>当前可用</span><h2>内容自动生成</h2><p>本站本地模板每天准备一条，无 AI 密钥也可运行；它不是小红书官方生成能力。</p></article><article class="panel capability yes"><span>当前可用</span><h2>图片包与文案</h2><p>一次导出全部 1080×1440 PNG，并复制完整发布文案。</p></article><article class="panel capability pending"><span>官方能力 · 待申请</span><h2>客户端分享 SDK</h2><p>可把图片或视频带入小红书 App 发布工具；需审核通过的 AppKey 和受支持运行环境。</p></article><article class="panel capability pending"><span>官方限制</span><h2>标题、正文和话题</h2><p>官方 FAQ 说明分享 SDK 已限制自动填充标题、文案和话题，因此仍需复制或人工确认。</p></article><article class="panel capability no"><span>未确认公开能力</span><h2>服务器静默自动发布</h2><p>没有查到面向一般开发者的官方接口。本站不会模拟登录、读取 Cookie 或调用私有接口。</p></article><article class="panel capability no"><span>当前没有</span><h2>官方流量和收入回传</h2><p>访问、开始和完成只是当前浏览器的本机体验，不是小红书曝光、互动或真实收入。</p></article></section><section class="notice section"><strong>今天能做到：自动准备内容，一次准备素材，再由你去小红书确认发布。</strong><p>要把“系统分享”升级为官方分享，还需要小红书审核通过的企业/应用、AppKey、服务端签名、公网媒体地址和真机验证。</p></section>`;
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
  const routeSceneId = query.get("scene_id") || "";
  const source = query.get("source") || "";
  const isPublicPlanner = source === "public_planner";
  const sceneId = isPublicPlanner ? Object.entries(PUBLIC_SCENE_ALIASES).find(([, alias]) => alias === routeSceneId)?.[0] || routeSceneId : routeSceneId;
  const sceneData = scenes.find(item => item.sceneId === sceneId);
  const content = records().find(item => item.contentId === contentId);
  const visitKey = `visit-${contentId}`;
  if (content && contentId && !sessionStorage.getItem(visitKey)) {
    sessionStorage.setItem(visitKey, "1");
    content.metrics.visits += 1;
    upsert(content);
  }
  const events = getSessionEvents(contentId);
  const durationValue = query.get("duration") || String(sceneData?.durationMinutes || 30);
  const durationDetails = durationPlanDetails(durationValue, sceneData?.durationMinutes || 30);
  const requestedDuration = durationDetails.minutes;
  const planExercises = planExercisesFor(sceneId, { place: "gym", equipment: "machines", condition: "normal" }, requestedDuration);
  const offer = safeOfferConfig();
  document.querySelector("#app").innerHTML = `<section class="panel landing"><div class="landing-head"><span class="badge dark">她开练 · 今日训练</span><h1>${esc(sceneData?.contentTheme || "训练场景已带入")}</h1><p>${isPublicPlanner ? "这是刚刚根据你的选择生成的训练。" : "这个入口继承了笔记对应的训练场景。"} 数据只在当前浏览器记录，不是小红书官方数据。</p></div><div class="landing-body">${!content && !isPublicPlanner ? `<div class="notice"><strong>当前设备没有找到原草稿</strong><p>链接参数仍可用于体验，但这台设备不会产生可回查的内容归因记录。</p></div>` : ""}<div class="offer"><span class="badge">${esc(content?.priceLabel || "免费体验")}</span><h2>${esc(content?.offerTitle || "今天的训练清单已经准备好")}</h2><p class="muted">${esc(content?.offerSummary || `约 ${durationDetails.label}，先按自己的状态完成，不用追求一次做到满分。`)}</p><button class="btn primary" data-training="offer" ${events.offer ? "disabled" : ""}>${events.offer ? "本次已领取" : esc(content?.ctaLabel || "领取并开始")}</button><p class="field-help">当前入口不收款，点击不代表收入。</p></div><div class="training-steps"><div class="${events.offer ? "done" : "active"}"><span>1</span><strong>领取清单</strong></div><div class="${events.start ? "done" : events.offer ? "active" : ""}"><span>2</span><strong>开始训练</strong></div><div class="${events.complete ? "done" : events.start ? "active" : ""}"><span>3</span><strong>完成训练</strong></div></div><section class="training-plan"><div class="section-head"><div><p class="eyebrow">动作安排</p><h2>照着顺序完成</h2></div><span class="badge">${esc(durationDetails.label)}</span></div><ol class="exercise-list">${planExercises.map((exercise, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span><div><em class="exercise-focus">${esc(exercise.focus)}</em><strong>${esc(exercise.name)}</strong><b>${esc(exercise.prescription)}</b><p>${esc(exercise.cue)}</p><small>替代：${esc(exercise.alternative)}</small></div></li>`).join("")}</ol></section><div class="actions"><button class="btn primary" data-training="start" ${events.start ? "disabled" : ""}>${events.start ? "本次已开始" : "开始今天训练"}</button><button class="btn" data-training="complete" ${events.complete ? "disabled" : ""}>${events.complete ? "本次已完成" : "完成训练"}</button><a class="btn" href="./">返回首页</a></div><p id="training-status" class="training-status" role="status">${esc(state.trainingMessage)}</p><div class="paid-next"><div><span class="badge">下一步</span><h2>${esc(offer.name)}</h2><p>${esc(offer.summary)}</p></div>${offer.checkoutUrl ? `<a class="btn primary" href="${esc(offer.checkoutUrl)}" target="_blank" rel="noopener noreferrer">${esc(offer.price)} · 查看计划</a>` : `<button class="btn" disabled>付费入口待配置</button>`}</div><details class="technical-details"><summary>查看入口参数</summary><dl class="conditions">${[["scene_id", routeSceneId], ["content_id", contentId], ["source", source], ["duration", durationDetails.label], ["goal", query.get("goal") || ""]].map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl></details></div></section>`;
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

function refreshImportedPostsResults() {
  const results = document.querySelector("#archive-results");
  if (results) results.innerHTML = importedPostsResultsView();
  const count = activeImportedPosts().filter(post => matchesImportedPost(post, state.archiveQuery, state.archiveSceneId)).length;
  const countElement = document.querySelector("[data-archive-count]");
  if (countElement) countElement.textContent = String(count);
}

function refreshMovementResults() {
  const results = document.querySelector("#movement-results");
  if (results) results.innerHTML = movementLibraryResultsView();
  const count = trainingVisuals.filter(item => matchesMovement(item, state.movementQuery, state.movementGroup, state.movementFormulaId)).length;
  const countElement = document.querySelector("[data-movement-count]");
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
  document.querySelector("[data-archive-query]")?.addEventListener("input", event => { state.archiveQuery = event.target.value; refreshImportedPostsResults(); });
  document.querySelector("[data-archive-scene]")?.addEventListener("change", event => { state.archiveSceneId = event.target.value; refreshImportedPostsResults(); });
  document.querySelector("[data-movement-query]")?.addEventListener("input", event => { state.movementQuery = event.target.value; refreshMovementResults(); });
  document.querySelector("[data-movement-group]")?.addEventListener("change", event => { state.movementGroup = event.target.value; refreshMovementResults(); });
  document.querySelector("[data-movement-formula]")?.addEventListener("change", event => { state.movementFormulaId = event.target.value; refreshMovementResults(); });
  document.querySelector("[data-imported-scene]")?.addEventListener("change", event => {
    const postId = event.target.dataset.importedId;
    const sceneId = event.target.value;
    const next = { ...state.importedPostSceneAssignments };
    if (scenes.some(sceneData => sceneData.sceneId === sceneId)) next[postId] = sceneId;
    else delete next[postId];
    state.importedPostSceneAssignments = saveImportedPostSceneAssignments(next);
    render();
    toast(sceneId ? "训练场景已确认，转换草稿时会使用这个入口" : "已改为未分类，不会绑定训练入口");
  });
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
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    if (!copied) throw new Error("浏览器没有允许复制，请从发布包中的文案文件复制");
    return true;
  }
}

async function shareImportedPost(post) {
  const sourceUrl = safeOwnedSourceUrl(post?.sourceUrl);
  const topics = (post?.topics || []).slice(0, 6).map(topic => `#${topic}`).join(" ");
  if (navigator.share && sourceUrl) {
    try {
      await navigator.share({ title: post.title, text: [post.title, topics].filter(Boolean).join("\n\n"), url: sourceUrl });
      return "shared";
    } catch (error) {
      if (error?.name === "AbortError") return "cancelled";
    }
  }
  await copyText(importedPostShareText(post));
  return "copied";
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

const movementImageCache = new Map();

function loadMovementAtlas(item) {
  if (movementImageCache.has(item.image)) return movementImageCache.get(item.image);
  const pending = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`「${item.name}」动作图片读取失败`));
    image.src = item.image;
  });
  movementImageCache.set(item.image, pending);
  return pending;
}

function drawMovementTile(context, image, item, x, y, width, height) {
  const tileWidth = image.naturalWidth / item.columns;
  const tileHeight = image.naturalHeight / item.rows;
  const sourceX = (item.index % item.columns) * tileWidth;
  const sourceY = Math.floor(item.index / item.columns) * tileHeight;
  const sourceRatio = tileWidth / tileHeight;
  const targetRatio = width / height;
  let cropX = sourceX;
  let cropY = sourceY;
  let cropWidth = tileWidth;
  let cropHeight = tileHeight;
  if (sourceRatio > targetRatio) {
    cropWidth = tileHeight * targetRatio;
    cropX += (tileWidth - cropWidth) / 2;
  } else if (sourceRatio < targetRatio) {
    cropHeight = tileWidth / targetRatio;
    cropY += (tileHeight - cropHeight) / 2;
  }
  context.drawImage(image, cropX, cropY, cropWidth, cropHeight, x, y, width, height);
}

function canvasBlob(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("图片生成失败")), "image/png"));
}

function drawWrappedLines(context, text, x, y, maxWidth, lineHeight, maxLines = 8) {
  const lines = wrapText(context, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

function movementPublishCopy(item) {
  const sceneTitles = item.sceneIds.map(sceneId => scenes.find(sceneData => sceneData.sceneId === sceneId)?.contentTheme).filter(Boolean);
  const title = `${item.name}动作要点｜组次和替代方案`;
  const body = `${item.name}\n\n${item.intro}\n\n建议组次：${item.prescription}\n动作提示：${item.cue}\n器械不合适时：${item.alternative}\n\n可放进：${sceneTitles.join("、")}。动作感受会因重量、活动范围和个人状态而变化，不需要为了追次数硬撑。出现明显疼痛或异常不适时停止训练。`;
  const topics = ["她开练", "女生健身", item.name, item.group, "动作讲解"].map(topic => `#${topic}`).join(" ");
  return `${title}\n\n${body}\n\n${topics}\n\n评论区引导：你更需要这个动作的器械替代，还是完整训练顺序？`;
}

function movementFileStem(item) {
  return item.name.replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "-");
}

async function movementImageBlob(item) {
  const image = await loadMovementAtlas(item);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const context = canvas.getContext("2d");
  context.fillStyle = "#ebe6dc";
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawMovementTile(context, image, item, 0, 0, canvas.width, canvas.height);
  return canvasBlob(canvas);
}

async function movementCardBlob(item, variant = 0) {
  const image = await loadMovementAtlas(item);
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext("2d");
  context.fillStyle = variant === 1 ? "#edf3ee" : variant === 2 ? "#f4ead6" : "#f6f4ee";
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  context.fillStyle = "#355f50";
  context.font = '700 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("她开练 · 动作素材", 70, 80);

  if (variant === 0) {
    context.fillStyle = "#18251f";
    context.font = '800 78px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedLines(context, item.name, 70, 185, 940, 92, 2);
    context.fillStyle = "#c76853";
    context.font = '700 32px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText(item.tag, 70, 275);
    context.save();
    roundedRect(context, 70, 320, 940, 940, 42);
    context.clip();
    drawMovementTile(context, image, item, 70, 320, 940, 940);
    context.restore();
    context.fillStyle = "#18251f";
    context.font = '800 38px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText(item.prescription, 70, 1340);
    context.fillStyle = "rgba(24,37,31,.58)";
    context.font = '500 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.textAlign = "right";
    context.fillText("保存后可直接作为 3:4 轮播封面", 1010, 1340);
    context.textAlign = "left";
  } else if (variant === 1) {
    context.save();
    roundedRect(context, 70, 120, 390, 390, 34);
    context.clip();
    drawMovementTile(context, image, item, 70, 120, 390, 390);
    context.restore();
    context.fillStyle = "#c76853";
    context.font = '700 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText(item.group, 510, 155);
    context.fillStyle = "#18251f";
    context.font = '800 58px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedLines(context, item.name, 510, 230, 500, 68, 2);
    context.fillStyle = "rgba(24,37,31,.68)";
    context.font = '500 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedLines(context, item.intro, 510, 390, 500, 45, 3);
    [["建议组次", item.prescription], ["器械", item.equipment], ["关注方向", item.focus]].forEach(([label, value], index) => {
      const x = 70 + index * 320;
      context.fillStyle = "rgba(255,255,255,.82)";
      roundedRect(context, x, 560, 300, 150, 26);
      context.fill();
      context.fillStyle = "rgba(24,37,31,.52)";
      context.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
      context.fillText(label, x + 26, 605);
      context.fillStyle = "#18251f";
      context.font = '800 30px "PingFang SC", "Microsoft YaHei", sans-serif';
      drawWrappedLines(context, value, x + 26, 655, 248, 38, 2);
    });
    context.fillStyle = "#c76853";
    context.font = '800 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText("动作提示", 70, 805);
    context.fillStyle = "#18251f";
    context.font = '650 42px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedLines(context, item.cue, 70, 870, 940, 60, 5);
    context.fillStyle = "rgba(255,255,255,.82)";
    roundedRect(context, 70, 1160, 940, 160, 28);
    context.fill();
    context.fillStyle = "#c76853";
    context.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText("器械不合适时", 100, 1210);
    context.fillStyle = "#18251f";
    context.font = '800 40px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText(item.alternative, 100, 1275);
  } else {
    context.fillStyle = "#18251f";
    context.font = '800 66px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText(`${item.name}怎么安排？`, 70, 180);
    context.fillStyle = "rgba(24,37,31,.7)";
    context.font = '500 36px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedLines(context, item.intro, 70, 265, 940, 54, 4);
    context.save();
    roundedRect(context, 70, 500, 450, 450, 36);
    context.clip();
    drawMovementTile(context, image, item, 70, 500, 450, 450);
    context.restore();
    context.fillStyle = "#18251f";
    context.font = '800 34px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText("放回完整训练里", 580, 550);
    context.fillStyle = "rgba(24,37,31,.7)";
    context.font = '500 30px "PingFang SC", "Microsoft YaHei", sans-serif';
    const sceneTitles = item.sceneIds.map(sceneId => scenes.find(sceneData => sceneData.sceneId === sceneId)?.contentTheme).filter(Boolean).slice(0, 4);
    drawWrappedLines(context, sceneTitles.map(title => `• ${title}`).join("\n"), 580, 620, 430, 50, 7);
    context.fillStyle = "#18251f";
    roundedRect(context, 70, 1030, 940, 245, 32);
    context.fill();
    context.fillStyle = "#ffffff";
    context.font = '800 34px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText("训练边界", 110, 1095);
    context.fillStyle = "rgba(255,255,255,.75)";
    context.font = '500 29px "PingFang SC", "Microsoft YaHei", sans-serif';
    drawWrappedLines(context, "图片用于辨认动作，不代表只有一个部位参与。动作感受因人而异，明显疼痛或异常不适时停止训练。", 110, 1155, 860, 46, 4);
    context.fillStyle = "rgba(24,37,31,.55)";
    context.font = '500 25px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText("发布前请核对动作与场景；不包装成医疗诊断。", 70, 1360);
  }
  return canvasBlob(canvas);
}

async function exportMovementImage(item) {
  download(await movementImageBlob(item), `${movementFileStem(item)}-动作图.png`);
}

async function exportMovementPack(item) {
  const files = [];
  for (let variant = 0; variant < 3; variant += 1) {
    const blob = await movementCardBlob(item, variant);
    files.push({ name: `${String(variant + 1).padStart(2, "0")}-${["动作封面", "动作要点", "训练安排"][variant]}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  files.push({ name: "发布文案.txt", data: new TextEncoder().encode(movementPublishCopy(item)) });
  download(zipFiles(files), `${movementFileStem(item)}-发布素材.zip`);
  return files.length - 1;
}

async function exportAllMovementCards() {
  const files = [];
  for (let index = 0; index < trainingVisuals.length; index += 1) {
    const item = trainingVisuals[index];
    const blob = await movementCardBlob(item, 0);
    files.push({ name: `${String(index + 1).padStart(2, "0")}-${movementFileStem(item)}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  const indexText = trainingVisuals.map((item, index) => `${index + 1}. ${item.name}｜${item.prescription}｜${item.cue}｜替代：${item.alternative}`).join("\n");
  files.push({ name: "动作索引.txt", data: new TextEncoder().encode(indexText) });
  download(zipFiles(files), `她开练-${trainingVisuals.length}个动作卡.zip`);
  return trainingVisuals.length;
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

async function exportAllCards(content, includeCopy = false) {
  const files = [];
  for (let index = 0; index < content.cards.length; index += 1) {
    const blob = await cardBlob(content, index);
    files.push({ name: `${String(index + 1).padStart(2, "0")}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  if (includeCopy) files.push({ name: "发布文案.txt", data: new TextEncoder().encode(fullCopy(content)) });
  download(zipFiles(files), `${content.contentId}-carousel.zip`);
  return content.cards.length;
}

async function exportImportedPost(post) {
  const files = [];
  for (let index = 0; index < post.images.length; index += 1) {
    const response = await fetch(post.images[index]);
    if (!response.ok) throw new Error(`第 ${index + 1} 张历史图片读取失败`);
    files.push({ name: `${String(index + 1).padStart(2, "0")}.webp`, data: new Uint8Array(await response.arrayBuffer()) });
  }
  files.push({ name: "原笔记文案.txt", data: new TextEncoder().encode(importedPostCopy(post)) });
  download(zipFiles(files), `${post.date}-${post.id}-历史图文.zip`);
  return post.images.length;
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
  if (button) { button.disabled = true; button.textContent = button.dataset.busyLabel || "处理中…"; }
  try { await task(); } catch (error) { toast(error?.message || "操作失败，请重试"); }
  finally { if (button && document.contains(button)) { button.disabled = false; button.textContent = previous; } }
}

if (typeof document !== "undefined") {
  document.addEventListener("click", async event => {
    const nav = event.target.closest("[data-nav]");
    if (nav) { state.view = nav.dataset.nav; state.archiveDetailId = ""; state.archiveDeleteTargetId = ""; history.replaceState(null, "", location.pathname); render(); scrollTo(0, 0); return; }
    const libraryTab = event.target.closest("[data-library-tab]");
    if (libraryTab) {
      const requestedTab = libraryTab.dataset.libraryTab;
      state.libraryTab = ["archive", "movements", "content"].includes(requestedTab) ? requestedTab : "archive";
      render();
      document.querySelector(`[data-library-tab="${state.libraryTab}"]`)?.focus();
      return;
    }
    const plannerChoice = event.target.closest("[data-plan-field]");
    if (plannerChoice) {
      const field = plannerChoice.dataset.planField;
      if (Object.prototype.hasOwnProperty.call(state.plannerAnswers, field)) {
        state.plannerAnswers[field] = plannerChoice.dataset.planValue;
        state.plannerResult = null;
        render();
        document.querySelector(`[data-plan-field="${field}"][data-plan-value="${state.plannerAnswers[field]}"]`)?.focus();
      }
      return;
    }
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
    if (actionButton.classList.contains("archive-dialog-backdrop") && event.target !== actionButton) return;
    if (action === "enter-creator") { ensureDailyDraft(); state.view = "creator"; render(); scrollTo(0, 0); toast("今天的内容已经准备好"); return; }
    if (action === "enter-planner") { state.view = "planner"; render(); scrollTo(0, 0); return; }
    if (action === "open-movements") { state.view = "history"; state.libraryTab = "movements"; render(); scrollTo(0, 0); return; }
    if (action === "view-imported-post") {
      const post = activeImportedPosts().find(item => item.id === actionButton.dataset.importedId);
      if (!post) { toast("这篇内容已不在当前内容库"); return; }
      state.archiveDetailId = post.id;
      state.archiveImageIndex = 0;
      render();
      return;
    }
    if (action === "select-imported-image") {
      const post = activeImportedPosts().find(item => item.id === actionButton.dataset.importedId);
      if (!post) return;
      state.archiveImageIndex = Math.min(Math.max(Number(actionButton.dataset.imageIndex) || 0, 0), post.images.length - 1);
      render();
      return;
    }
    if (action === "close-imported-detail") {
      state.archiveDetailId = "";
      state.archiveDeleteTargetId = "";
      render();
      return;
    }
    if (action === "request-delete-imported") {
      const post = activeImportedPosts().find(item => item.id === actionButton.dataset.importedId);
      if (!post) return;
      state.archiveDeleteTargetId = post.id;
      render();
      return;
    }
    if (action === "cancel-delete-imported") {
      state.archiveDeleteTargetId = "";
      render();
      return;
    }
    if (action === "confirm-delete-imported") {
      const post = activeImportedPosts().find(item => item.id === actionButton.dataset.importedId);
      if (!post) return;
      state.deletedImportedPostIds = saveDeletedImportedPostIds([...state.deletedImportedPostIds, post.id]);
      state.archiveDetailId = "";
      state.archiveDeleteTargetId = "";
      render();
      toast(`《${post.title}》已从当前内容库移除`);
      return;
    }
    if (action === "restore-deleted-imported") {
      const restoredCount = state.deletedImportedPostIds.length;
      state.deletedImportedPostIds = saveDeletedImportedPostIds([]);
      render();
      toast(restoredCount ? `已恢复 ${restoredCount} 篇内容` : "没有需要恢复的内容");
      return;
    }
    if (action === "share-imported-post") {
      const post = activeImportedPosts().find(item => item.id === actionButton.dataset.importedId);
      if (!post) { toast("这篇内容已不在当前内容库"); return; }
      await runAction(actionButton, async () => {
        const result = await shareImportedPost(post);
        if (result === "shared") toast("已交给系统分享，是否发送仍由你确认");
        else if (result === "cancelled") toast("已取消转发，没有发送内容");
        else toast("当前设备未提供系统分享，原文和链接已复制");
      });
      return;
    }
    if (action === "use-imported-post") {
      const post = activeImportedPosts().find(item => item.id === actionButton.dataset.importedId);
      if (!post) { toast("暂时没有找到这篇历史图文"); return; }
      if (!post.sceneId) { toast("请先在详情里确认这篇内容对应的训练场景"); return; }
      state.content = createContentFromImportedPost(post);
      state.selectedSceneId = state.content.sceneId;
      state.cardIndex = 0;
      state.view = "workbench";
      upsert(state.content);
      render();
      setTimeout(() => document.querySelector("#editor")?.scrollIntoView({ behavior: "smooth" }), 0);
      toast(`《${post.title}》已转成可编辑草稿`);
      return;
    }
    if (action === "copy-imported-post") {
      const post = importedPosts.find(item => item.id === actionButton.dataset.importedId);
      if (!post) { toast("暂时没有找到这篇历史图文"); return; }
      await runAction(actionButton, async () => { await copyText(importedPostCopy(post)); toast("历史原文复制成功"); });
      return;
    }
    if (action === "download-imported-images") {
      const post = importedPosts.find(item => item.id === actionButton.dataset.importedId);
      if (!post) { toast("暂时没有找到这篇历史图文"); return; }
      await runAction(actionButton, async () => { const count = await exportImportedPost(post); toast(`${count} 张历史原图和原文已打包`); });
      return;
    }
    if (action === "reset-movement-filters") {
      state.movementQuery = "";
      state.movementGroup = "all";
      state.movementFormulaId = "all";
      render();
      toast("动作筛选已清除");
      return;
    }
    if (action === "filter-formula") {
      const formula = trainingDayFormulas.find(item => item.id === actionButton.dataset.formulaId);
      if (!formula) return;
      state.movementQuery = "";
      state.movementGroup = "all";
      state.movementFormulaId = formula.id;
      render();
      setTimeout(() => document.querySelector("#movement-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
      toast(`正在查看「${formula.title}」可用动作`);
      return;
    }
    if (action === "quick-formula-plan") {
      const formula = trainingDayFormulas.find(item => item.id === actionButton.dataset.formulaId);
      if (!formula) return;
      state.plannerAnswers = { goal: formula.goal, duration: "50-60", place: "gym", equipment: "machines", condition: "normal" };
      state.plannerResult = createTrainingPlan(state.plannerAnswers);
      state.view = "planner";
      history.replaceState(null, "", location.pathname);
      render();
      setTimeout(() => document.querySelector("#plan-result")?.scrollIntoView({ behavior: "smooth" }), 0);
      toast(`「${formula.title}」完整训练日已生成`);
      return;
    }
    if (action === "download-movement-image") {
      const visual = trainingVisuals.find(item => item.id === actionButton.dataset.visualId);
      if (!visual) { toast("暂时没有找到这个动作素材"); return; }
      await runAction(actionButton, async () => { await exportMovementImage(visual); toast(`「${visual.name}」清晰动作图已下载`); });
      return;
    }
    if (action === "download-movement-pack") {
      const visual = trainingVisuals.find(item => item.id === actionButton.dataset.visualId);
      if (!visual) { toast("暂时没有找到这个动作素材"); return; }
      await runAction(actionButton, async () => { const count = await exportMovementPack(visual); toast(`${count} 张 1080×1440 发布卡和文案已打包`); });
      return;
    }
    if (action === "download-all-movements") {
      await runAction(actionButton, async () => { const count = await exportAllMovementCards(); toast(`${count} 个 1080×1440 动作卡已打包`); });
      return;
    }
    if (action === "use-visual-content") {
      const visual = trainingVisuals.find(item => item.id === actionButton.dataset.visualId);
      if (!visual) { toast("暂时没有找到这个动作素材"); return; }
      state.content = createContentFromVisual(visual);
      state.selectedSceneId = state.content.sceneId;
      state.cardIndex = 0;
      state.view = "workbench";
      upsert(state.content);
      render();
      setTimeout(() => document.querySelector("#editor")?.scrollIntoView({ behavior: "smooth" }), 0);
      toast(`已围绕「${visual.name}」生成完整内容包`);
      return;
    }
    if (action === "quick-plan") {
      const visual = trainingVisuals.find(item => item.id === actionButton.dataset.visualId);
      if (!visual) { toast("暂时没有找到这个动作的训练计划"); return; }
      state.plannerAnswers = { ...state.plannerAnswers, ...visual.answers };
      state.plannerResult = createTrainingPlan(state.plannerAnswers);
      state.view = "planner";
      history.replaceState(null, "", location.pathname);
      render();
      setTimeout(() => document.querySelector("#plan-result")?.scrollIntoView({ behavior: "smooth" }), 0);
      toast(`已按「${visual.name}」匹配今天的计划`);
      return;
    }
    if (action === "open-daily") {
      const daily = ensureDailyDraft();
      state.content = daily; state.dailyContentId = daily.contentId; state.selectedSceneId = daily.sceneId; state.cardIndex = 0; state.view = "workbench"; render();
      setTimeout(() => document.querySelector("#editor")?.scrollIntoView({ behavior: "smooth" }), 0); return;
    }
    if (action === "prepare-daily") {
      const daily = ensureDailyDraft();
      if (publishChecklist(daily).some(item => !item.complete)) { toast("今日内容还没有通过发布检查，请先编辑"); return; }
      await runAction(actionButton, async () => {
        let clipboardReady = false;
        try { clipboardReady = await copyText(fullCopy(daily)); } catch { clipboardReady = false; }
        const count = await exportAllCards(daily, true);
        daily.status = "素材已导出"; daily.updatedAt = new Date().toISOString(); upsert(daily); state.dailyContentId = daily.contentId; render();
        toast(clipboardReady ? `${count} 张图片和文案已打包，并已尝试复制文案` : `${count} 张图片和发布文案已完整打包`);
      });
      return;
    }
    if (action === "mark-daily-published") {
      const daily = ensureDailyDraft();
      if (missionStage(daily) < 2) { toast("请先准备图片和文案，再标记发布"); return; }
      if (publishChecklist(daily).some(item => !item.complete)) { toast("请先完成发布就绪检查"); return; }
      daily.status = "已人工发布（本机标记）"; daily.publishedAt = new Date().toISOString(); daily.updatedAt = daily.publishedAt; upsert(daily); render();
      toast("今天已在本机标记完成；没有代替你向小红书发布"); return;
    }
    if (action === "generate-plan") {
      state.plannerResult = createTrainingPlan(state.plannerAnswers);
      render();
      setTimeout(() => document.querySelector("#plan-result")?.scrollIntoView({ behavior: "smooth" }), 0);
      toast("今天的训练已经匹配好"); return;
    }
    if (action === "reset-plan") { state.plannerResult = null; render(); scrollTo(0, 0); return; }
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
      if (action === "copy-source-original") {
        const post = importedPosts.find(item => item.id === state.content.sourcePostId);
        if (!post) throw new Error("没有找到绑定的历史原文");
        await copyText(importedPostCopy(post)); toast("历史原文复制成功");
      }
      if (action === "download-source-images") {
        const post = importedPosts.find(item => item.id === state.content.sourcePostId);
        if (!post) throw new Error("没有找到绑定的历史图片");
        const count = await exportImportedPost(post); toast(`${count} 张历史原图和原文已打包`);
      }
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

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || (!state.archiveDetailId && !state.archiveDeleteTargetId)) return;
    if (state.archiveDeleteTargetId) state.archiveDeleteTargetId = "";
    else state.archiveDetailId = "";
    render();
  });

  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CARD_WIDTH, CARD_HEIGHT, BACKUP_APP, BACKUP_VERSION, scenes, plannerOptions, exercisePlans, trainingDayFormulas, trainingVisuals, importedPosts, trainingVisualsForScene, matchesMovement, movementPublishCopy, createContent, createContentFromVisual, createContentFromImportedPost, importedPostCopy, importedPostShareText, matchesImportedPost, normalizeDeletedImportedPostIds, normalizeImportedPostSceneAssignments, importedPostWithConfirmedScene, activeImportedPosts, normalizeContent, trainingEntryFor, safeTrainingEntry, safeOwnedSourceUrl, localDateKey, dailySceneFor, missionStage, recentMissionDays, safeOfferConfig, recommendScene, createTrainingPlan, scanRisks, fullCopy, publishChecklist, historyStatusGroup, matchesHistoryRecord, scenePerformance, createBackupBundle, parseBackupText, mergeContentRecords, moveItem, nextTrainingEvent, crc32, zipFiles, snapshotData, restoreVersion };
}
