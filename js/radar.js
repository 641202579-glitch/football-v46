const LIVE_INPLAY_STATE = {}; // bkKey -> { eid, slug, lg, home, away, clock, min, isHT, hg, ag, hShots, aShots, hSot, aSot, hCor, aCor, totRed, sig, updatedAt }
let _liveMonitorTimer = null;
let _liveMonitorActive = false;
let _liveMonitorBusy = false;
const _liveAlertedKeys = new Set();
function analyzeLiveSignal(st, m) {
const min = st.min || 1;
const hg = st.hg || 0, ag = st.ag || 0, curG = hg + ag;
const hShots = st.hShots || 0, aShots = st.aShots || 0, totShots = hShots + aShots;
const hSot = st.hSot || 0, aSot = st.aSot || 0, totSot = hSot + aSot;
const hCor = st.hCor || 0, aCor = st.aCor || 0, totCor = hCor + aCor;
const totRed = st.totRed || 0;
const isHT = !!st.isHT;
const effMin = Math.max(10, isHT ? 45 : min);
const sotRate90 = (totSot / effMin) * 90;
const shotRate90 = (totShots / effMin) * 90;
const isMutualAttack = (hShots >= 3 && aShots >= 3 && hSot >= 1 && aSot >= 1 && (totShots >= 8 || totSot >= 3 || totCor >= 5))
|| (hShots >= 4 && aShots >= 4 && shotRate90 >= 24);
const isOneSideSiege = !isMutualAttack && ((Math.max(hShots, aShots) >= 7 && Math.max(hSot, aSot) >= 3) || (sotRate90 >= 10 && totCor >= 5));
const isSlow = !isMutualAttack && !isOneSideSiege && effMin >= 18 && totSot <= 1 && totShots <= 5;
let stateLabel = "⚖️ 正常对峙";
if (totRed > 0) stateLabel = "🟥 红牌打破平衡";
else if (isMutualAttack) stateLabel = isHT || min <= 45 ? "🔥 上半场双向互攻对轰" : "🔥 下半场双向互攻对轰";
else if (isOneSideSiege) stateLabel = (hShots >= aShots ? "⚡ 主队围攻高压" : "⚡ 客队围攻高压");
else if (isSlow) stateLabel = "🧊 偏闷试探期";
const preBe = m ? getBestSingleEntry(m) : null;
const preDistTip = preBe ? preBe.distTxt : "";
if (isHT) {
if (isMutualAttack || isOneSideSiege || totRed > 0) {
return {
actionable: true, stateLabel,
direction: `下半场大 0.5 球（全场大 ${(curG + 0.5).toFixed(1)}）`,
window: "下半场 50'–56' 精准切入",
reason: `上半场已形成高强度攻防（射门${hShots}:${aShots}·射正${hSot}:${aSot}），易边体能下降极易破门` + (preDistTip ? `；${preDistTip}` : "")
};
}
return {
actionable: false, stateLabel,
direction: "中场观望 · 等待下半场提速",
window: "观察至 55' 若射正增加再切下半场大0.5",
reason: `上半场射正偏少（${hSot}:${aSot}），暂不盲目追大`
};
}
const preHasHt = !!m?.ev?.htBreak?.isHtBreak;
const preHasSh = !!m?.ev?.shBreak?.isShBreak;
const scoreDiff = Math.abs(hg - ag);
if (min <= 45) {
if (curG === 0 && preHasHt && min >= 15 && min <= 22 && totSot >= 2) {
return {
actionable: true, stateLabel: "✅ 赛前T模板+赛中射正二次确认",
direction: "上半场大 0.5 球（高性价比黄金窗）",
window: `立即切入 ${min}'–${Math.min(26, min + 4)}'（0:0 水位拉高即上车）`,
reason: `赛前命中半场模型且 ${min}' 双方射正已达 ${totSot} 次（${hSot}:${aSot}），避开假低水闷局，二次确认有效`
};
}
if (curG === 0 && preHasHt && min >= 18 && totSot === 0 && totShots <= 4) {
return {
actionable: false, stateLabel: "🧊 假低水闷局预警",
direction: "暂缓切入 · 过滤临场消极盘",
window: "等双方出现≥2次射正再介入，否则放弃上半场",
reason: `虽赛前盘口看好，但开场 ${min}' 双方 0 射正（射门${hShots}:${aShots}），按赛中风控暂不盲追`
};
}
if (curG === 0 && (isMutualAttack || isOneSideSiege || totRed > 0)) {
if (min <= 33) {
const wStart = Math.max(min, 14), wEnd = Math.min(36, wStart + 5);
return {
actionable: true, stateLabel,
direction: "上半场大 0.5 球",
window: `立即切入 ${wStart}'–${wEnd}'（0:0 达≥1.75即上车）`,
reason: `上半场攻防节奏拉满（射门${hShots}:${aShots}·射正${hSot}:${aSot}·角球${hCor}:${aCor}），半场破蛋概率大增`
};
} else {
return {
actionable: true, stateLabel,
direction: "下半场大 0.5 球（蓄力转下半场）",
window: "等下半场 50'–56' 切入（不追上半场尾声高风险）",
reason: `上半场持续互攻仍 0:0，34' 后博半场时间偏短，转切下半场开局胜率更稳`
};
}
}
if (curG >= 1 && (isMutualAttack || totRed > 0) && min <= 34) {
return {
actionable: true, stateLabel,
direction: `上半场大 ${(curG + 0.5).toFixed(1)} / 下半场大 0.5`,
window: `轻博 ${min}'–${Math.min(38, min + 5)}' 或稳健等下半场 52'–58'`,
reason: `已有进球且双方仍在对攻（射门${hShots}:${aShots}·射正${hSot}:${aSot}），开放格局延续`
};
}
return {
actionable: false, stateLabel,
direction: "暂不介入 · 持续监控中",
window: "等待双方射正≥3 或 22'–28' 节奏起势",
reason: `当前射门${hShots}:${aShots}、射正${hSot}:${aSot}，尚未形成明显互攻信号`
};
} else {
if (min >= 82) {
return {
actionable: false, stateLabel: "⏱️ 尾声阶段",
direction: "比赛临近结束 · 不再追单",
window: "82' 后停止介入",
reason: "剩余时间不足，严守风控纪律"
};
}
if (scoreDiff >= 2 && min <= 62 && (isSlow || sotRate90 < 8.5) && totRed === 0) {
return {
actionable: false, stateLabel: "🛡️ 防2-0/3-0收兵局预警",
direction: "暂不追下半场 · 强队疑似控球收兵",
window: "若领先方/落后方射正未明显提速则放弃",
reason: `当前分差已达 ${scoreDiff} 球（${hg}:${ag}）且赛中射正节奏偏缓（${hSot}:${aSot}），按风控避开收兵消耗局`
};
}
if (isMutualAttack || isOneSideSiege || totRed > 0 || sotRate90 >= 10) {
const wStart = Math.max(min, 50), wEnd = Math.min(78, wStart + 5);
return {
actionable: true, stateLabel,
direction: `全场大 ${(curG + 0.5).toFixed(1)} 球（下半场追1球）`,
window: `立即切入 ${wStart}'–${wEnd}'（水位≥1.80）`,
reason: `下半场攻势活跃（射门${hShots}:${aShots}·射正${hSot}:${aSot}·角球${hCor}:${aCor}），具备再破门条件`
};
}
return {
actionable: false, stateLabel,
direction: "暂不介入 · 继续监控",
window: "观察至 64'–70' 若射正/角球突增再介入",
reason: `下半场节奏偏平（射正${hSot}:${aSot}），等待真实进攻信号`
};
}
}
function playLiveBeep() {
try {
const ctx = new (window.AudioContext || window.webkitAudioContext)();
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = "sine"; osc.frequency.value = 880;
gain.gain.setValueAtTime(0.08, ctx.currentTime);
gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
osc.connect(gain); gain.connect(ctx.destination);
osc.start(); osc.stop(ctx.currentTime + 0.25);
} catch (e) {}
}
function renderLiveRadarPanel() {
const listEl = document.getElementById("liveRadarList");
const stEl = document.getElementById("liveRadarStatus");
if (!listEl || !stEl) return;
const rows = Object.values(LIVE_INPLAY_STATE).sort((a, b) => (b.sig?.actionable ? 1 : 0) - (a.sig?.actionable ? 1 : 0) || (b.min - a.min));
const nowClock = new Date().toTimeString().slice(0, 8);
if (!rows.length) {
listEl.style.display = "none";
stEl.innerHTML = _liveMonitorActive
? `✅ 实时监控运行中（上次巡检 ${nowClock}）· 当前 28 联赛暂无进行中的比赛，每 45 秒自动检测`
: `上次扫描 ${nowClock} · 当前 28 联赛暂无进行中的比赛（开赛后点击「开启自动监控」即可实时追踪互攻态势）`;
return;
}
const actCnt = rows.filter(x => x.sig?.actionable).length;
stEl.innerHTML = `🔴 正在实时监控 <b>${rows.length}</b> 场进行中比赛 · 其中 <b style="color:#e11d48;">${actCnt}</b> 场触发买入信号 · 上次刷新 ${nowClock}`;
listEl.style.display = "grid";
listEl.innerHTML = rows.map(st => {
const s = st.sig;
const clickJs = st.idx != null ? `onclick="openDetail(${st.idx}, true)"` : "";
return `<div class="live-card ${s.actionable ? 'sig-hot' : 'sig-wait'}" ${clickJs}>
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;">
<span><span class="lg-badge">${st.lg}</span> <b style="color:#e11d48;margin-left:4px;"><span class="live-dot"></span>${st.clock}</b></span>
<span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:${s.actionable?'#ffedd5':'#f3e6e5'};color:${s.actionable?'#c2410c':'#5c4345'};">${s.stateLabel}</span>
</div>
<div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:14.5px;color:#1f1213;">
<span>${cn(st.home)} <span class="num" style="color:#e11d48;padding:0 6px;">${st.hg} : ${st.ag}</span> ${cn(st.away)}</span>
<span class="num" style="font-size:11px;color:var(--muted);">射门 ${st.hShots}:${st.aShots} · 射正 ${st.hSot}:${st.aSot} · 角球 ${st.hCor}:${st.aCor}</span>
</div>
<div style="background:${s.actionable?'linear-gradient(90deg,#fff1f2,#fff7ed)':'#f8f1f0'};border:1px solid ${s.actionable?'#fda4af':'#e6cfcd'};border-radius:9px;padding:7px 9px;font-size:11.5px;">
<div style="font-weight:800;color:${s.actionable?'#be123c':'#5c4345'};">🎯 ${s.direction} ｜ ⏱️ ${s.window}</div>
<div style="color:#5c4345;margin-top:2px;">${s.reason}</div>
</div>
</div>`;
}).join("");
}
window.scanLiveMatchesNow = async function(manual = false) {
if (_liveMonitorBusy) return;
_liveMonitorBusy = true;
const scanBtn = document.getElementById("liveRadarScanBtn");
if (scanBtn && manual) { scanBtn.disabled = true; scanBtn.textContent = "⏳ 巡检28联赛中..."; }
try {
const todayYmd = NOW_BJ_ISO.replace(/-/g, "");
const yestYmd = YESTERDAY_BJ_ISO.replace(/-/g, "");
const entries = Object.entries(ESPN_LG_SLUGS);
const liveFound = [];
const byEid = {};
ALL_WEEK7.forEach(m => { if (m.live?.eid) byEid[String(m.live.eid)] = m; });
for (let i = 0; i < entries.length; i += 7) {
const batch = entries.slice(i, i + 7);
await Promise.allSettled(batch.map(async ([lg, slug]) => {
try {
const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/scoreboard?dates=${yestYmd}-${todayYmd}`);
if (!r.ok) return;
const sj = await r.json();
for (const ev of (sj.events || [])) {
const stType = ev.status?.type || {};
if (String(stType.state || "").toLowerCase() !== "in") continue;
const eid = String(ev.id || "");
const c = (ev.competitions || [])[0];
if (!eid || !c) continue;
const hm = (c.competitors || []).find(x => x.homeAway === "home");
const aw = (c.competitors || []).find(x => x.homeAway === "away");
if (!hm || !aw) continue;
liveFound.push({
lg, slug, eid,
home: hm.team?.shortDisplayName || hm.team?.displayName || "",
away: aw.team?.shortDisplayName || aw.team?.displayName || "",
hg: parseInt(hm.score, 10) || 0,
ag: parseInt(aw.score, 10) || 0,
clockRaw: String(ev.status?.displayClock || stType.shortDetail || "LIVE"),
stName: String(stType.name || "").toUpperCase()
});
}
} catch (e) {}
}));
}
const activeKeys = new Set();
await Promise.allSettled(liveFound.map(async (item) => {
let hShots = 0, aShots = 0, hSot = 0, aSot = 0, hCor = 0, aCor = 0, totRed = 0;
try {
const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${item.slug}/summary?event=${item.eid}`);
if (r.ok) {
const sj = await r.json();
const teamsBox = sj.boxscore?.teams || [];
teamsBox.forEach((tb, idxT) => {
const isHome = tb.homeAway ? (tb.homeAway === "home") : (idxT === 0);
(tb.statistics || []).forEach(st => {
const nm = String(st.name || "").toLowerCase();
const val = Number(st.displayValue || 0);
if (nm === "totalshots") { if (isHome) hShots = val; else aShots = val; }
else if (nm === "shotsontarget") { if (isHome) hSot = val; else aSot = val; }
else if (nm === "woncorners") { if (isHome) hCor = val; else aCor = val; }
else if (nm === "redcards") { totRed += val; }
});
});
}
} catch (e) {}
const m = byEid[item.eid] || ALL_WEEK7.find(x => x.lg === item.lg && cn(x.home) === cn(item.home) && cn(x.away) === cn(item.away)) || null;
const bkKey = m ? m.bkKey : `${item.lg}|${NOW_BJ_ISO}|${item.home}|${item.away}`;
const isHT = /HALFTIME|HT/.test(item.stName) || /HT/i.test(item.clockRaw);
const minNum = isHT ? 45 : (parseInt(item.clockRaw.replace(/[^0-9]/g, ""), 10) || 1);
const stObj = {
bkKey, idx: m ? m.idx : null, lg: item.lg, home: item.home, away: item.away,
clock: isHT ? "中场 HT" : `${minNum}'`, min: minNum, isHT,
hg: item.hg, ag: item.ag, hShots, aShots, hSot, aSot, hCor, aCor, totRed,
updatedAt: Date.now()
};
stObj.sig = analyzeLiveSignal(stObj, m);
LIVE_INPLAY_STATE[bkKey] = stObj;
activeKeys.add(bkKey);
if (stObj.sig.actionable && !_liveAlertedKeys.has(bkKey)) {
_liveAlertedKeys.add(bkKey);
if (_liveMonitorActive) playLiveBeep();
}
}));
Object.keys(LIVE_INPLAY_STATE).forEach(k => { if (!activeKeys.has(k)) delete LIVE_INPLAY_STATE[k]; });
renderLiveRadarPanel();
renderFixtures();
} finally {
_liveMonitorBusy = false;
if (scanBtn && manual) { scanBtn.disabled = false; scanBtn.textContent = "📡 立即扫描赛中"; }
}
};
window.toggleLiveMonitor = function() {
const btn = document.getElementById("liveRadarToggleBtn");
_liveMonitorActive = !_liveMonitorActive;
if (_liveMonitorActive) {
if (btn) { btn.classList.add("active"); btn.textContent = "🟢 监控运行中 (每45s) · 点击暂停"; }
scanLiveMatchesNow(true);
_liveMonitorTimer = setInterval(() => scanLiveMatchesNow(false), 45000);
} else {
if (_liveMonitorTimer) { clearInterval(_liveMonitorTimer); _liveMonitorTimer = null; }
if (btn) { btn.classList.remove("active"); btn.textContent = "🔴 开启自动监控 (45s)"; }
renderLiveRadarPanel();
}
};
initTodayPills(); renderTodayKpis(); renderFixtures();
initStarPills(); renderStars();
initVerify(); initHandbook();
checkWeeklyHandbookAutoSync();

