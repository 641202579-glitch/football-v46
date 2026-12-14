const CN_MAP = APP_DATA.cn || {};
const LOGO_MAP = APP_DATA.logos || {};
(() => {
const P = { "e:": "https://a.espncdn.com/i/teamlogos/soccer/500/", "g:": "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/", "f:": "https://images.fotmob.com/image_resources/logo/teamlogo/" };
for (const k in LOGO_MAP) {
const v = LOGO_MAP[k];
if (typeof v === "string" && P[v.slice(0, 2)]) LOGO_MAP[k] = P[v.slice(0, 2)] + v.slice(2);
}
})();
const BK_MAP = APP_DATA.bk || {};
const LIVE_MAP = APP_DATA.live || {};
const HA_FORM = APP_DATA.haForm || {};
const REC_FORM = APP_DATA.recForm || [];
const V3_FEAT = APP_DATA.v3Feat || {};
const REC_V3 = APP_DATA.recV3 || [];
const FT_CACHE_KEY = "fb_live_ft_v3";
const FT_LOCAL_CACHE = (() => {
try { return JSON.parse(localStorage.getItem(FT_CACHE_KEY) || "{}") || {}; } catch (e) { return {}; }
})();
const FT_RESULTS = { ...(APP_DATA.ftResults || {}), ...FT_LOCAL_CACHE };
const HT_RESULTS = APP_DATA.htResults || {};
const HT_FIRST_MIN = APP_DATA.htFirstMin || {};
const HA_FORM_CN = {}, V3_FEAT_CN = {};
Object.keys(HA_FORM).forEach(k => {
const [lg, tm] = k.split("|");
HA_FORM_CN[lg + "|" + (CN_MAP[tm] || tm)] = HA_FORM[k];
});
Object.keys(V3_FEAT).forEach(k => {
const [lg, tm] = k.split("|");
V3_FEAT_CN[lg + "|" + (CN_MAP[tm] || tm)] = V3_FEAT[k];
});
const PALETTE = ["#059669","#0284c7","#2563eb","#7c3aed","#db2777","#d97706","#dc2626","#0d9488","#4f46e5","#ea580c"];
const LG_COLOR_MAP = {"德甲": {"fg": "#2563eb", "bg": "#eff6ff", "bd": "#bfdbfe"}, "苏超": {"fg": "#7c3aed", "bg": "#f5f3ff", "bd": "#ddd6fe"}, "丹麦超": {"fg": "#0891b2", "bg": "#ecfeff", "bd": "#a5f3fc"}, "葡超": {"fg": "#d97706", "bg": "#fffbeb", "bd": "#fde68a"}, "荷甲": {"fg": "#ea580c", "bg": "#fff7ed", "bd": "#fed7aa"}, "挪超": {"fg": "#4f46e5", "bg": "#eef2ff", "bd": "#c7d2fe"}, "瑞典超": {"fg": "#0d9488", "bg": "#f0fdfa", "bd": "#99f6e4"}, "芬兰超": {"fg": "#c026d3", "bg": "#fdf4ff", "bd": "#f5d0fe"}, "荷乙": {"fg": "#65a30d", "bg": "#f7fee7", "bd": "#d9f99d"}, "西甲": {"fg": "#db2777", "bg": "#fdf2f8", "bd": "#fbcfe8"}, "希超": {"fg": "#0284c7", "bg": "#f0f9ff", "bd": "#bae6fd"}, "法甲": {"fg": "#9333ea", "bg": "#faf5ff", "bd": "#e9d5ff"}, "土超": {"fg": "#b45309", "bg": "#fef3c7", "bd": "#fcd34d"}, "英超": {"fg": "#1d4ed8", "bg": "#dbeafe", "bd": "#93c5fd"}, "意甲": {"fg": "#0f766e", "bg": "#ccfbf1", "bd": "#5eead4"}, "比甲": {"fg": "#a21caf", "bg": "#fae8ff", "bd": "#f0abfc"}, "奥甲": {"fg": "#ca8a04", "bg": "#fefce8", "bd": "#fef08a"}, "中超": {"fg": "#b91c1c", "bg": "#fee2e2", "bd": "#fca5a5"}, "日职联": {"fg": "#0369a1", "bg": "#e0f2fe", "bd": "#7dd3fc"}, "印尼超": {"fg": "#7e22ce", "bg": "#f3e8ff", "bd": "#d8b4fe"}, "澳超": {"fg": "#c2410c", "bg": "#ffedd5", "bd": "#fdba74"}, "墨超": {"fg": "#4338ca", "bg": "#e0e7ff", "bd": "#a5b4fc"}, "美职联": {"fg": "#15803d", "bg": "#dcfce7", "bd": "#86efac"}, "德乙": {"fg": "#be185d", "bg": "#fce7f3", "bd": "#f9a8d4"}, "英冠": {"fg": "#1e40af", "bg": "#eff6ff", "bd": "#93c5fd"}, "法乙": {"fg": "#6d28d9", "bg": "#ede9fe", "bd": "#c4b5fd"}, "意乙": {"fg": "#9a3412", "bg": "#fff7ed", "bd": "#fdba74"}, "西乙": {"fg": "#334155", "bg": "#f1f5f9", "bd": "#cbd5e1"}};
function getLgColor(lg) {
return LG_COLOR_MAP[lg] || { fg: "#9f1224", bg: "#ffe4e6", bd: "#f4b4bc" };
}
function lgBadgeStyle(lg) {
const c = getLgColor(lg);
return `background:${c.bg};border-color:${c.bd};color:${c.fg};`;
}
function lgPillStyle(lg, isActive) {
const c = getLgColor(lg);
if (isActive) {
return `background:${c.fg};color:#ffffff;border-color:${c.fg};box-shadow:0 4px 12px rgba(15,23,42,0.18);font-weight:700;`;
}
return `background:${c.bg};color:${c.fg};border-color:${c.bd};font-weight:700;`;
}
function cn(enName) { return CN_MAP[enName] || enName || ""; }
function fmtDec(v) { return (v != null && !isNaN(v)) ? Number(v).toFixed(2) : "-"; }
function fmtAh(v) {
if (v == null || isNaN(v)) return "-";
const n = Number(v);
return n > 0 ? ("+" + n) : String(n);
}
function fmtOu(v) { return (v != null && !isNaN(v)) ? (String(Number(v)) + "球") : "-"; }
function fmtMove(cur, open, mode = "dec") {
if (cur == null || isNaN(cur)) return `<span style="color:var(--subtle)">-</span>`;
const txt = mode === "ah" ? fmtAh(cur) : (mode === "ou" ? fmtOu(cur) : fmtDec(cur));
if (open == null || isNaN(open)) return `<span class="mv-eq">${txt}</span>`;
const c = Number(cur), o = Number(open);
let diff = 0;
if (mode === "ah") {
if ((c <= 0 && o <= 0) || (c >= 0 && o >= 0)) diff = Math.abs(c) - Math.abs(o);
else diff = (-c) - (-o);
} else {
diff = c - o;
}
if (diff > 0.004) return `<span class="mv-up" title="初盘 ${mode==='ah'?fmtAh(o):(mode==='ou'?fmtOu(o):fmtDec(o))} → 上涨">${txt}<span class="mv-arr">↑</span></span>`;
if (diff < -0.004) return `<span class="mv-down" title="初盘 ${mode==='ah'?fmtAh(o):(mode==='ou'?fmtOu(o):fmtDec(o))} → 下调">${txt}<span class="mv-arr">↓</span></span>`;
return `<span class="mv-eq">${txt}</span>`;
}
function fracToDec(s) {
if (!s) return null;
const t = String(s).trim().toUpperCase();
if (t === "EVS" || t === "EVEN") return 2.0;
const m = t.match(/^(\d+)\/(\d+)$/);
if (m && +m[2] > 0) return +(1 + (+m[1]) / (+m[2])).toFixed(2);
const n = parseFloat(t); return isNaN(n) ? null : +n.toFixed(2);
}
function amerToDec(a) {
if (a == null) return null;
const s = String(a).trim().toUpperCase();
if (s === "EVEN" || s === "EVS") return 2.0;
const v = parseFloat(s); if (isNaN(v)) return null;
if (v >= 100) return +(1 + v / 100).toFixed(2);
if (v <= -100) return +(1 + 100 / Math.abs(v)).toFixed(2);
return null;
}
function parseNumLine(s) {
if (s == null) return null;
const v = parseFloat(String(s).trim().replace(/^[ouOU]/, ""));
return isNaN(v) ? null : v;
}
function getMarketMoveAlerts(m) {
if (!m || !m.hasOdds) return [];
const co = getCardOdds(m);
const alerts = [];
const oOpen = co.ouO?.[0], oCur = co.ouC?.[0];
const lineOpen = co.ouO?.[1], lineCur = co.ouC?.[1];
if (oOpen != null && oCur != null) {
const diff = +(oCur - oOpen).toFixed(2);
if (diff <= -0.06) {
alerts.push({ cls: "mkt-hot", txt: `🔥 砸盘大水 ${oOpen}→${oCur} (${diff})`, isDrop: true });
} else if (diff <= -0.03) {
alerts.push({ cls: "mkt-warn", txt: `📉 大2.5降水 ${oOpen}→${oCur} (${diff})`, isDrop: true });
} else if (diff >= 0.06) {
alerts.push({ cls: "mkt-cool", txt: `⚠️ 临场大水升 ${oOpen}→${oCur} (+${diff})`, isDrop: false });
}
}
if (lineOpen != null && lineCur != null && lineCur !== lineOpen) {
if (lineCur > lineOpen) {
alerts.push({ cls: "mkt-hot", txt: `⬆️ 大小升盘 ${fmtOu(lineOpen)}→${fmtOu(lineCur)}`, isDrop: true });
} else {
alerts.push({ cls: "mkt-cool", txt: `⬇️ 大小降盘 ${fmtOu(lineOpen)}→${fmtOu(lineCur)}`, isDrop: false });
}
}
if (!alerts.length && m.dp != null && m.dp >= 0.025) {
alerts.push({ cls: "mkt-warn", txt: `📈 隐含大球 +${(m.dp*100).toFixed(1)}%`, isDrop: true });
}
return alerts;
}
window.quickPickTier = function(tier) {
curTier = tier;
const sel = document.getElementById("tierFilter");
if (sel) sel.value = tier;
document.querySelectorAll("#todayQuickStrip .quick-chip").forEach(b => {
b.classList.toggle("active", b.dataset.qtier === tier);
});
renderTodayKpis();
renderFixtures();
};
function getCardOdds(m) {
const b365EuO = m.bk?.eu?.find(x => Array.isArray(x) && x[0] === "Bet365");
const b365AhO = m.bk?.ah?.find(x => Array.isArray(x) && x[0] === "Bet365");
const b365OuO = m.bk?.ou?.find(x => Array.isArray(x) && x[0] === "Bet365");
const lv = m.live || null;
const dk = lv?.dk || null;
const b3 = lv?.b365 || null;
const euO = b365EuO ? [b365EuO[1], b365EuO[2], b365EuO[3]] : (dk?.euO || [m.euH, null, m.euA]);
const euC = (b3?.euC && b3.euC.some(v => v != null)) ? b3.euC : (dk?.euC || null);
const euSrc = (b3?.euC && b3.euC.some(v => v != null)) ? "B365" : (dk?.euC ? "DK" : "B365初");
const b365AhStd = b365AhO ? [b365AhO[2], b365AhO[1], b365AhO[3]] : [null, m.ah, null];
const hasDkAh = dk?.ahO && dk?.ahC && (dk.ahO[1] != null || dk.ahC[1] != null);
const ahO = hasDkAh ? dk.ahO : b365AhStd;
const ahC = hasDkAh ? dk.ahC : null;
const ahSrc = hasDkAh ? "DK" : "B365初";
const ouO = b365OuO ? [b365OuO[1], 2.5, b365OuO[2]] : [m.bO, 2.5, m.bU];
let ouC = null, ouSrc = "B365初";
if (m.liveO != null && m.liveU != null) {
ouC = [m.liveO, 2.5, m.liveU]; ouSrc = "手动即时";
} else if (b3?.ouC && b3.ouC[0] != null) {
ouC = b3.ouC; ouSrc = "B365";
} else if (dk?.ouC && dk.ouC[0] != null) {
ouC = dk.ouC; ouSrc = "DK";
}
return { euO, euC, euSrc, ahO, ahC, ahSrc, ouO, ouC, ouSrc };
}
function hashColor(s) { let h=0; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return PALETTE[h%PALETTE.length]; }
function crestHtml(enName, size = "") {
const cname = cn(enName);
const url = LOGO_MAP[enName] || "";
const abbr = cname.replace(/[^一-龥A-Za-z0-9]/g, "").slice(0, 2) || "?";
const bg = hashColor(enName || cname);
const cls = size ? `crest-wrap ${size}` : "crest-wrap";
if (url) {
return `<span class="${cls}"><img class="crest-img" src="${url}" alt="${cname}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="crest-fb" style="display:none;background:${bg}">${abbr}</span></span>`;
}
return `<span class="${cls}"><span class="crest-fb" style="background:${bg}">${abbr}</span></span>`;
}
const HANDBOOK = {
"德甲": { lvl: "⭐⭐⭐ 首选主战场", pros: ["强强对话(前5互殴)：2.5大球 83.7%，主盘赢 69.2% (+28.6%)", "临场大球大升≥4%：2.5大球 78.3%，主盘赢 74.7% (+39.7%)", "主让≥1.5 / 欧赔<1.35：2.5大球 82%+，主盘赢 58–61%", "两队场均射正≥9.5：2.5大球 70.1%，主盘赢 55.1%"], cons: ["临场小球大升≥4%（主盘仅43.2%）", "弱队主场打强队（43.2%）", "圣保利客场、多特主盘口（46.7%）"] },
"苏超": { lvl: "⭐⭐⭐ 唯一双口径正基准", pros: ["裁判 J Beaton(71.1%) / M MacDermid(62.0%)", "强强对话(前4互殴)与保级大战：主盘双双 64.6–64.8%", "进攻射正≥9.5(60.1%) / 被射正≥10.5(60.0%) / ≥9.5(56.7%)", "冲刺阶段29轮+：主盘赢 56.7% (+7.1%)"], cons: ["裁判 S McLean（45.1%，主盘仅40.9%）", "阿伯丁、邓迪联、圣米伦主场"] },
"葡超": { lvl: "⭐⭐ 强队/临场极准", pros: ["亚盘加深+大球升温≥2%：2.5大球 72.4%，主盘赢 61.5%", "临场大球大升≥4%：主盘赢 58.0% (+8.3%)", "两队场均射正≥9.5：主盘赢 57.4% (+7.8%)", "终盘欧赔<1.35(56.8%) / 周中比赛(56.8%)"], cons: ["弱队主场打强队（仅42.0%，主盘39.1%）", "圣克拉拉(33.8%)、卡萨皮亚主、国民客"] },
"荷甲": { lvl: "⭐⭐ 挑星标队与晚场", pros: ["临场大球大升≥4%：2.5大球 75.0%，主盘赢 61.4% (+15.8%)", "终盘平手/平半：主盘赢 56.0% (+5.8%)", "晚场≥18:00：2.5大球 64.7%，主盘赢 55.1% (+4.2%)", "PSV埃因霍温主客均85.4%，3.74球照赢65%+"], cons: ["保级大战（主盘40.6%）", "前5主场打后5主盘太深（41.7%）", "阿贾克斯/费耶诺德主盘均<50%"] },
"西甲": { lvl: "⭐⭐ 强攻局与早场极佳", pros: ["周末早场≤14:00：主盘赢 58.9% (+10.7%)", "临场大球大升≥4%：主盘赢 57.4% (+7.8%)", "两队场均总进球≥3.3(79.6%/主盘55.9%) / ≥3.0(71.2%)", "终盘大2.5在1.50–1.79区间：主盘赢 55.1%"], cons: ["周中比赛仅41.5%（大闷局）", "保级大战仅38.9%、晚场46.7%", "赫塔菲主场(24.4%)、皇马主盘(41.1%)、巴萨主场3.54深盘"] },
"希超": { lvl: "⭐⭐ 盘口极浅易偷鸡", pros: ["早场≤14:00：2.5大球 65.3%，主盘 2.29 球赢 69.2% (+29.3%)", "大球升温+2~4%：主盘赢 64.2% (+19.4%)", "周中(60.2%) / 两队场均失球≥3.2(59.3%) / 平手盘(57.9%)"], cons: ["客让0.5–0.75（仅31.6%）", "奥林匹亚科斯(主盘33.8%)、雅典AEK客场"] },
"法甲": { lvl: "⭐ 盯临场与几支神队", pros: ["大球升温+2~4%：2.5大球 71.7%，主盘赢 65.6% (+21.9%)", "强强对话(前5互殴)：2.5大球 71.1%，主盘赢 63.1%", "闷局反弹(近5场≤2.2)：主盘赢 57.9% / 进球之和≥3.2(55.5%)", "雷恩客场75%（主盘75.3%）、马赛主场70%"], cons: ["强队主场打弱队（主盘暴跌至34.5%！）", "保级大战(37.8%)、巴黎主场3.44深盘(45.1%)", "昂热(33.8%)、洛里昂客场(30.4%)"] },
"土超": { lvl: "⭐ 只抓豪门深盘", pros: ["终盘主让≥1.5：2.5大球 80.5%，主盘赢 60.4% (+13.0%)", "终盘大2.5 1.50–1.69：主盘赢 59.0% (+9.3%)", "终盘欧赔<1.35：2.5大球 78.0%，主盘赢 58.3%", "费内巴切主客双硬(60%+)"], cons: ["保级大战仅34.5%（ROI -36.1%！）", "贝西克塔斯(37.4%)、博德鲁姆(27.8%)、科贾埃利(29.8%)"] },
"英超": { lvl: "⚠️ 水分重，必须严选", pros: ["两队场均被射正≥10.5：2.5大球 67.9%，主盘赢 58.8% (+9.9%)", "裁判 A Taylor / S Attwell / S Barrott：主盘赢 56–59%", "后6保级大战：主盘赢 56.5% (+6.7%)", "终盘主让1.0–1.25：主盘赢 55.9% (+5.4%)"], cons: ["前6主场打后6（主盘仅33.9%！）", "主让≥1.5 / 欧赔<1.35 / 曼城主场(3.2+深盘亏)", "早场≤13:00、裁判 Kavanagh/Oliver、伯恩茅斯主场(35.6%)"] },
"意甲": { lvl: "⚠️ 宁缺毋滥", pros: ["周中/周五比赛：2.5大球 56.0%，主盘赢 59.6% (+11.3%)", "终盘主让1.0–1.25：主盘赢 57.9% (+9.1%)", "前6强强对话：主盘赢 54.9% (+3.9%)", "国米主场(66.7%)、拉齐奥主场、佛罗伦萨"], cons: ["近5场极热≥3.3追大（主盘仅38.9%）", "冲刺29轮+（仅40.5%）、客让≥1.0(44.3%)", "尤文(40.4%)、威尼斯主场(30.8%)"] },
"比甲": { lvl: "⚠️ 整体抽水最重", pros: ["终盘欧赔<1.35：2.5大球 68.2%，主盘赢 60.3% (+12.8%)", "终盘大2.5<1.50：主盘赢 56.4% (+6.3%)", "近5场≥3.3(56.1%) / 保级大战(55.0%)"], cons: ["被射正≥10.5在比甲是大坑（主盘仅36.4%！）", "平手盘、早场/周中、鲁汶(39.8%)、标准列日主"] },
"中超": { lvl: "⭐⭐⭐ 亚洲第一大球联赛", pros: ["5年1,266场场均 3.02 球，2.5大球高达 57.6%（高于英超/法甲）", "强队欧赔<1.50（377场）：2.5大球飙至 69.2%！", "周中夜场（566场）：2.5大球 59.0% 节奏极快", "上海海港、北京国安、山东泰山、浙江队常年高大球"], cons: ["平赔≤3.30且最低胜赔≥2.05胶着局：小2.5达 59.9%", "保级生死战下半程末段需防小球（2026赛季11月8日已收官）"] },
"日职联": { lvl: "🧊 传控严谨·小球猎场", pros: ["5年1,543场场均 2.57 球，小2.5占比 52.0% 体系严密", "平赔≤3.30+胜赔≥2.05胶着局（580场）：小2.5高达 59.3%！", "大球仅抓强弱分明欧赔<1.55（大球率54.5%）或横滨水手/川崎开放局"], cons: ["盲追平手盘大球极亏（町田泽维亚、福冈黄蜂、东京绿茵偏小）", "早场慢热半场0-0率高，大球宜等走地"] },
"印尼超": { lvl: "⭐ B级均衡·亚洲晚间档", pros: ["近3季900场实测：场均 2.76 球，2.5大球 52.8%（三季 54%/48%/56%），北京时间 16:30–20:30 晚间黄金档", "强弱分化与主客场极度鲜明：PSBS比亚克主场(67.6%)、阿雷马主场(60.8%)、佩西克谏义里客场(64.7%)、巴里托客场(64.3%)开放度高"], cons: ["整体偏均衡，不可无脑追大；望加锡PSM(40.2%)、泗水佩尔塞巴亚客场(37.3%)与低平赔胶着局需严防小球"] },
"澳超": { lvl: "⭐⭐⭐ 白天下午档·大球金矿", pros: ["北京时间 12:00–18:45 纯白天不熬夜开球", "本季2026-27实测：大2.5高达 60.6%，下半场有球率高达 81.8%，60'后有球 69.7%"], cons: ["赛季刚开赛 33 场样本仍在累积，需结合临场盘口追踪"] },
"瑞典超": { lvl: "⭐⭐ 北欧均衡·大球精选池", pros: ["2026赛季240场实测：场均 2.82 球，2.5大球 52.7%，双方进球 51.0%", "AIK索尔纳(70.0%)、布洛马波卡纳(63.3%)、天狼星(60.0%)、奥尔格里特(60.0%)开放度高"], cons: ["哥德堡盖斯(40.0%)、米亚尔比(43.3%)偏防守胶着；哈马比主客场大球分化极大(主64.3% vs 客35.7%)"] },
"芬兰超": { lvl: "🧊 北欧偏小球·严选猎场", pros: ["2026赛季177场实测：场均 2.61 球，2.5大球仅 45.0%（小2.5高达 55.0%），适合精抓小球", "大球只盯 HJK赫尔辛基(场均3.28球)、吉尼斯坦(场均3.09球)、埃尔维斯(场均3.11球) 等高产对攻队"], cons: ["冠军国际图尔库防守极硬（2.5大球仅 34.4%），瓦萨/拉赫蒂/图尔库TPS 均偏闷，切忌盲追大球"] },
"美职联": { lvl: "⭐⭐⭐ 美洲高产·大球金矿", pros: ["2026赛季532场实测：场均高达 3.23 球，2.5大球 64.1%，双方进球 63.5%", "北京时间上午 07:30–10:30 开球，白天看球不熬夜；迈阿密国际(77.8%)、芝加哥火焰(77.8%)、奥兰多城(77.1%)火力极强"], cons: ["西雅图海湾人(45.7%)、休斯敦迪纳摩(45.9%)偏稳健；跨时区长途客场注意轮换"] },
"墨超": { lvl: "⭐⭐ 上午档·美洲主力联赛", pros: ["北京时间上午 09:00–11:30 开球，白天不熬夜", "强弱分明场次与下半场体能下滑期容易出现连环进球"], cons: ["客场高原作战差异大，宜重点结合主客场拆分数据"] },
"德乙": { lvl: "⭐⭐⭐ 欧洲第3大球金矿", pros: ["5年1,341场 2.5大球高达 59.0%（仅次德甲/荷甲）", "2026-27样本外严选池：2.5大球 70.6%（ROI +9.0%！）", "欧赔<1.55强队局：2.5大球 67.0%；平手/平半互攻主盘赢 54.2%", "临场大球升温≥3%：2.5大球 66.2%"], cons: ["主让≥1.25深盘主盘赢率偏低(44.2%，防赢球输盘)", "临场大球降温场次果断放弃"] },
"英冠": { lvl: "⭐ 强队穿盘/胶着小球分明", pros: ["临场大球升温≥3%：2.5大球 60.4%，主盘赢 56.8%", "欧赔<1.55强队局：2.5大球 60.7%，主盘赢 53.2%", "主让≥1.0球：2.5大球 59.8%"], cons: ["5年基准大球仅 48.7%，平赔≤3.20且平手盘小球率 53%+", "一周双赛轮换局进攻效率下滑明显"] },
"法乙": { lvl: "🧊 欧洲顶级小球猎场", pros: ["5年1,487场小2.5占比高达 53.4%（场均仅2.51球）", "平赔≤3.20 + 平手/平半浅盘（579场）：小2.5高达 57.2%！", "大球仅看临场升温≥3%（主盘赢54.0%）或主让≥1球"], cons: ["盲追强队浅盘大球极易1-0/1-1闷平（欧赔<1.55主盘仅45%）"] },
"意乙": { lvl: "🧊 链式防守·高胜率小球池", pros: ["5年1,660场小2.5占比高达 53.7%（场均2.49球）", "平赔≤3.20 + 平手/平半浅盘（776场）：小2.5达 56.8%！", "大球只抓欧赔<1.55悬殊局（2.5大球 61.3%，主盘赢 57.0%）"], cons: ["临场虚热升盘不升水易出1-1（升温局主盘仅45.7%）"] },
"西乙": { lvl: "🧊🧊 全欧第1小球金矿", pros: ["5年2,021场场均仅 2.39 球，小2.5基准高达 56.6% 全欧第一！", "平赔≤3.20 + 平手/平半局（816场）：小2.5飙至 63.0%（主盘赢51.9%）！", "大球仅限欧赔<1.55强弱悬殊局（2.5大球 60.3%，主盘赢 56.7%）"], cons: ["普通平手/平半追大球巨亏（大球率仅 40.3%！）"] }
};
const FACT = [1]; for (let i = 1; i <= 12; i++) FACT[i] = FACT[i - 1] * i;
const CAND_LINES = [1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.25, 3.5, 3.75, 4.0, 4.25];
function poisCdf2(lam) { return Math.exp(-lam) * (1 + lam + lam * lam / 2); }
function impliedLam(p) {
p = Math.min(0.96, Math.max(0.08, p));
let lo = 0.4, hi = 6.5;
for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (1 - poisCdf2(m) < p) lo = m; else hi = m; }
return (lo + hi) / 2;
}
function ouScore(tot, line) {
const q = Math.round(line * 4) % 2;
const ls = q !== 0 ? [line - 0.25, line + 0.25] : [line, line];
let s = 0; for (const l of ls) { if (tot > l) s += 0.5; else if (tot < l) s -= 0.5; } return s;
}
function fairMainLine(pOver) {
const lam = impliedLam(pOver);
const probs = []; for (let k = 0; k <= 12; k++) probs[k] = Math.exp(-lam) * Math.pow(lam, k) / FACT[k];
let bestL = 2.5, bestAbs = 99;
for (const l of CAND_LINES) {
let ev = 0; for (let k = 0; k <= 12; k++) ev += probs[k] * ouScore(k, l);
if (Math.abs(ev) < bestAbs) { bestAbs = Math.abs(ev); bestL = l; }
}
return bestL;
}
const TEAM_BY_KEY = {}, TEAM_BY_CN = {};
const TEAMS_LIST = APP_DATA.tms.map(t => {
const o = { lg:t[0], team:t[1], cn:cn(t[1]), tag:t[2]||"", p:t[3], ov:t[4], mWin:t[5], mRoi:t[6], hN:t[7], hOv:t[8], hLine:t[9], hMWin:t[10], hMRoi:t[11], h3:t[12], aN:t[13], aOv:t[14], aLine:t[15], aMWin:t[16], aMRoi:t[17], a3:t[18] };
TEAM_BY_KEY[o.lg + "|" + o.team] = o;
TEAM_BY_CN[o.lg + "|" + o.cn] = o;
return o;
});
const STATS26_BY_CN = {};
APP_DATA.fx.forEach(f => {
if (f[18]) STATS26_BY_CN[f[0] + "|" + cn(f[5])] = f[18];
if (f[19]) STATS26_BY_CN[f[0] + "|" + cn(f[6])] = f[19];
});
Object.entries(APP_DATA.extraStats26 || {}).forEach(([k, v]) => {
if (!STATS26_BY_CN[k]) STATS26_BY_CN[k] = v;
});
(() => {
const formToCn = s => String(s || "").replace(/W/g, "胜").replace(/D/g, "平").replace(/L/g, "负");
const hfByCn = {};
Object.entries(HA_FORM).forEach(([k, v]) => {
const idx = k.indexOf("|");
if (idx > 0) hfByCn[k.slice(0, idx) + "|" + cn(k.slice(idx + 1))] = v;
});
Object.entries(APP_DATA.standings || {}).forEach(([lg, rows]) => {
(rows || []).forEach(r => {
const key = lg + "|" + cn(r[0]);
if (STATS26_BY_CN[key]) return;
const p = r[2] || 0;
const gf = p > 0 ? +(r[6] / p).toFixed(2) : null;
const ga = p > 0 ? +(r[7] / p).toFixed(2) : null;
const hf = HA_FORM[lg + "|" + r[0]] || hfByCn[key] || null;
const l5g = hf ? +(((hf[1] || 0) + (hf[3] || 0)) / 2).toFixed(1) : (gf != null && ga != null ? +(gf + ga).toFixed(1) : null);
STATS26_BY_CN[key] = [r[1] || null, p, gf, ga, null, null, null, null, r[9] ?? null, formToCn(r[26]), l5g];
});
});
})();
// 北京时间校正：fx 里 印尼超/澳超/墨超/奥甲/荷乙/比甲/美职联/挪超 的开赛时间本身已是北京时间，不再 +8 小时；其余联赛 fx 为 UTC，仍 +8 小时
const FX_BJ_STORED_LGS = new Set(["印尼超", "澳超", "墨超", "奥甲", "荷乙", "比甲", "美职联", "挪超"]);
function toBjObj(dateStr, timeStr, lg) {
const [y, m, d] = dateStr.split("-").map(Number);
const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
const bj = new Date(Date.UTC(y, m - 1, d, hh, mm) + (FX_BJ_STORED_LGS.has(lg) ? 0 : 8) * 3600 * 1000);
const pad = n => String(n).padStart(2, "0");
const bjDate = `${bj.getUTCFullYear()}-${pad(bj.getUTCMonth()+1)}-${pad(bj.getUTCDate())}`;
const bjTime = `${pad(bj.getUTCHours())}:${pad(bj.getUTCMinutes())}`;
return { bjDate, bjTime, bjShort: `${pad(bj.getUTCMonth()+1)}-${pad(bj.getUTCDate())} ${bjTime}` };
}
const LG_BASE_PTS = {
"德甲":10, "挪超":9, "荷乙":9, "苏超":8, "德乙":7, "中超":6, "澳超":6, "丹麦超":5, "葡超":3, "荷甲":3, "美职联":8, "墨超":2, "瑞典超":2, "芬兰超":-3, "西甲":1, "希超":1, "奥甲":1, "印尼超":1,
"法甲":-2, "意甲":-2, "土超":-2, "日职联":-3, "英冠":-3, "法乙":-5, "意乙":-5, "英超":-6, "比甲":-8, "西乙":-8
};
const LG_TEAM_CNT = {
"英超":20,"西甲":20,"意甲":20,"德甲":18,"法甲":18,"荷甲":18,"葡超":18,"土超":18,"比甲":16,"希超":14,"苏超":12,
"中超":16,"日职联":20,"印尼超":18,"澳超":12,"墨超":18,"美职联":30,"德乙":18,"英冠":24,"法乙":18,"意乙":20,"西乙":22,"挪超":16,"瑞典超":16,"芬兰超":12,"荷乙":20,"丹麦超":12,"奥甲":12
};
const UNDER_LG_PTS = {
"西乙":12, "意乙":9, "法乙":9, "日职联":7, "意甲":6, "希超":6, "英冠":5,
"西甲":2, "比甲":2, "英超":0, "法甲":0, "葡超":-2, "印尼超":-2, "瑞典超":0, "芬兰超":7, "土超":-4, "奥甲":-4, "丹麦超":-10,
"中超":-14, "苏超":-14, "德乙":-14, "荷甲":-16, "德甲":-16, "挪超":-16, "荷乙":-16, "美职联":-14
};
const LG_ST_BASE = {"德甲": [6.05, 4.55], "荷甲": [5.39, 5.13], "德乙": [5.4, 4.67], "苏超": [5.0, 4.96], "意甲": [5.2, 4.69], "法甲": [5.26, 4.27], "土超": [5.32, 4.14], "比甲": [5.03, 4.37], "西甲": [5.17, 4.2], "西乙": [4.96, 3.84], "意乙": [4.71, 4.0], "英超": [4.85, 3.83], "法乙": [4.7, 3.91], "英冠": [4.66, 3.94], "葡超": [4.41, 3.71], "希超": [4.7, 3.23], "日职联": [4.55, 3.75], "中超": [4.95, 4.05], "挪超": [5.35, 4.50], "荷乙": [5.40, 4.65], "丹麦超": [5.10, 4.35], "奥甲": [4.90, 4.20], "美职联": [5.45, 4.65], "墨超": [5.15, 4.25], "澳超": [5.30, 4.55], "瑞典超": [5.05, 4.20], "芬兰超": [4.75, 3.95], "印尼超": [4.95, 4.10]};
const LG_G_BASE = {"荷甲": 3.83, "德甲": 3.46, "苏超": 3.15, "挪超": 3.15, "比甲": 3.13, "荷乙": 3.13, "意甲": 3.08, "土超": 3.02, "法甲": 3.01, "丹麦超": 2.95, "德乙": 2.94, "西甲": 2.94, "英冠": 2.83, "奥甲": 2.79, "印尼超": 2.76, "英超": 2.75, "希超": 2.72, "西乙": 2.72, "法乙": 2.68, "意乙": 2.66, "葡超": 2.63, "日职联": 2.58, "中超": 3.17, "美职联": 3.23, "墨超": 2.95, "澳超": 2.76, "瑞典超": 2.82, "芬兰超": 2.61};
const UNDER_BAN_LG = new Set(["英冠", "希超", "葡超", "挪超", "荷乙"]);
const UNDER_TOP6_LG = new Set(["英超", "西甲", "意甲", "德甲", "法甲", "土超"]);
const GOOD_REF = { "A Taylor":10, "S Attwell":10, "M Salisbury":10, "S Barrott":7, "J Beaton":12, "M MacDermid":10 };
const BAD_REF = { "C Kavanagh":-14, "M Oliver":-12, "T Harrington":-12, "T Robinson":-14, "S McLean":-14 };
function getMatchV3(m, hCn, aCn) {
if (m.preV3) {
return { avg5Ov: m.preV3[0], avg5MW: m.preV3[1], ht5: m.preV3[2], ppda: m.preV3[3], euD: m.preV3[4] ?? m.euD };
}
const hv = V3_FEAT[m.lg + "|" + m.home] || V3_FEAT_CN[m.lg + "|" + hCn];
const av = V3_FEAT[m.lg + "|" + m.away] || V3_FEAT_CN[m.lg + "|" + aCn];
const avg5Ov = (hv && av && hv[0] != null && av[1] != null) ? +((hv[0] + av[1]) / 2).toFixed(1) : null;
const avg5MW = (hv && av && hv[2] != null && av[3] != null) ? +((hv[2] + av[3]) / 2).toFixed(1) : null;
const ht5    = (hv && av && hv[4] != null && av[5] != null) ? +((hv[4] + av[5]) / 2).toFixed(1) : null;
const ppda   = (hv && av && hv[6] != null && av[6] != null) ? +((hv[6] + av[6]) / 2).toFixed(2) : null;
const b3Eu   = m.bk?.eu?.find(x => Array.isArray(x) && x[0] === "Bet365");
const euD    = m.euD ?? (b3Eu ? b3Eu[2] : (m.live?.dk?.euC ? m.live.dk.euC[1] : null));
return { avg5Ov, avg5MW, ht5, ppda, euD };
}
const LG_HALF_BASE = {"德甲":[75.9,82.4],"苏超":[75.8,81.7],"丹麦超":[77.1,85.6],"葡超":[69.4,79.1],"荷甲":[76.2,84.4],"挪超":[82.5,85.4],"瑞典超":[73.8,82.2],"芬兰超":[70.1,79.0],"荷乙":[82.2,86.8],"西甲":[68.2,79.0],"希超":[70.6,78.9],"法甲":[72.8,79.6],"土超":[71.9,77.9],"英超":[73.2,81.5],"意甲":[67.8,77.9],"比甲":[71.9,78.8],"奥甲":[73.2,85.1],"中超":[74.7,88.1],"日职联":[69.2,82.7],"印尼超":[73.1,81.5],"澳超":[70.8,82.4],"墨超":[68.0,84.4],"美职联":[79.5,87.0],"德乙":[72.5,82.8],"英冠":[70.1,76.6],"法乙":[64.9,75.5],"意乙":[69.1,77.0],"西乙":[63.6,72.5]};
function _poissonOver(lam, k) {
const cdf = n => {
let s = 0, term = Math.exp(-lam);
for (let i = 0; i <= n; i++) { if (i > 0) term *= lam / i; s += term; }
return s;
};
const n = Math.floor(k), frac = k - n;
if (Math.abs(frac - 0.5) < 1e-6) return 1 - cdf(n);
if (Math.abs(frac) < 1e-6) {
const pw = 1 - cdf(n), pl = n >= 1 ? cdf(n - 1) : 0;
return (pw + pl) > 0 ? pw / (pw + pl) : 0.5;
}
if (Math.abs(frac - 0.25) < 1e-6) return 0.5 * _poissonOver(lam, n) + 0.5 * _poissonOver(lam, n + 0.5);
return 0.5 * _poissonOver(lam, n + 0.5) + 0.5 * _poissonOver(lam, n + 1.0);
}
function _lineToPOv25(line, pOver) {
if (line == null || Math.abs(line - 2.5) < 1e-6) return pOver;
let lo = 0.4, hi = 8.0;
for (let i = 0; i < 28; i++) {
const mid = (lo + hi) / 2;
if (_poissonOver(mid, line) < pOver) lo = mid; else hi = mid;
}
return _poissonOver((lo + hi) / 2, 2.5);
}
function evaluateMatch(m) {
let score = 50; const reasons = []; let severeTrap = false;
const hCn = cn(m.home), aCn = cn(m.away);
const add = (pts, text, type = null) => { score += pts; reasons.push({ pts, text, type: type || (pts > 0 ? "pos" : "neg") }); };
const lgPts = LG_BASE_PTS[m.lg] ?? 0;
if (lgPts >= 6) add(lgPts, `${m.lg}天生大球友好主战场`);
else if (lgPts <= -5) add(lgPts, `${m.lg}偏小球/水分重，大球须严选`);
else score += lgPts;
const hIsStar = m.hTag && m.hTag.includes("⭐主场硬大球");
const aIsStar = m.aTag && m.aTag.includes("⭐客场硬大球");
const hIsSuper = m.hTag && m.hTag.includes("⭐⭐");
const aIsSuper = m.aTag && m.aTag.includes("⭐⭐");
const hDeepWarn = m.hTag && m.hTag.includes("防深盘");
const hIsHole = (m.hHistOv != null && m.hHistOv <= 36.5) || (m.hTag && m.hTag.includes("黑洞") && !hIsStar && (m.hHistOv == null || m.hHistOv <= 42));
const aIsHole = (m.aHistOv != null && m.aHistOv <= 36.5) || (m.aTag && m.aTag.includes("黑洞") && !aIsStar && (m.aHistOv == null || m.aHistOv <= 42));
if (hIsStar) add(8, `⭐主场硬大球：${hCn}${m.hHistMWin ? `（主盘赢${m.hHistMWin}%）` : ""}`);
else if (hIsSuper) add(3, `⭐⭐全季大球王主队：${hCn}`);
if (aIsStar) add(8, `⭐客场硬大球：${aCn}${m.aHistMWin ? `（客盘赢${m.aHistMWin}%）` : ""}`);
else if (aIsSuper) add(3, `⭐⭐全季大球王客队：${aCn}`);
if (hIsStar && aIsStar) add(4, `🔥主客双星共振（双硬大球对碰）`);
else if ((hIsStar && aIsSuper) || (aIsStar && hIsSuper)) add(3, `🔥星标球队强强共振`);
if (hDeepWarn) add(-6, `⚠️防深盘：${hCn}主场主盘口偏深，宜看2.5或走地降盘`, "warn");
if ((m.estLine != null && m.estLine >= 3.5) || (m.ah != null && Math.abs(m.ah) >= 2.0)) {
add(-6, `⚠️盘口极深（${m.estLine!=null?`大小${m.estLine}球`:`亚盘${m.ah}`}），防高开低走`, "warn");
}
if (hIsHole) { add(-18, `🚫主队主场大球黑洞：${hCn}${m.hHistOv != null ? `（主2.5仅${m.hHistOv}%）` : ""}`); severeTrap = true; }
if (aIsHole) { add(-18, `🚫客队客场大球黑洞：${aCn}${m.aHistOv != null ? `（客2.5仅${m.aHistOv}%）` : ""}`); severeTrap = true; }
const tc = LG_TEAM_CNT[m.lg] || 18;
const topCut = Math.max(4, Math.round(tc * 0.3));
const botCut = Math.max(topCut + 1, tc - topCut + 1);
const hasRk = m.hRk != null && m.aRk != null;
const isTopVsBot = hasRk && m.hRk <= topCut && m.aRk >= botCut;
const isBotVsTop = hasRk && m.hRk >= botCut && m.aRk <= topCut;
const isTopVsTop = hasRk && m.hRk <= topCut && m.aRk <= topCut;
const isBotVsBot = hasRk && m.hRk >= botCut && m.aRk >= botCut;
const sumTot = (m.hGF != null && m.hGA != null && m.aGF != null && m.aGA != null) ? (m.hGF + m.hGA + m.aGF + m.aGA) / 2 : null;
const sumGF = (m.hGF != null && m.aGF != null) ? (m.hGF + m.aGF) : null;
const sumGA = (m.hGA != null && m.aGA != null) ? (m.hGA + m.aGA) : null;
const sumST = (m.hST != null && m.aST != null) ? (m.hST + m.aST) : null;
const sumSTA = (m.hSTA != null && m.aSTA != null) ? (m.hSTA + m.aSTA) : null;
const sumL5 = (m.hL5g != null && m.aL5g != null) ? (m.hL5g + m.aL5g) / 2 : null;
const sumXG = (m.hXG != null && m.aXG != null) ? (m.hXG + m.aXG) : null;
const v3 = getMatchV3(m, hCn, aCn);
if (m.lg === "英超") {
if (isBotVsBot) add(8, `英超保级大战（后6互殴主盘赢56.5%）`);
if (m.ah != null && m.ah <= -1.0 && m.ah >= -1.25) add(7, `英超主让 1~1.25 球黄金区间（主盘55.9%）`);
if (isTopVsBot) { add(-16, `🚫英超前6主场打后6陷阱（主盘仅33.9%）`); severeTrap = true; }
if (m.ah != null && m.ah <= -1.5) add(-12, `⚠️英超主让≥1.5盘口偏深（主盘仅38.0%）`, "warn");
if (m.hour >= 10 && m.hour <= 13) add(-10, `⚠️英超早场节奏偏慢（大球率50.7%）`, "warn");
} else if (m.lg === "西甲") {
if (sumTot != null && sumTot >= 3.3) add(10, `西甲两队场均总进球 ${sumTot.toFixed(2)} ≥ 3.3（2.5大球79.6%）`);
else if (sumTot != null && sumTot >= 3.0) add(6, `西甲两队场均总进球 ${sumTot.toFixed(2)} ≥ 3.0（2.5大球71.2%）`);
if (m.isWk && m.hour >= 10 && m.hour <= 14) add(8, `西甲周末早场（主盘赢58.9%，+10.7%）`);
else if (m.isWk && m.hour >= 15 && m.hour <= 17) add(4, `西甲周末下午场（主盘赢54.1%）`);
if (m.bO != null && m.bO >= 1.50 && m.bO <= 1.79) add(7, `西甲大2.5在 1.50–1.79 黄金赔率档（主盘55.1%）`);
if (!m.isWk) { add(-12, `🚫西甲周中/周五易出闷局（大球仅41.5%）`); severeTrap = true; }
if (isBotVsBot) { add(-12, `🚫西甲保级大战极闷（大球仅38.9%）`); severeTrap = true; }
if (isTopVsBot) add(-7, `⚠️西甲前6打后6主盘偏深（主盘43.9%）`, "warn");
} else if (m.lg === "德甲") {
if (isTopVsTop) add(14, `🔥德甲强强对话（前5互殴2.5达83.7%，主盘69.2%）`);
if (isTopVsBot) add(8, `德甲前5主场打后5（主盘赢62.7%）`);
if (m.ah != null && m.ah <= -1.5) add(10, `德甲主让≥1.5真打穿（2.5达82.3%，主盘61.4%）`);
else if (m.minEu != null && m.minEu < 1.35) add(8, `德甲欧赔<1.35强弱局（2.5达82.8%）`);
if (isBotVsTop) add(-10, `⚠️德甲弱队主场打强队主盘偏亏（43.2%）`, "warn");
} else if (m.lg === "苏超") {
if (isTopVsTop) add(12, `苏超前4强强对话（主盘赢64.6%）`);
if (isBotVsBot) add(12, `苏超后4保级互攻（主盘赢64.8%）`);
if (m.bO != null && m.bO >= 1.50 && m.bO <= 1.69) add(6, `苏超1.50–1.69大球档（主盘58.6%）`);
} else if (m.lg === "葡超") {
if (m.minEu != null && m.minEu < 1.35) add(8, `葡超欧赔<1.35（2.5达72.0%，主盘56.8%）`);
if (!m.isWk) add(6, `葡超周中/周五场（主盘56.8%）`);
if (hasRk && m.hRk <= 4 && m.aRk <= 4 && m.ah != null && Math.abs(m.ah) <= 0.25) add(-9, `⚠️葡超传统豪门平手焦点战偏谨慎`, "warn");
if (isBotVsTop) { add(-14, `🚫葡超弱队主场打强队陷阱（主盘39.1%）`); severeTrap = true; }
} else if (m.lg === "荷甲") {
if (m.ah != null && Math.abs(m.ah) <= 0.25) add(7, `荷甲平手/平半互攻局（主盘56.0%）`);
if (m.hour >= 18) add(6, `荷甲晚场≥18:00（2.5达64.7%，主盘55.1%）`);
if (isBotVsBot) { add(-12, `🚫荷甲保级大战偏闷（主盘40.6%）`); severeTrap = true; }
if (isTopVsBot) add(-10, `⚠️荷甲前5主场打后5盘口过深（主盘41.7%）`, "warn");
} else if (m.lg === "法甲") {
if (isTopVsTop) add(11, `法甲前5强强对话（2.5达71.1%，主盘63.1%）`);
if (sumGF != null && sumGF >= 3.2) add(7, `两队场均进球之和 ${sumGF.toFixed(2)} ≥ 3.2（主盘55.5%）`);
if (m.hour >= 10 && m.hour <= 14) add(5, `法甲早场（主盘55.5%）`);
if (isTopVsBot) { add(-16, `🚫法甲强队主场打弱队巨坑（主盘仅34.5%）`); severeTrap = true; }
if (isBotVsBot) { add(-12, `🚫法甲保级大战偏闷（主盘40.3%）`); severeTrap = true; }
} else if (m.lg === "土超") {
if (m.ah != null && m.ah <= -1.5) add(11, `土超主让≥1.5（2.5达80.5%，主盘60.4%）`);
else if (m.minEu != null && m.minEu < 1.35) add(9, `土超欧赔<1.35（2.5达78.0%，主盘58.3%）`);
if (m.bO != null && m.bO >= 1.50 && m.bO <= 1.69) add(8, `土超1.50–1.69黄金档（主盘59.0%）`);
if (isBotVsBot) { add(-18, `🚫土超保级大战极闷（大球仅34.5%）`); severeTrap = true; }
} else if (m.lg === "希超") {
if (m.hour >= 10 && m.hour <= 14) add(12, `希超早场≤14:00（主盘2.29球赢69.2%）`);
if (sumGA != null && sumGA >= 3.2) add(8, `希超两队失球之和 ${sumGA.toFixed(2)} ≥ 3.2（主盘59.3%）`);
if (m.ah != null && Math.abs(m.ah) <= 0.25) add(7, `希超平手/平半浅盘（主盘57.9%）`);
if (!m.isWk) add(7, `希超周中/周五场（主盘60.2%）`);
if (m.ah != null && m.ah >= 0.5 && m.ah <= 0.75) { add(-14, `🚫希超客让0.5–0.75陷阱（仅31.6%）`); severeTrap = true; }
} else if (m.lg === "意甲") {
if (!m.isWk) add(10, `意甲周中/周五场（主盘赢59.6%，+11.3%）`);
if (m.ah != null && m.ah <= -1.0 && m.ah >= -1.25) add(8, `意甲主让1~1.25（主盘赢57.9%）`);
if (isTopVsTop) add(5, `意甲前6强强对话（主盘54.9%）`);
if (sumL5 != null && sumL5 >= 3.3) { add(-12, `🚫意甲近5场极热追大陷阱（主盘仅38.9%）`); severeTrap = true; }
if (m.ah != null && m.ah >= 1.0) add(-10, `⚠️意甲客让≥1.0偏闷（大球44.3%）`, "warn");
} else if (m.lg === "比甲") {
if (m.minEu != null && m.minEu < 1.35) add(10, `比甲欧赔<1.35（主盘赢60.3%）`);
if (isBotVsBot) add(7, `比甲保级大战（主盘55.0%）`);
if (sumL5 != null && sumL5 >= 3.3) add(7, `比甲近5场火力≥3.3（主盘56.1%）`);
if (sumSTA != null && sumSTA >= 10.5) { add(-16, `🚫比甲被射正≥10.5是大坑（主盘仅36.4%）`); severeTrap = true; }
if (!m.isWk || (m.hour >= 10 && m.hour <= 14)) add(-8, `⚠️比甲早场/周中偏闷（主盘43%）`, "warn");
} else if (m.lg === "德乙") {
if (m.minEu != null && m.minEu < 1.55) add(9, `德乙强队局欧赔<1.55（5年2.5大球达67.0%）`);
if (m.ah != null && Math.abs(m.ah) <= 0.25) add(6, `德乙平手/平半对攻局（5年主盘赢54.2%）`);
if (!m.isWk) add(4, `德乙周中/周五夜赛（5年大球60.8%）`);
if (m.ah != null && m.ah <= -1.25) add(-6, `⚠️德乙深让≥1.25防主盘偏深（主盘44.2%）`, "warn");
} else if (m.lg === "中超") {
if (m.minEu != null && m.minEu < 1.50) add(10, `🔥中超强队欧赔<1.50（5年2.5大球高达69.2%！）`);
if (sumTot != null && sumTot >= 3.1) add(7, `中超双队场均总进球 ${sumTot.toFixed(2)} ≥ 3.1`);
if (!m.isWk) add(4, `中超周中夜场（5年大球率59.0%）`);
if (v3.euD != null && v3.euD <= 3.30 && m.minEu != null && m.minEu >= 2.05) { add(-12, `🚫中超平赔≤3.30胶着局（5年小球率59.9%）`); severeTrap = true; }
} else if (m.lg === "日职联") {
if (m.minEu != null && m.minEu < 1.55) add(8, `日职联强弱分明欧赔<1.55（大球率54.5%）`);
if (sumTot != null && sumTot >= 2.95) add(7, `日职联双队场均总进球 ${sumTot.toFixed(2)} ≥ 2.95`);
if (v3.euD != null && v3.euD <= 3.30 && (m.minEu == null || m.minEu >= 2.05)) { add(-12, `🚫日职联低平赔胶着局（5年小2.5高达59.3%）`); severeTrap = true; }
} else if (m.lg === "英冠") {
if (m.minEu != null && m.minEu < 1.55) add(9, `英冠欧赔<1.55强队局（5年大球60.7%）`);
else if (m.ah != null && m.ah <= -1.0) add(7, `英冠主让≥1球（5年大球59.8%）`);
if (sumTot != null && sumTot >= 3.0) add(6, `英冠双队场均总进球 ${sumTot.toFixed(2)} ≥ 3.0`);
if (v3.euD != null && v3.euD <= 3.20 && m.ah != null && Math.abs(m.ah) <= 0.25) add(-10, `⚠️英冠平手低平赔偏闷`, "warn");
} else if (m.lg === "西乙" || m.lg === "意乙" || m.lg === "法乙") {
if (m.minEu != null && m.minEu < 1.55 && m.lg !== "法乙") add(10, `${m.lg}罕见强弱局欧赔<1.55（大球60%+，主盘57%）`);
else if (m.ah != null && m.ah <= -1.0) add(7, `${m.lg}主让≥1球穿盘局`);
if (m.ah != null && Math.abs(m.ah) <= 0.25) { add(-10, `🚫${m.lg}平手/平半极易闷平（5年小球率57–63%）`); if (m.lg === "西乙") severeTrap = true; }
} else if (m.lg === "挪超") {
if (m.minEu != null && m.minEu < 1.55) add(10, `🔥挪超强队局欧赔<1.55（5年大2.5高达72.5%）`);
if (sumTot != null && sumTot >= 3.2) add(6, `挪超双队场均总进球 ${sumTot.toFixed(2)} ≥ 3.2`);
if (v3.euD != null && v3.euD <= 3.30 && m.minEu != null && m.minEu >= 2.0) add(-8, `⚠️挪超低平赔胶着局防闷`, "warn");
} else if (m.lg === "荷乙") {
if (m.minEu != null && m.minEu < 1.55) add(9, `🔥荷乙强队局欧赔<1.55（5年大2.5达61.4%）`);
if (m.ah != null && Math.abs(m.ah) <= 0.25) add(6, `荷乙平手/平半对攻局（5年场均3.13球）`);
} else if (m.lg === "丹麦超") {
if (m.minEu != null && m.minEu < 1.55) add(8, `丹麦超强队局欧赔<1.55（5年大2.5达63.5%）`);
if (v3.euD != null && v3.euD <= 3.30 && m.minEu != null && m.minEu >= 2.0) add(-8, `⚠️丹麦超低平赔胶着局偏闷（小球54.0%）`, "warn");
} else if (m.lg === "奥甲") {
if (m.minEu != null && m.minEu < 1.55) add(7, `奥甲强队局欧赔<1.55（5年大2.5达60.6%）`);
if (sumTot != null && sumTot >= 3.0) add(5, `奥甲双队场均总进球 ${sumTot.toFixed(2)} ≥ 3.0`);
} else if (m.lg === "印尼超") {
if (m.minEu != null && m.minEu < 1.55) add(7, `印尼超强弱分明欧赔<1.55（防线压迫大球走高）`);
if (sumTot != null && sumTot >= 3.0) add(6, `印尼超开放对攻局（双队场均总进球 ${sumTot.toFixed(2)} ≥ 3.0）`);
if (v3.euD != null && v3.euD <= 3.30 && (m.minEu == null || m.minEu >= 2.05)) add(-10, `⚠️印尼超低平赔胶着局防闷（防反节奏易出小球）`, "warn");
}
if (v3.avg5MW != null && v3.ht5 != null && v3.avg5MW >= 56 && v3.ht5 >= 75) {
add(5, `🔥V3五年主客真穿主盘 ${v3.avg5MW.toFixed(0)}% + 半场破蛋 ${v3.ht5.toFixed(0)}%`);
}
if (v3.avg5MW != null && v3.avg5MW <= 46) {
add(-10, `⚠️V3五年主客长期输主盘（赢盘仅${v3.avg5MW.toFixed(0)}%）`, "warn");
}
if (v3.ht5 != null && v3.ht5 <= 65) {
add(-8, `⚠️V3五年主客半场极易0-0（破蛋仅${v3.ht5.toFixed(0)}%）`, "warn");
}
if (v3.ppda != null) {
if (v3.ppda <= 10.6 && (v3.avg5MW == null || v3.avg5MW >= 52)) add(5, `⚡Understat双队高位逼抢快节奏（PPDA ${v3.ppda.toFixed(1)}）`);
else if (v3.ppda >= 12.6) add(-7, `⚠️Understat双队低位退防慢节奏（PPDA ${v3.ppda.toFixed(1)}）`, "warn");
}
const stBaseOv = LG_ST_BASE[m.lg];
let ovStRatio = null;
if (stBaseOv && m.lg !== "比甲"
&& m.hST != null && m.hSTA != null && m.aST != null && m.aSTA != null) {
ovStRatio = (((m.hST + m.aSTA) / 2) / stBaseOv[0] + ((m.aST + m.hSTA) / 2) / stBaseOv[1]) / 2;
if (ovStRatio >= 1.20) add(7, `🎯主客射正高于${m.lg}基准 +${((ovStRatio - 1) * 100).toFixed(0)}%`);
else if (ovStRatio <= 0.82) add(-6, `⚠️主客射正低于${m.lg}基准 ${((1 - ovStRatio) * 100).toFixed(0)}%`, "warn");
if (m.ah != null && m.ah >= 1.0 && m.hST < stBaseOv[0] * 0.75) {
add(-8, `⚠️客让深盘且主队主场射正偏弱（${m.hST.toFixed(1)} < 基准75%），防2-0收兵`, "warn");
}
}
if (sumXG != null && sumXG >= 3.4) add(6, `本季两队场均xG合计 ${sumXG.toFixed(2)} ≥ 3.4`);
if ((hIsStar && m.hOv26 != null && m.hOv26 < 45 && m.hL5g != null && m.hL5g < 2.3) ||
(aIsStar && m.aOv26 != null && m.aOv26 < 45 && m.aL5g != null && m.aL5g < 2.3)) {
add(-6, `⚠️星标队近期状态衰减预警（近5场偏闷）`, "warn");
}
if (m.dp != null) {
const pct = (m.dp * 100).toFixed(1);
if (m.dp >= 0.04 && m.dp < 0.06) add(16, `⭐⭐黄金强升 +${pct}%（5年核心大67.0% · ROI +1.2%）`);
else if (m.dp >= 0.02 && m.dp < 0.04) add(10, `⭐黄金升温 +${pct}%（5年核心大64.1% · ROI +0.6%）`);
else if (m.dp >= 0.06) add(8, `⚠️过热暴涨 +${pct}%（胜率高但水浅，权重封顶防诱大）`, "warn");
else if (m.dp <= -0.04) { add(-16, `🚫临场暴跌 ${pct}%（5年大球仅40.7%，硬拦截剔除）`); severeTrap = true; }
else if (m.dp <= -0.02) add(-6, `⚠️临场大球小幅降温 ${pct}%`, "warn");
}
const baseScore = Math.max(0, Math.min(100, Math.round(score)));
let formScore = null, formHW = null, formAW = null;
if (m.preForm && m.preForm[0] != null) {
formScore = m.preForm[0]; formHW = m.preForm[1]; formAW = m.preForm[2];
} else {
const hf = HA_FORM[m.lg + "|" + m.home] || HA_FORM_CN[m.lg + "|" + hCn];
const af = HA_FORM[m.lg + "|" + m.away] || HA_FORM_CN[m.lg + "|" + aCn];
if (hf && af) {
formHW = hf[0]; formAW = af[2];
const ovScore = (hf[0] + af[2]) / 2.0;
const avgG = (hf[1] + af[3]) / 2.0;
const gScore = Math.max(0, Math.min(100, 55 + (avgG - 2.75) * 26));
formScore = +(0.70 * ovScore + 0.30 * gScore).toFixed(1);
}
}
if (formScore != null) {
score = Math.max(0, Math.min(100, Math.round(0.60 * baseScore + 0.40 * formScore)));
} else {
score = baseScore;
}
const OVER_CORE_LG = new Set(["德甲", "荷甲", "德乙", "苏超", "土超", "法甲", "意甲", "挪超", "荷乙", "丹麦超", "澳超", "美职联"]);
const CORE80_CFG = {
"德甲":   { minForm: 70, minSt: 0.96, maxLine: 3.5  },
"荷甲":   { minForm: 70, minSt: 0.96, maxLine: 3.5  },
"挪超":   { minForm: 70, minSt: 0.96, maxLine: 3.5  },
"荷乙":   { minForm: 70, minSt: 0.96, maxLine: 3.5  },
"德乙":   { minForm: 68, minSt: 0.95, maxLine: 3.5  },
"土超":   { minForm: 68, minSt: 0.95, maxLine: 3.5  },
"苏超":   { minForm: 68, minSt: 0.95, maxLine: 3.5  },
"法甲":   { minForm: 65, minSt: 0.98, maxLine: 3.25 },
"意甲":   { minForm: 65, minSt: 0.98, maxLine: 3.25 },
"丹麦超": { minForm: 66, minSt: 0.96, maxLine: 3.25 },
"美职联": { minForm: 68, minSt: 0.95, maxLine: 3.5  }
};
const c80 = CORE80_CFG[m.lg] || { minForm: 68, minSt: 0.95, maxLine: 3.25 };
const o25Cur = m.live?.b365?.ouC?.[1] === 2.5 ? m.live.b365.ouC[0] : (m.aO ?? m.bO ?? null);
const o25Open = m.live?.b365?.ouO?.[1] === 2.5 ? m.live.b365.ouO[0] : (m.aO ?? m.bO ?? null);
const o25Drop = (o25Open != null && o25Cur != null) ? (o25Open - o25Cur) : 0;
const passOverForm = (formScore == null || formScore >= 60);
const passOverDp = (m.dp == null || m.dp >= 0);
const passOverLg = OVER_CORE_LG.has(m.lg);
const passStOrComp = (ovStRatio != null)
? (ovStRatio >= c80.minSt)
: ((formScore != null && formScore >= 72) && (o25Cur != null && o25Cur <= 1.65));
const passCore80Strict = (formScore == null || formScore >= c80.minForm)
&& passStOrComp
&& (m.estLine == null || m.estLine <= c80.maxLine);
if (score >= 80 && ovStRatio == null && !passStOrComp) {
reasons.push({ pts: 0, text: `⚠️缺射正数据且未达补偿门槛（需近态≥72且大2.5≤1.65），已降级严控`, type: "warn" });
}
const passRec70Strict = (m.lg === "德乙")
? ((formScore == null || formScore >= c80.minForm) && (ovStRatio == null || ovStRatio >= c80.minSt))
: ((formScore == null || formScore >= Math.max(64, c80.minForm - 2)) && (ovStRatio == null || ovStRatio >= Math.max(0.92, c80.minSt - 0.03)));
let tier = "SKIP", tierLabel = "🚫不推荐·未达80%精选线", isRec = false;
if (score >= 80 && !severeTrap && passOverForm && passOverDp && passOverLg && passCore80Strict) { tier = "REC80"; tierLabel = "🔥核心大·≥80分"; isRec = true; }
else if (score >= 76 && score < 80 && !severeTrap && passOverForm && passOverDp && passOverLg && passRec70Strict) { tier = "REC70"; tierLabel = "🎯精选大·76-79"; isRec = true; }
else if (severeTrap || score < 50) { tier = "BAN"; tierLabel = "🚫避雷·未达标"; isRec = false; }
const HT_SLOW_LG = new Set(["西乙","法乙","西甲","葡超","意甲","芬兰超"]);
const isSlowHtLg = HT_SLOW_LG.has(m.lg);
const euHVal = m.euH ?? m.live?.b365?.euC?.[0] ?? m.live?.dk?.euC?.[0] ?? null;
const euDVal = m.euD ?? v3?.euD ?? m.live?.b365?.euC?.[1] ?? m.live?.dk?.euC?.[1] ?? null;
const euAVal = m.euA ?? m.live?.b365?.euC?.[2] ?? m.live?.dk?.euC?.[2] ?? null;
const absAh = m.ah != null ? Math.abs(m.ah) : 0.5;
let pOv25 = null;
const _b3ou = m.live?.b365?.ouC;
const _dkou = m.live?.dk?.ouC;
if (_b3ou && _b3ou[0] > 1 && _b3ou[2] > 1 && _b3ou[1] != null) {
const pL = (1 / _b3ou[0]) / (1 / _b3ou[0] + 1 / _b3ou[2]);
pOv25 = _lineToPOv25(_b3ou[1], pL);
} else if (_dkou && _dkou[0] > 1 && _dkou[2] > 1 && _dkou[1] != null) {
const pL = (1 / _dkou[0]) / (1 / _dkou[0] + 1 / _dkou[2]);
pOv25 = _lineToPOv25(_dkou[1], pL);
} else if (m.pO != null) {
pOv25 = m.pO;
} else if (m.bO > 1 && m.bU > 1) {
pOv25 = (1 / m.bO) / (1 / m.bO + 1 / m.bU);
}
let pDraw = null;
if (euHVal > 1 && euDVal > 1 && euAVal > 1) {
pDraw = (1 / euDVal) / (1 / euHVal + 1 / euDVal + 1 / euAVal);
} else if (euDVal > 1) {
pDraw = Math.min(0.35, Math.max(0.08, 0.94 / euDVal));
}
const [lgHtBase, lgShBase] = LG_HALF_BASE[m.lg] || [72.0, 79.0];
const _hHs = _lookupTmHalf(m.lg, m.home);
const _aHs = _lookupTmHalf(m.lg, m.away);
const htPctEst = (_hHs && _aHs) ? +((_hHs[1] + _aHs[2]) / 2).toFixed(1) : (_hHs ? +_hHs[1].toFixed(1) : (_aHs ? +_aHs[2].toFixed(1) : null));
const shPctEst = (_hHs && _aHs) ? +((_hHs[4] + _aHs[5]) / 2).toFixed(1) : (_hHs ? +_hHs[4].toFixed(1) : (_aHs ? +_aHs[5].toFixed(1) : null));
const htTrap = (v3?.ht5 != null && v3.ht5 < 65)
|| (isSlowHtLg && o25Cur != null && o25Cur >= 2.10 && euDVal != null && euDVal <= 3.20 && absAh <= 0.25);
const liveDropBoost = (o25Drop >= 0.04 || (m.dp != null && m.dp >= 0.012)) ? 0.012 : 0;
let pHT = null, pSH = null;
if (pOv25 != null && !htTrap) {
const effPDraw = pDraw != null ? pDraw : 0.23;
const zHT = -0.4464 + 2.9421 * pOv25 - 0.8859 * effPDraw + 0.0014 * absAh + 0.0010 * lgHtBase;
const zSH = -0.1725 + 2.8582 * pOv25 - 0.4961 * effPDraw + 0.0105 * absAh + 0.0021 * lgShBase;
const rawHT = 1 / (1 + Math.exp(-zHT));
const rawSH = 1 / (1 + Math.exp(-zSH));
const htAdj = htPctEst != null ? Math.max(-0.02, Math.min(0.02, (htPctEst - lgHtBase) * 0.0015)) : 0;
const shAdj = shPctEst != null ? Math.max(-0.02, Math.min(0.02, (shPctEst - lgShBase) * 0.0015)) : 0;
pHT = Math.max(0.40, Math.min(0.96, rawHT + htAdj + liveDropBoost));
pSH = Math.max(0.45, Math.min(0.97, rawSH + shAdj + liveDropBoost));
}
const pHTPct = pHT != null ? +(pHT * 100).toFixed(1) : null;
const pSHPct = pSH != null ? +(pSH * 100).toFixed(1) : null;
const pDrawPct = pDraw != null ? +(pDraw * 100).toFixed(1) : null;
const htPassed = (pHT != null && pHT >= 0.80);
const shPassed = (pSH != null && pSH >= 0.85);
const bothProbPass = htPassed && shPassed;
const htHits = [];
const htCodes = [];
if (htPassed) {
htHits.push(`P1双半场概率模型(预测${pHTPct}%)`); htCodes.push("P1 双半场概率模型");
if (pDraw != null && pDraw < 0.22) { htHits.push(`P2低平局结构(平率${pDrawPct}%·非闷局)`); htCodes.push("P2 低平局结构"); }
if (pOv25 >= 0.65) { htHits.push(`P3深盘大球共识(大2.5概率${(pOv25*100).toFixed(0)}%)`); htCodes.push("P3 深盘大球共识"); }
if (htPctEst != null && htPctEst >= lgHtBase + 4) { htHits.push(`P4主客快热基因(上${htPctEst.toFixed(0)}%)`); htCodes.push("P4 主客快热基因"); }
if (liveDropBoost > 0) { htHits.push(`P5临场砸盘降水(+1.2%)`); htCodes.push("P5 临场砸盘降水"); }
}
const htIsResonance = htPassed && (bothProbPass || pHT >= 0.835 || htHits.length >= 3);
const htGrade = htIsResonance ? "S" : (htPassed ? "A" : null);
const htBreak = {
isHtBreak: htPassed,
isResonance: htIsResonance,
grade: htGrade,
tier: htPassed ? "HOT" : null,
prob: pHTPct,
hits: htHits,
codes: htCodes,
label: htIsResonance ? "💎S级共振·上半场高概率" : (htPassed ? "⚡A级精选·上半场进球" : ""),
shortLabel: htIsResonance ? "💎S级·上半场" : (htPassed ? "⚡A级·上半场" : ""),
tip: htHits.join(" + ")
};
const shHits = [];
const shCodes = [];
if (shPassed) {
shHits.push(`M1双半场概率模型(预测${pSHPct}%)`); shCodes.push("M1 双半场概率模型");
if (pDraw != null && pDraw >= 0.22) { shHits.push(`M2胶着后程爆发(平率${pDrawPct}%·易边发力)`); shCodes.push("M2 胶着后程爆发"); }
if (pOv25 >= 0.63) { shHits.push(`M3深盘大球支撑(大2.5概率${(pOv25*100).toFixed(0)}%)`); shCodes.push("M3 深盘大球支撑"); }
if (shPctEst != null && shPctEst >= lgShBase + 4) { shHits.push(`M4主客后程基因(下${shPctEst.toFixed(0)}%)`); shCodes.push("M4 主客后程基因"); }
if (liveDropBoost > 0) { shHits.push(`M5临场资金砸大(+1.2%)`); shCodes.push("M5 临场资金砸大"); }
}
const shIsResonance = shPassed && (bothProbPass || pSH >= 0.885 || shHits.length >= 3);
const shGrade = shIsResonance ? "S" : (shPassed ? "A" : null);
const shBreak = {
isShBreak: shPassed,
isResonance: shIsResonance,
grade: shGrade,
prob: pSHPct,
hits: shHits,
codes: shCodes,
pct: shPctEst != null ? Math.round(shPctEst) : null,
label: shIsResonance ? "💎S级共振·下半场高概率" : (shPassed ? "🚀A级精选·下半场进球" : ""),
tip: shHits.join(" + ")
};
const halfModel = { pHTPct, pSHPct, pDrawPct, pOv25Pct: pOv25 != null ? +(pOv25 * 100).toFixed(1) : null, lgHtBase, lgShBase };
return { score, baseScore, formScore, formHW, formAW, v3, tier, tierLabel, isRec, severeTrap, reasons, hIsStar, aIsStar, hIsHole, aIsHole, sumTot, sumST, sumSTA, sumXG, htBreak, shBreak, halfModel };
}
function computeMainLineDp(m) {
const b3ou = m.live?.b365?.ouC;
if (b3ou && b3ou[1] === 2.5 && b3ou[0] > 1 && b3ou[2] > 1 && m.pO != null) {
const pC = (1 / b3ou[0]) / (1 / b3ou[0] + 1 / b3ou[2]);
m.dp = pC - m.pO;
m.estLine = fairMainLine(pC);
return;
}
const dkO = m.live?.dk?.ouO, dkC = m.live?.dk?.ouC;
if (dkO && dkC && dkO[0] > 1 && dkO[2] > 1 && dkC[0] > 1 && dkC[2] > 1) {
const pOpen = (1 / dkO[0]) / (1 / dkO[0] + 1 / dkO[2]);
const pClose = (1 / dkC[0]) / (1 / dkC[0] + 1 / dkC[2]);
if (dkO[1] === dkC[1]) {
m.dp = +(pClose - pOpen).toFixed(4);
} else if (dkC[1] < dkO[1]) {
m.dp = -0.035; // 临场主动降盘，视为大球降温
} else if (dkC[1] > dkO[1]) {
m.dp = 0.035;  // 临场主动升盘，视为大球升温
}
}
}
const FIXTURES = APP_DATA.fx.map((f, idx) => {
if (f[8] == null && APP_DATA.bench && APP_DATA.bench[f[0]]) {
const b = APP_DATA.bench[f[0]];
const avgO = b.avgO || 1.80;
f = f.slice();
f[8] = avgO; f[9] = 1.95; f[10] = avgO; f[11] = 1.95; f[12] = avgO;
f[14] = b.mainLine || 2.5;
}
const hS = f[18], aS = f[19], hH = f[22], aH = f[23];
const minEu = (f[16] && f[17]) ? Math.min(f[16], f[17]) : null;
const bj = toBjObj(f[1], f[2], f[0]);
const bkKey = `${f[0]}|${f[1]}|${f[5]}|${f[6]}`;
const ftStr = FT_RESULTS[bkKey] || null;
const htStr = HT_RESULTS[bkKey] || null;
const postponed = (ftStr === "POSTPONED");
let done = false, hg = null, ag = null, tot = null, over25 = null;
let htH = null, htA = null, htTot = null, htBreakHit = null, shH = null, shA = null, shTot = null, shScore = null, shHit = null;
if (ftStr && !postponed && ftStr.includes("-")) {
const parts = ftStr.split("-").map(Number);
if (!isNaN(parts[0]) && !isNaN(parts[1])) {
done = true; hg = parts[0]; ag = parts[1]; tot = hg + ag; over25 = tot >= 3;
}
}
if (htStr && htStr.includes("-")) {
const hp = htStr.split("-").map(Number);
if (!isNaN(hp[0]) && !isNaN(hp[1])) {
htH = hp[0]; htA = hp[1]; htTot = htH + htA; htBreakHit = htTot >= 1;
if (done) { shH = Math.max(0, hg - htH); shA = Math.max(0, ag - htA); shTot = shH + shA; shScore = `${shH}-${shA}`; shHit = shTot >= 1; }
}
}
const bkObj = BK_MAP[bkKey] || null;
const b3Eu = bkObj?.eu?.find(x => Array.isArray(x) && x[0] === "Bet365");
const avgEu = bkObj?.eu?.find(x => Array.isArray(x) && x[0] === "全市场均值");
const base = {
idx, hasOdds: true, lg:f[0], date:f[1], time:f[2], bjDate: bj.bjDate, bjTime: bj.bjShort, bjClock: bj.bjTime,
isWk: !!f[3], hour:f[4], home:f[5], away:f[6], homeCn:cn(f[5]), awayCn:cn(f[6]), ref:f[7]||"",
bO:f[8], bU:f[9], aO:f[10], aU:f[11], mO:f[12], pO:f[13], estLine:f[14], ah:f[15], euH:f[16], euA:f[17],
euD: b3Eu?.[2] ?? avgEu?.[2] ?? null, minEu,
hRk: hS?hS[0]:null, hP: hS?hS[1]:null, hGF: hS?hS[2]:null, hGA: hS?hS[3]:null, hST: hS?hS[4]:null, hSTA: hS?hS[5]:null, hXG: hS?hS[6]:null, hXGA: hS?hS[7]:null, hOv26: hS?hS[8]:null, hL5: hS?hS[9]:"", hL5g: hS?hS[10]:null,
aRk: aS?aS[0]:null, aP: aS?aS[1]:null, aGF: aS?aS[2]:null, aGA: aS?aS[3]:null, aST: aS?aS[4]:null, aSTA: aS?aS[5]:null, aXG: aS?aS[6]:null, aXGA: aS?aS[7]:null, aOv26: aS?aS[8]:null, aL5: aS?aS[9]:"", aL5g: aS?aS[10]:null,
hTag: f[20]||"", aTag: f[21]||"",
hHistOv: hH?hH[0]:null, hHistMWin: hH?hH[1]:null, hHistMRoi: hH?hH[2]:null, hHistLine: hH?hH[3]:null, hHist3: hH?hH[4]:"",
aHistOv: aH?aH[0]:null, aHistMWin: aH?aH[1]:null, aHistMRoi: aH?aH[2]:null, aHistLine: aH?aH[3]:null, aHist3: aH?aH[4]:"",
bk: bkObj, live: LIVE_MAP[bkKey] || null, bkKey, dp: null, liveO: null, liveU: null,
done, postponed, ft: ftStr, hg, ag, tot, over25, ht: htStr, htH, htA, htTot, htBreakHit, shH, shA, shTot, shScore, shHit, htFirstMin: (HT_FIRST_MIN[bkKey] ?? null), mRes: null
};
computeMainLineDp(base);
if (done && base.estLine != null) base.mRes = ouScore(tot, base.estLine);
base.ev = null;
return base;
});
const _BASE_TEAMS_SNAP = {};
TEAMS_LIST.forEach(t => {
_BASE_TEAMS_SNAP[t.lg + "|" + t.team] = { hOv: t.hOv, aOv: t.aOv, ov: t.ov, tag: t.tag || "" };
});
const _BASE_TM_HALF_SNAP = {};
if (APP_DATA.tmHalfStats) {
Object.keys(APP_DATA.tmHalfStats).forEach(k => {
_BASE_TM_HALF_SNAP[k] = APP_DATA.tmHalfStats[k].slice();
});
}
function runStrictRollingEval() {
const roll = {};
const halfRoll = {};
const baseHalfMap = APP_DATA.tmHalfStats || (APP_DATA.tmHalfStats = {});
Object.keys(_BASE_TM_HALF_SNAP).forEach(k => {
baseHalfMap[k] = _BASE_TM_HALF_SNAP[k].slice();
});
TEAMS_LIST.forEach(t => {
const snap = _BASE_TEAMS_SNAP[t.lg + "|" + t.team];
if (snap) { t.hOv = snap.hOv; t.aOv = snap.aOv; t.ov = snap.ov; t.tag = snap.tag; }
});
const getRoll = (lg, tm) => {
const k = lg + "|" + tm;
if (!roll[k]) {
const f = HA_FORM[k] || HA_FORM_CN[lg + "|" + cn(tm)] || null;
const snap = _BASE_TEAMS_SNAP[k] || null;
roll[k] = {
hOv: f ? f[0] : (snap ? snap.hOv : null), hG: f ? f[1] : null, hN: (f || snap?.hOv != null) ? 10 : 0,
aOv: f ? f[2] : (snap ? snap.aOv : null), aG: f ? f[3] : null, aN: (f || snap?.aOv != null) ? 10 : 0,
dynGames: 0
};
}
return roll[k];
};
const getHalfRoll = (lg, tm) => {
const k = lg + "|" + tm;
if (!halfRoll[k]) {
const s = _BASE_TM_HALF_SNAP[k] || _lookupTmHalf(lg, tm);
halfRoll[k] = {
key: k,
htH: s ? s[1] : null, htHN: s && s[1] != null ? 18 : 0,
htA: s ? s[2] : null, htAN: s && s[2] != null ? 18 : 0,
shH: s ? s[4] : null, shHN: s && s[4] != null ? 18 : 0,
shA: s ? s[5] : null, shAN: s && s[5] != null ? 18 : 0,
dynHalf: 0
};
}
return halfRoll[k];
};
const seenBk = new Set();
const poolAll = [];
const srcArr = (typeof ALL_WEEK7 !== "undefined" && ALL_WEEK7.length) ? ALL_WEEK7 : FIXTURES;
for (const m of srcArr) {
if (!m || !m.bkKey || seenBk.has(m.bkKey)) continue;
seenBk.add(m.bkKey);
poolAll.push(m);
}
const ordered = poolAll.sort((a, b) => (a.bjDate + " " + a.bjClock).localeCompare(b.bjDate + " " + b.bjClock));
for (const m of ordered) {
const hr = getRoll(m.lg, m.home), ar = getRoll(m.lg, m.away);
if (hr.hOv != null && ar.aOv != null) {
const ovSc = (hr.hOv + ar.aOv) / 2.0;
const avgG = (hr.hG != null && ar.aG != null) ? (hr.hG + ar.aG) / 2.0 : 2.75;
const gSc = Math.max(0, Math.min(100, 55 + (avgG - 2.75) * 26));
m.preForm = [+(0.70 * ovSc + 0.30 * gSc).toFixed(1), +hr.hOv.toFixed(1), +ar.aOv.toFixed(1)];
}
if (hr.hN >= 8) {
m.hHistOv = +hr.hOv.toFixed(1);
if (hr.hOv >= 66 && !m.hTag.includes("⭐主场硬大球")) m.hTag = (m.hTag ? m.hTag + " | " : "") + "⭐主场硬大球";
else if (hr.hOv < 58 && m.hTag.includes("⭐主场硬大球")) m.hTag = m.hTag.replace(/⭐主场硬大球/g, "").trim();
if (hr.hOv <= 36.5 && !m.hTag.includes("黑洞")) m.hTag = (m.hTag ? m.hTag + " | " : "") + "🚫大球黑洞";
}
if (ar.aN >= 8) {
m.aHistOv = +ar.aOv.toFixed(1);
if (ar.aOv >= 66 && !m.aTag.includes("⭐客场硬大球")) m.aTag = (m.aTag ? m.aTag + " | " : "") + "⭐客场硬大球";
else if (ar.aOv < 58 && m.aTag.includes("⭐客场硬大球")) m.aTag = m.aTag.replace(/⭐客场硬大球/g, "").trim();
if (ar.aOv <= 36.5 && !m.aTag.includes("黑洞")) m.aTag = (m.aTag ? m.aTag + " | " : "") + "🚫大球黑洞";
}
m.ev = evaluateMatch(m);
if (m.done && m.tot != null) {
const ovVal = m.tot >= 3 ? 100 : 0;
hr.hOv = hr.hN ? (hr.hOv * hr.hN + ovVal) / (hr.hN + 1) : ovVal;
hr.hG  = (hr.hN && hr.hG != null) ? (hr.hG * hr.hN + m.tot) / (hr.hN + 1) : m.tot;
hr.hN++; hr.dynGames++;
ar.aOv = ar.aN ? (ar.aOv * ar.aN + ovVal) / (ar.aN + 1) : ovVal;
ar.aG  = (ar.aN && ar.aG != null) ? (ar.aG * ar.aN + m.tot) / (ar.aN + 1) : m.tot;
ar.aN++; ar.dynGames++;
const hhr = getHalfRoll(m.lg, m.home), ahr = getHalfRoll(m.lg, m.away);
if (m.htBreakHit != null) {
const htVal = m.htBreakHit ? 100 : 0;
hhr.htH = hhr.htHN ? (hhr.htH * hhr.htHN + htVal) / (hhr.htHN + 1) : htVal; hhr.htHN++; hhr.dynHalf++;
ahr.htA = ahr.htAN ? (ahr.htA * ahr.htAN + htVal) / (ahr.htAN + 1) : htVal; ahr.htAN++; ahr.dynHalf++;
}
if (m.shHit != null) {
const shVal = m.shHit ? 100 : 0;
hhr.shH = hhr.shHN ? (hhr.shH * hhr.shHN + shVal) / (hhr.shHN + 1) : shVal; hhr.shHN++; hhr.dynHalf++;
ahr.shA = ahr.shAN ? (ahr.shA * ahr.shAN + shVal) / (ahr.shAN + 1) : shVal; ahr.shAN++; ahr.dynHalf++;
}
}
}
Object.values(halfRoll).forEach(r => {
if (!r.dynHalf) return;
const htH = r.htH != null ? +r.htH.toFixed(1) : null;
const htA = r.htA != null ? +r.htA.toFixed(1) : null;
const htAll = (htH != null && htA != null) ? +((htH + htA) / 2).toFixed(1) : (htH ?? htA ?? 70.0);
const shH = r.shH != null ? +r.shH.toFixed(1) : null;
const shA = r.shA != null ? +r.shA.toFixed(1) : null;
const shAll = (shH != null && shA != null) ? +((shH + shA) / 2).toFixed(1) : (shH ?? shA ?? 78.0);
baseHalfMap[r.key] = [htAll, htH ?? htAll, htA ?? htAll, shAll, shH ?? shAll, shA ?? shAll];
});
TEAMS_LIST.forEach(t => {
const r = roll[t.lg + "|" + t.team];
if (!r || !r.dynGames) return;
if (r.hOv != null && r.hN >= 8) t.hOv = +r.hOv.toFixed(1);
if (r.aOv != null && r.aN >= 8) t.aOv = +r.aOv.toFixed(1);
if (t.hOv != null && t.aOv != null) t.ov = +((t.hOv + t.aOv) / 2).toFixed(1);
let tags = (t.tag || "").split("|").map(s => s.trim()).filter(Boolean);
const hasTag = kw => tags.some(s => s.includes(kw));
const dropTag = kw => { tags = tags.filter(s => !s.includes(kw)); };
if (r.hOv != null && r.hN >= 8) {
if (r.hOv >= 66 && !hasTag("⭐主场硬大球")) tags.unshift("⭐主场硬大球");
else if (r.hOv < 58) dropTag("⭐主场硬大球");
if (r.hOv <= 36.5 && !hasTag("黑洞")) tags.push("🚫大球黑洞");
else if (r.hOv > 42 && (r.aOv == null || r.aOv > 42)) dropTag("黑洞");
}
if (r.aOv != null && r.aN >= 8) {
if (r.aOv >= 66 && !hasTag("⭐客场硬大球")) tags.unshift("⭐客场硬大球");
else if (r.aOv < 58) dropTag("⭐客场硬大球");
if (r.aOv <= 36.5 && !hasTag("黑洞")) tags.push("🚫大球黑洞");
}
t.tag = tags.join(" | ");
t.dynUpdated = true;
});
}
runStrictRollingEval();
function pickOutcome(x) {
if (!x || !x.done) return "WAIT";
const mRes = (x.mRes != null) ? x.mRes : (x.estLine != null && x.tot != null ? ouScore(x.tot, x.estLine) : null);
if (mRes === 0) return "PUSH";
if (x.ev && x.ev.isRec) {
if (mRes != null) return mRes > 0 ? "WIN" : "LOSE";
return x.over25 ? "WIN" : "LOSE";
}
return "WAIT";
}
const LOCK_STORAGE_KEY = "fb_locked_picks_v47";
const LOCKED_EV_MAP = (() => {
try { return JSON.parse(localStorage.getItem(LOCK_STORAGE_KEY) || "{}") || {}; } catch (e) { return {}; }
})();
function saveLockedEvMap() {
try { localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(LOCKED_EV_MAP)); } catch (e) {}
}
function ensurePickLocked(m) {
if (!m || !m.bkKey || !m.ev) return;
const saved = LOCKED_EV_MAP[m.bkKey];
const hasAnyRec = !!(m.ev.isRec || m.ev.htBreak?.isHtBreak || m.ev.shBreak?.isShBreak);
if (saved && (saved.isRec || saved.htBreak?.isHtBreak || saved.shBreak?.isShBreak)) {
if (saved.isRec) {
m.ev = { ...m.ev, score: saved.score, tier: saved.tier, tierLabel: saved.tierLabel, isRec: saved.isRec, reasons: saved.reasons || m.ev.reasons };
}
if (saved.htBreak?.isHtBreak && !m.ev.htBreak?.isHtBreak) m.ev.htBreak = saved.htBreak;
if (saved.shBreak?.isShBreak && !m.ev.shBreak?.isShBreak) m.ev.shBreak = saved.shBreak;
m.locked = true;
if (saved.lockedLine != null && m.estLine == null) m.estLine = saved.lockedLine;
if (m.done && m.estLine != null) m.mRes = ouScore(m.tot, m.estLine);
} else if (hasAnyRec) {
LOCKED_EV_MAP[m.bkKey] = {
score: m.ev.score,
tier: m.ev.tier, tierLabel: m.ev.tierLabel,
isRec: !!m.ev.isRec,
reasons: m.ev.reasons,
htBreak: m.ev.htBreak?.isHtBreak ? m.ev.htBreak : null,
shBreak: m.ev.shBreak?.isShBreak ? m.ev.shBreak : null,
lockedLine: m.estLine
};
m.locked = true;
saveLockedEvMap();
}
}
FIXTURES.forEach(ensurePickLocked);
const getNowBjIso = () => new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const shiftBjIso = (baseIso, deltaDays) => new Date(new Date(baseIso + "T00:00:00Z").getTime() + deltaDays * 86400000).toISOString().slice(0, 10);
const FX_PAIR_SET = new Set(FIXTURES.map(x => `${x.lg}|${x.bjDate}|${x.home}|${x.away}`));
const FX_CN_PAIR_SET = new Set(FIXTURES.map(x => `${x.lg}|${x.bjDate}|${cn(x.home)}|${cn(x.away)}`));
var NOW_BJ_ISO = getNowBjIso();
var YESTERDAY_BJ_ISO = shiftBjIso(NOW_BJ_ISO, -1);
var PLUS3_BJ_ISO = shiftBjIso(NOW_BJ_ISO, 3);
var WEEK7_MAX_ISO = shiftBjIso(NOW_BJ_ISO, 7);
var WEEK7_EXTRA = [];
var ALL_WEEK7 = [];
var ALL_BY_IDX = {};
var TODAY_POOL = [];
var TODAY_WINDOW_DATES = [];
var TODAY_DATES = [];
var ACTIVE_TODAY_DAY = "ALL";
var curDay = "ALL";
function buildWeek7Extra() {
const _seenNextCn = new Set();
const _nextSorted = APP_DATA.next
.filter(n => n[2] >= YESTERDAY_BJ_ISO && n[2] <= WEEK7_MAX_ISO)
.slice()
.sort((a, b) => {
const ka = `${a[0]}|${a[2]}|${a[4]}|${a[5]}`, kb = `${b[0]}|${b[2]}|${b[4]}|${b[5]}`;
const hasA = (LIVE_MAP[ka] || BK_MAP[ka]) ? 1 : 0;
const hasB = (LIVE_MAP[kb] || BK_MAP[kb]) ? 1 : 0;
return hasB - hasA;
});
return _nextSorted.filter(n => {
const enKey = `${n[0]}|${n[2]}|${n[4]}|${n[5]}`;
const cnKey = `${n[0]}|${n[2]}|${cn(n[4])}|${cn(n[5])}`;
if (FX_PAIR_SET.has(enKey) || FX_CN_PAIR_SET.has(cnKey) || _seenNextCn.has(cnKey)) return false;
_seenNextCn.add(cnKey);
return true;
}).map((n, i) => {
const lg = n[0], bjDate = n[2], bjClock = n[3], home = n[4], away = n[5];
const hCn = cn(home), aCn = cn(away);
const hT = TEAM_BY_CN[lg+"|"+hCn], aT = TEAM_BY_CN[lg+"|"+aCn];
const hS = STATS26_BY_CN[lg+"|"+hCn], aS = STATS26_BY_CN[lg+"|"+aCn];
const dt = new Date(bjDate + "T" + bjClock + ":00+08:00");
const ukDt = new Date(dt.getTime() - 8 * 3600 * 1000);
const dow = ukDt.getUTCDay(); const isWk = (dow === 0 || dow === 6); const hour = ukDt.getUTCHours();
const bkKey = `${lg}|${bjDate}|${home}|${away}`;
const lv = LIVE_MAP[bkKey] || null;
const bkObj = BK_MAP[bkKey] || null;
const b3ou = lv?.b365?.ouC, dkou = lv?.dk?.ouC;
const bkOuRow = Array.isArray(bkObj?.ou) ? (Array.isArray(bkObj.ou[0]) ? bkObj.ou[0] : bkObj.ou) : null;
const bkEuRow = Array.isArray(bkObj?.eu) ? (bkObj.eu.find(r => Array.isArray(r) && r[1] > 1 && r[3] > 1) || null) : null;
const bkAhRow = Array.isArray(bkObj?.ah) ? (Array.isArray(bkObj.ah[0]) ? bkObj.ah[0] : bkObj.ah) : null;
const bO = (b3ou?.[1]===2.5 && b3ou?.[0]) ? b3ou[0] : (dkou?.[0] || (bkOuRow?.[1] > 1 ? bkOuRow[1] : null));
const bU = (b3ou?.[1]===2.5 && b3ou?.[2]) ? b3ou[2] : (dkou?.[2] || (bkOuRow?.[2] > 1 ? bkOuRow[2] : null));
const pO = (bO > 1 && bU > 1) ? +((1/bO)/(1/bO + 1/bU)).toFixed(4) : null;
const estLine = pO != null ? fairMainLine(pO) : null;
const euC = lv?.b365?.euC || lv?.dk?.euC || (bkEuRow ? [bkEuRow[1], bkEuRow[2], bkEuRow[3]] : []);
const ah = lv?.dk?.ahC?.[1] ?? (typeof bkAhRow?.[1] === "number" ? bkAhRow[1] : null);
const minEu = (euC[0] && euC[2]) ? Math.min(euC[0], euC[2]) : null;
const ftStr = FT_RESULTS[bkKey] || FT_LOCAL_CACHE[bkKey] || null;
let done = false, postponed = false, hg = null, ag = null, tot = null, over25 = null;
if (ftStr === "POSTPONED") { postponed = true; }
else if (ftStr && /^\d+-\d+$/.test(ftStr)) {
const parts = ftStr.split("-").map(Number);
done = true; hg = parts[0]; ag = parts[1]; tot = hg + ag; over25 = tot >= 3;
}
const htStr = HT_RESULTS[bkKey] || null;
let htH = null, htA = null, htTot = null, htBreakHit = null, shH = null, shA = null, shTot = null, shScore = null, shHit = null;
if (htStr && /^\d+-\d+$/.test(htStr)) {
const hp = htStr.split("-").map(Number);
htH = hp[0]; htA = hp[1]; htTot = htH + htA; htBreakHit = htTot >= 1;
if (done && hg != null && ag != null) {
shH = Math.max(0, hg - htH); shA = Math.max(0, ag - htA); shTot = shH + shA; shScore = `${shH}-${shA}`; shHit = shTot >= 1;
}
}
const base = {
idx: 1000 + i, hasOdds: !!(bO && bU), round: n[1], lg, date: bjDate, time: bjClock, bjDate, bjTime: bjDate.slice(5) + " " + bjClock, bjClock,
isWk, hour, home, away, homeCn: hCn, awayCn: aCn, ref: "",
bO, bU, aO: bO, aU: bU, mO: bO, pO, estLine, ah, euH: euC[0]||null, euD: euC[1]||null, euA: euC[2]||null, minEu,
hRk: hS?hS[0]:null, hGF: hS?hS[2]:null, hGA: hS?hS[3]:null, hST: hS?hS[4]:null, hSTA: hS?hS[5]:null, hXG: hS?hS[6]:null, hXGA: hS?hS[7]:null, hOv26: hS?hS[8]:null, hL5: hS?hS[9]:"", hL5g: hS?hS[10]:null,
aRk: aS?aS[0]:null, aGF: aS?aS[2]:null, aGA: aS?aS[3]:null, aST: aS?aS[4]:null, aSTA: aS?aS[5]:null, aXG: aS?aS[6]:null, aXGA: aS?aS[7]:null, aOv26: aS?aS[8]:null, aL5: aS?aS[9]:"", aL5g: aS?aS[10]:null,
hTag: hT?hT.tag:"", aTag: aT?aT.tag:"",
hHistOv: hT?hT.hOv:null, hHistMWin: hT?hT.hMWin:null, hHistMRoi: hT?hT.hMRoi:null, hHist3: hT?hT.h3:"",
aHistOv: aT?aT.aOv:null, aHistMWin: aT?aT.aMWin:null, aHistMRoi: aT?aT.aMRoi:null, aHist3: aT?aT.a3:"",
bk: bkObj, live: lv, bkKey, dp: null, liveO: null, liveU: null,
done, postponed, ft: ftStr, hg, ag, tot, over25, ht: htStr, htH, htA, htTot, htBreakHit, shH, shA, shTot, shScore, shHit, htFirstMin: (HT_FIRST_MIN[bkKey] ?? null), mRes: (done && estLine != null) ? ouScore(tot, estLine) : null
};
base.ev = evaluateMatch(base);
return base;
});
}
function rebuildRollingWindow(keepCurDay = true) {
NOW_BJ_ISO = getNowBjIso();
YESTERDAY_BJ_ISO = shiftBjIso(NOW_BJ_ISO, -1);
PLUS3_BJ_ISO = shiftBjIso(NOW_BJ_ISO, 5);
WEEK7_MAX_ISO = shiftBjIso(NOW_BJ_ISO, 7);
WEEK7_EXTRA = buildWeek7Extra();
ALL_WEEK7 = [...FIXTURES, ...WEEK7_EXTRA];
ALL_BY_IDX = {};
ALL_WEEK7.forEach(x => ALL_BY_IDX[x.idx] = x);
TODAY_POOL = ALL_WEEK7.filter(x => x.bjDate >= YESTERDAY_BJ_ISO && x.bjDate <= PLUS3_BJ_ISO);
TODAY_WINDOW_DATES = [-1, 0, 1, 2, 3, 4, 5].map(d => shiftBjIso(NOW_BJ_ISO, d));
TODAY_DATES = TODAY_WINDOW_DATES;
ACTIVE_TODAY_DAY = TODAY_POOL.some(x => x.bjDate === NOW_BJ_ISO && (x.ev.isRec || x.ev.htBreak?.isHtBreak || x.ev.shBreak?.isShBreak)) ? NOW_BJ_ISO : "ALL";
if (!keepCurDay || (curDay !== "ALL" && !TODAY_DATES.includes(curDay))) {
curDay = ACTIVE_TODAY_DAY;
}
}
rebuildRollingWindow(false);
function _lookupTmHalf(lg, tmEn) {
const map = APP_DATA.tmHalfStats || {};
if (map[`${lg}|${tmEn}`]) return map[`${lg}|${tmEn}`];
const targetCn = cn(tmEn);
const prefix = lg + "|";
for (const k of Object.keys(map)) {
if (k.startsWith(prefix) && cn(k.slice(prefix.length)) === targetCn) return map[k];
}
return null;
}
function _lookupTeamPeak(lg, tm) {
const map = (window.TEAM_TIME_PROFILES || {})[lg];
if (!map || !tm) return null;
const cnName = (typeof cn === "function") ? cn(tm) : tm;
const v = map[cnName] || map[tm] || null;
return typeof v === "string" ? v : (v && v.peak ? v.peak : null);
}
function _peakShift(peak, half) {
if (!peak) return 0;
if (half === "HT") {
  if (peak === "0-15'" || peak === "16-30'") return -2;
  if (peak === "61-75'" || peak === "76-90+'") return 2;
  return 0;
} else {
  if (peak === "46-60'") return -3;
  if (peak === "76-90+'") return 2;
  return 0;
}
}
function _leagueAnchorMin(lg, half) {
const lp = (window.LEAGUE_LIVE_PROFILES || {})[lg];
if (!lp) return { base: half === "HT" ? 20 : 58, lp: null, lineHint: half === "HT" ? "上半场大0.5" : "下半场大0.5", hitHint: "" };
if (half === "HT") {
  const h075 = lp.htFull075, h10 = lp.htFull10;
  if (h075 && h075.hitPct >= 62) {
    return { base: Math.max(12, Math.min(24, Math.round(h075.minMean))), lp, lineHint: "半场大0.75(满水)/0.5", hitHint: `${lg}0.75满水破蛋${h075.hitPct}%` };
  }
  if (h10 && h10.hitPct >= 68 && h10.minMean >= 6) {
    return { base: Math.max(10, Math.min(20, Math.round(h10.minMean) + 2)), lp, lineHint: "半场大1.0(满水)转0.75", hitHint: `${lg}1.0满水破蛋${h10.hitPct}%` };
  }
  const b = (h075 && h075.minMean < 14) ? 22 : 24;
  return { base: b, lp, lineHint: "半场大0.5(高水)", hitHint: `${lg}31-45+'占${(lp.bucketPct||[])[2] ?? '-'}%` };
} else {
  const bp = lp.bucketPct || [];
  if (bp[5] >= 24.5) {
    return { base: 63, lp, lineHint: "滚球大0.75/0.5", hitHint: `${lg}76-90+'占${bp[5]}%` };
  }
  if (bp[4] >= 17.5 && bp[4] >= (bp[5] || 0) - 3) {
    return { base: 57, lp, lineHint: "滚球再进1球(0.75满水)", hitHint: `${lg}61-75'占${bp[4]}%` };
  }
  return { base: 54, lp, lineHint: "下半场大0.5/0.75", hitHint: `${lg}46-75'占${((bp[3]||0)+(bp[4]||0)).toFixed(1)}%` };
}
}
function getBestSingleEntry(m) {
const ev = m.ev || {};
const isHt = !!ev.htBreak?.isHtBreak;
const isSh = !!ev.shBreak?.isShBreak;
if (!isHt && !isSh) return null;
const hHalf = _lookupTmHalf(m.lg, m.home); // [htAll, htHome, htAway, shAll, shHome, shAway]
const aHalf = _lookupTmHalf(m.lg, m.away);
const hHtHome = hHalf ? hHalf[1] : null;
const aHtAway = aHalf ? aHalf[2] : null;
const hShHome = hHalf ? hHalf[4] : null;
const aShAway = aHalf ? aHalf[5] : null;
const htDist = (hHtHome != null && aHtAway != null) ? +((hHtHome + aHtAway) / 2).toFixed(1)
: (hHtHome != null ? hHtHome : (aHtAway != null ? aHtAway : (ev.v3?.ht5 != null ? +ev.v3.ht5.toFixed(1) : 70.0)));
const shDist = (hShHome != null && aShAway != null) ? +((hShHome + aShAway) / 2).toFixed(1)
: (hShHome != null ? hShHome : (aShAway != null ? aShAway : 75.0));
const hasStats = (m.hGF != null && m.aGA != null && m.aGF != null && m.hGA != null);
const atkDefMatch = hasStats ? +(((m.hGF + m.aGA) / 2) + ((m.aGF + m.hGA) / 2)).toFixed(2) : null;
const sotSum = (m.hST != null && m.aST != null) ? +(m.hST + m.aST).toFixed(1) : null;
const xgSum = (m.hXG != null && m.aXG != null) ? +(m.hXG + m.aXG).toFixed(2) : null;
let effLevel = "MID";
if ((atkDefMatch != null && atkDefMatch >= 3.10) || (sotSum != null && sotSum >= 10.5) || (xgSum != null && xgSum >= 3.0)) effLevel = "HIGH";
else if ((atkDefMatch != null && atkDefMatch <= 2.35) && (sotSum == null || sotSum < 8.5)) effLevel = "LOW";
const o25Cur = m.live?.b365?.ouC?.[1] === 2.5 ? m.live.b365.ouC[0] : (m.live?.dk?.ouC?.[0] ?? m.aO ?? m.bO ?? null);
const o25Open = m.live?.b365?.ouO?.[1] === 2.5 ? m.live.b365.ouO[0] : (m.live?.dk?.ouO?.[0] ?? m.bO ?? null);
const o25Drop = (o25Open != null && o25Cur != null) ? +(o25Open - o25Cur).toFixed(2) : 0;
const dpPct = m.dp != null ? +(m.dp * 100).toFixed(1) : 0;
let oddsTrend = "FLAT"; // DROP(显著降水砸大) | SLIGHT_DROP | FLAT | RISE(升水降温)
if (o25Drop >= 0.04 || dpPct >= 1.2) oddsTrend = "DROP";
else if (o25Drop > 0 || dpPct > 0.3) oddsTrend = "SLIGHT_DROP";
else if (o25Drop <= -0.04 || dpPct <= -1.2) oddsTrend = "RISE";
const hm = ev.halfModel || {};
const pDrawPct = hm.pDrawPct;
let half;
if (isHt && !isSh) half = "HT";
else if (isSh && !isHt) half = "SH";
else if (pDrawPct != null) {
half = (pDrawPct < 22.0) ? "HT" : "SH";
} else {
const htLift = (hm.pHTPct ?? htDist) - (hm.lgHtBase ?? 72);
const shLift = (hm.pSHPct ?? shDist) - (hm.lgShBase ?? 79);
half = (htLift >= shLift) ? "HT" : "SH";
}
const distTxt = half === "HT"
? `主客上半场分布 ${htDist}%` + (hHtHome != null && aHtAway != null ? `(主${hHtHome}%/客${aHtAway}%)` : "")
: `主客下半场分布 ${shDist}%` + (hShHome != null && aShAway != null ? `(主${hShHome}%/客${aShAway}%)` : "");
const effTxt = atkDefMatch != null
? `攻防对冲 ${atkDefMatch}球` + (sotSum != null ? `·射正${sotSum}` : "")
: (m.estLine != null ? `盘口预期 ${m.estLine}球` : "攻防均衡");
const oddsTxt = oddsTrend === "DROP"
? `赔率降水↓${Math.abs(o25Drop).toFixed(2)}(概率+${dpPct}%)`
: (oddsTrend === "SLIGHT_DROP" ? `小幅降水↓${Math.abs(o25Drop).toFixed(2)}`
: (oddsTrend === "RISE" ? `临场升水↑${Math.abs(o25Drop).toFixed(2)}`
: (o25Cur != null ? `大2.5稳在${o25Cur}` : "盘口平稳")));
const hPeak = _lookupTeamPeak(m.lg, m.home);
const aPeak = _lookupTeamPeak(m.lg, m.away);
const peakTag = (hPeak || aPeak) ? ` · 峰[${hPeak||'-'}/${aPeak||'-'}]` : "";
const anchor = _leagueAnchorMin(m.lg, half);
const pShift = Math.round((_peakShift(hPeak, half) + _peakShift(aPeak, half)) / 2);
let mShift = 0;
if (oddsTrend === "DROP" || oddsTrend === "SLIGHT_DROP") mShift -= 2;
else if (oddsTrend === "RISE") mShift += 3;
if (effLevel === "HIGH") mShift -= 2;
else if (effLevel === "LOW") mShift += 2;
if (half === "HT") {
if (htDist >= 78) mShift -= 2;
else if (htDist < 72) mShift += 2;
const tStart = Math.max(10, Math.min(28, anchor.base + pShift + mShift));
const tEnd = Math.min(35, tStart + 7);
const win = `上半场 ${tStart}'–${tEnd}'` + (anchor.lp ? ` · ${anchor.lineHint}` : "");
const act = anchor.lp
  ? `0:0 至 ${tStart}'–${tEnd}' 切入【${anchor.lineHint}】（${anchor.hitHint}）`
  : (tStart <= 17 ? "高分布+降水，0:0 达 ≥1.75 提前切入【上半场大0.5】" : "0:0 且水位升至 ≥1.85 切入【上半场大0.5】");
const probTxt = hm.pHTPct != null ? `模型预测 上${hm.pHTPct}% / 下${hm.pSHPct ?? '-'}%` + (pDrawPct != null ? ` · 平率${pDrawPct}%` : "") : distTxt;
return { half: "HT", grade: ev.htBreak?.grade || "A", isResonance: !!ev.htBreak?.isResonance, window: win, action: act, distTxt: distTxt + peakTag, effTxt, oddsTxt, probTxt };
} else {
if (shDist >= 82) mShift -= 2;
else if (shDist < 76) mShift += 2;
const tStart = Math.max(49, Math.min(68, anchor.base + pShift + mShift));
const tEnd = Math.min(78, tStart + 8);
const win = `下半场 ${tStart}'–${tEnd}'` + (anchor.lp ? ` · ${anchor.lineHint}` : "");
const act = anchor.lp
  ? `下半场僵局至 ${tStart}'–${tEnd}' 切入【${anchor.lineHint}】（${anchor.hitHint}）`
  : (tStart <= 55 ? "下半场高产+降水，易边未破门直接切入【下半场大0.5】" : "等体能拐点后段，水位升至 ≥1.85 切入【下半场大0.5】");
const probTxt = hm.pSHPct != null ? `模型预测 下${hm.pSHPct}% / 上${hm.pHTPct ?? '-'}%` + (pDrawPct != null ? ` · 平率${pDrawPct}%` : "") : distTxt;
return { half: "SH", grade: ev.shBreak?.grade || "A", isResonance: !!ev.shBreak?.isResonance, window: win, action: act, distTxt: distTxt + peakTag, effTxt, oddsTxt, probTxt };
}
}
function computeDynamicEntryNodes(m, half = "HT") {
const ev = m.ev || {};
const hm = ev.halfModel || {};
const hHalf = _lookupTmHalf(m.lg, m.home); // [htAll, htHome, htAway, shAll, shHome, shAway]
const aHalf = _lookupTmHalf(m.lg, m.away);
const hHt = hHalf ? hHalf[1] : null, aHt = aHalf ? aHalf[2] : null;
const hSh = hHalf ? hHalf[4] : null, aSh = aHalf ? aHalf[5] : null;
const htDist = (hHt != null && aHt != null) ? +((hHt + aHt) / 2).toFixed(1)
  : (hHt != null ? hHt : (aHt != null ? aHt : (ev.v3?.ht5 != null ? +ev.v3.ht5.toFixed(1) : (hm.lgHtBase ?? 72.0))));
const shDist = (hSh != null && aSh != null) ? +((hSh + aSh) / 2).toFixed(1)
  : (hSh != null ? hSh : (aSh != null ? aSh : (hm.lgShBase ?? 79.0)));
const hasStats = (m.hGF != null && m.aGA != null && m.aGF != null && m.hGA != null);
const atkDef = hasStats ? +(((m.hGF + m.aGA) / 2) + ((m.aGF + m.hGA) / 2)).toFixed(2) : null;
const sotSum = (m.hST != null && m.aST != null) ? +(m.hST + m.aST).toFixed(1) : null;
const xgSum = (m.hXG != null && m.aXG != null) ? +(m.hXG + m.aXG).toFixed(2) : null;
const o25Cur = m.live?.b365?.ouC?.[1] === 2.5 ? m.live.b365.ouC[0] : (m.live?.dk?.ouC?.[0] ?? m.aO ?? m.bO ?? null);
const o25Open = m.live?.b365?.ouO?.[1] === 2.5 ? m.live.b365.ouO[0] : (m.live?.dk?.ouO?.[0] ?? m.bO ?? null);
const o25Drop = (o25Open != null && o25Cur != null) ? +(o25Open - o25Cur).toFixed(2) : 0;
const dpPct = m.dp != null ? +(m.dp * 100).toFixed(1) : 0;
const pDrawPct = hm.pDrawPct;
const estLine = m.estLine ?? 2.5;

// 1. 球队进球时间分布偏移（快热提前，慢热推迟）
let distShift = 0;
if (half === "HT") {
  if (htDist >= 80) distShift = -4;
  else if (htDist >= 75) distShift = -2;
  else if (htDist <= 68) distShift = 4;
  else if (htDist <= 71) distShift = 2;
} else {
  if (shDist >= 85) distShift = -4;
  else if (shDist >= 80) distShift = -2;
  else if (shDist <= 73) distShift = 4;
  else if (shDist <= 76) distShift = 2;
}
// 2. 本场攻防数据偏移
let statShift = 0;
if ((atkDef != null && atkDef >= 3.2) || (xgSum != null && xgSum >= 3.1) || (sotSum != null && sotSum >= 11.0)) statShift = -3;
else if ((atkDef != null && atkDef >= 2.85) || (xgSum != null && xgSum >= 2.75)) statShift = -1;
else if ((atkDef != null && atkDef <= 2.35) || (sotSum != null && sotSum <= 7.5)) statShift = 3;
// 3. 本场赔率与临场异动偏移
let oddsShift = 0;
if ((o25Cur != null && o25Cur <= 1.50) || estLine >= 3.25) oddsShift -= 2;
else if (o25Cur != null && o25Cur >= 1.85) oddsShift += 2;
if (o25Drop >= 0.04 || dpPct >= 1.2) oddsShift -= 2;
else if (o25Drop <= -0.04 || dpPct <= -1.2) oddsShift += 3;
if (half === "HT" && pDrawPct != null && pDrawPct < 20) oddsShift -= 1;

const baseProbPct = half === "HT" ? (hm.pHTPct ?? htDist) : (hm.pSHPct ?? shDist);
const p0 = Math.max(0.55, Math.min(0.95, baseProbPct / 100));
const lamHalf = -Math.log(1 - p0);

const hPeakD = _lookupTeamPeak(m.lg, m.home);
const aPeakD = _lookupTeamPeak(m.lg, m.away);
const peakShiftD = Math.round((_peakShift(hPeakD, half) + _peakShift(aPeakD, half)) / 2);
const anchorD = _leagueAnchorMin(m.lg, half);

const distSummary = (half === "HT"
  ? `主客上半场分布 ${htDist}%` + (hHt != null && aHt != null ? `（主${hHt}% / 客${aHt}%）` : "")
  : `主客下半场分布 ${shDist}%` + (hSh != null && aSh != null ? `（主${hSh}% / 客${aSh}%）` : ""))
  + ((hPeakD || aPeakD) ? ` · 高产峰[${hPeakD||'-'}/${aPeakD||'-'}]` : "");
const statSummary = atkDef != null
  ? `攻防预期 ${atkDef}球` + (xgSum != null ? ` · xG ${xgSum}` : "") + (sotSum != null ? ` · 射正 ${sotSum}` : "")
  : `主盘预期 ${estLine}球`;
const oddsSummary = (o25Cur != null ? `大2.5 @${o25Cur}` : `盘口 ${estLine}`)
  + (o25Drop >= 0.04 || dpPct >= 1.2 ? ` · 临场降水↓${Math.abs(o25Drop).toFixed(2)}` : (o25Drop <= -0.04 || dpPct <= -1.2 ? ` · 临场升水↑${Math.abs(o25Drop).toFixed(2)}` : " · 水位平稳"))
  + (anchorD.hitHint ? ` · ${anchorD.hitHint}` : (pDrawPct != null ? ` · 平率${pDrawPct}%` : ""));

const nodes = [];
if (half === "HT") {
  const t1 = Math.max(10, Math.min(28, Math.round(anchorD.base + peakShiftD + distShift + statShift + oddsShift)));
  const calcHt = (t) => {
    const remFrac = Math.max(0.18, (47 - t) / 47);
    const pCond = 1 - Math.exp(-lamHalf * remFrac);
    const pct = +(pCond * 100).toFixed(1);
    const fairOdds = +(1 / pCond).toFixed(2);
    return { t, pct, fairOdds };
  };
  const n1 = calcHt(t1);
  nodes.push({
    ...n1,
    primary: true,
    lbl: `⭐ ${n1.t}' 核心买点（${anchorD.lineHint}）`,
    desc: anchorD.hitHint ? `基于${anchorD.hitHint}与主客时段分布精准校准` : (t1 <= 17 ? "快热+强攻/降水局，提前卡位防早球" : "分布与赔率均衡，黄金盈亏比切入窗")
  });
  if (t1 <= 24) {
    const t2 = Math.min(33, t1 + 7);
    const n2 = calcHt(t2);
    nodes.push({
      ...n2,
      primary: false,
      lbl: `🔥 ${n2.t}' 高赔补仓点（半场大0.5）`,
      desc: "若首点未破门，借半场前高水搏补时破蛋"
    });
  }
} else {
  const t1 = Math.max(49, Math.min(68, Math.round(anchorD.base + peakShiftD + distShift + statShift + oddsShift)));
  const calcSh = (t) => {
    const elapsedSh = Math.max(0, t - 45);
    const remFrac = Math.max(0.18, (48 - elapsedSh) / 48);
    const pCond = 1 - Math.exp(-lamHalf * remFrac);
    const pct = +(pCond * 100).toFixed(1);
    const fairOdds = +(1 / pCond).toFixed(2);
    return { t, pct, fairOdds };
  };
  const n1 = calcSh(t1);
  nodes.push({
    ...n1,
    primary: true,
    lbl: `⭐ ${n1.t}' 核心买点（${anchorD.lineHint}）`,
    desc: anchorD.hitHint ? `基于${anchorD.hitHint}与主客末段分布精准校准` : (t1 <= 55 ? "后程高产+深盘压制，易边尽早切入" : "体能下滑+换人窗口，稳健上车点")
  });
  if (t1 <= 65) {
    const t2 = Math.min(76, t1 + 8);
    const n2 = calcSh(t2);
    nodes.push({
      ...n2,
      primary: false,
      lbl: `🔥 ${n2.t}' 末段高赔点（滚球大0.5）`,
      desc: "尾盘体能枯竭+压上反击，高盈亏比切入"
    });
  }
}
return { half, baseProbPct: +baseProbPct.toFixed(1), nodes, distSummary, statSummary, oddsSummary };
}