(function() {
const LG_THEME = {
"英超": ["#3b0764", "#f3e8ff", "#d8b4fe"],
"英冠": ["#4c1d95", "#ede9fe", "#c4b5fd"],
"西甲": ["#9a3412", "#ffedd5", "#fdba74"],
"西乙": ["#b45309", "#fef3c7", "#fcd34d"],
"意甲": ["#1e3a8a", "#dbeafe", "#93c5fd"],
"意乙": ["#1d4ed8", "#eff6ff", "#bfdbfe"],
"德甲": ["#991b1b", "#fee2e2", "#fca5a5"],
"德乙": ["#b91c1c", "#fef2f2", "#fecaca"],
"法甲": ["#0f766e", "#ccfbf1", "#5eead4"],
"法乙": ["#115e59", "#f0fdfa", "#99f6e4"],
"荷甲": ["#c2410c", "#fff7ed", "#fb923c"],
"荷乙": ["#ea580c", "#ffedd5", "#fdba74"],
"葡超": ["#166534", "#dcfce7", "#86efac"],
"土超": ["#be123c", "#ffe4e6", "#fda4af"],
"比甲": ["#854d0e", "#fef9c3", "#fde047"],
"苏超": ["#1e40af", "#dbeafe", "#93c5fd"],
"希超": ["#0369a1", "#e0f2fe", "#7dd3fc"],
"挪超": ["#9f1239", "#fff1f2", "#fecdd3"],
"瑞典超": ["#a16207", "#fefce8", "#fde047"],
"丹麦超": ["#b91c1c", "#fee2e2", "#fca5a5"],
"芬兰超": ["#0284c7", "#e0f2fe", "#bae6fd"],
"奥甲": ["#be123c", "#ffe4e6", "#fecdd3"],
"中超": ["#b91c1c", "#fef2f2", "#fca5a5"],
"日职联": ["#0f766e", "#f0fdfa", "#5eead4"],
"澳超": ["#047857", "#d1fae5", "#6ee7b7"],
"印尼超": ["#065f46", "#ecfdf5", "#6ee7b7"],
"美职联": ["#312e81", "#e0e7ff", "#a5b4fc"],
"墨超": ["#15803d", "#dcfce7", "#86efac"],
"欧冠": ["#1e1b4b", "#e0e7ff", "#818cf8"],
"欧联杯": ["#c2410c", "#ffedd5", "#fb923c"]
};
function paintLeagueBadges() {
document.querySelectorAll(".lg-badge").forEach(function(el) {
var txt = (el.textContent || "").trim();
var key = Object.keys(LG_THEME).find(function(k) { return txt === k || txt.startsWith(k); });
if (key) {
var t = LG_THEME[key];
el.style.color = t[0];
el.style.background = t[1];
el.style.borderColor = t[2];
}
});
}
var timer = null;
function schedulePaint() {
if (timer) clearTimeout(timer);
timer = setTimeout(paintLeagueBadges, 40);
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", paintLeagueBadges);
} else {
paintLeagueBadges();
}
var observer = new MutationObserver(schedulePaint);
observer.observe(document.body, { childList: true, subtree: true });
})();