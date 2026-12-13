let starLg = "ALL";
function initStarPills() {
const lgs = ["ALL", ...APP_DATA.lgOrder];
document.getElementById("starLeaguePills").innerHTML = lgs.map(l => {
const act = l === starLg;
const st = l === "ALL" ? "" : `style="${lgPillStyle(l, act)}"`;
const dot = l === "ALL" ? "" : `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${act?'#fff':getLgColor(l).fg};margin-right:5px;vertical-align:middle;"></span>`;
return `<button class="pill ${act?'active':''}" ${st} onclick="setStarLg('${l}')">${dot}${l==='ALL'?'全部 '+APP_DATA.lgOrder.length+' 联赛(按联赛分组)':l}</button>`;
}).join("");
}
window.setStarLg = l => { starLg = l; initStarPills(); renderStars(); };
function compactTagHtml(rawTag) {
if (!rawTag) return `<span style="color:var(--subtle);font-size:11px;">普通</span>`;
const parts = rawTag.split("|").map(s => s.trim()).filter(Boolean);
return `<div class="tag-stack">` + parts.map(p => {
if (p.includes("⭐⭐")) return `<span class="mini-tag chip-gold" title="${p}">⭐⭐双口径王</span>`;
if (p.includes("⭐主场硬大球")) return `<span class="mini-tag chip-gold" title="${p}">⭐主硬大</span>`;
if (p.includes("⭐客场硬大球")) return `<span class="mini-tag chip-gold" title="${p}">⭐客硬大</span>`;
if (p.includes("防深盘")) return `<span class="mini-tag chip-blue" title="${p}">防深盘</span>`;
if (p.includes("黑洞")) return `<span class="mini-tag chip-red" title="${p}">🚫黑洞</span>`;
return `<span class="mini-tag chip-blue" title="${p}">${p.slice(0, 7)}</span>`;
}).join("") + `</div>`;
}
function shortS3(s3) {
if (!s3) return "-";
return s3.replace(/\(\d+\)/g, "");
}
function renderStars() {
const q = document.getElementById("starSearch").value.trim().toLowerCase();
const tf = document.getElementById("starTagFilter").value;
const sf = document.getElementById("starSort").value;
let arr = TEAMS_LIST.filter(t => {
if (starLg !== "ALL" && t.lg !== starLg) return false;
if (q && !(`${t.cn} ${t.team} ${t.lg} ${t.tag}`.toLowerCase().includes(q))) return false;
if (tf === "ALL" && !t.tag) return false;
if (tf === "SUPER" && !t.tag.includes("⭐⭐")) return false;
if (tf === "HOME" && !t.tag.includes("⭐主场硬大球")) return false;
if (tf === "AWAY" && !t.tag.includes("⭐客场硬大球")) return false;
if (tf === "DEEP" && !t.tag.includes("防深盘")) return false;
if (tf === "HOLE" && !t.tag.includes("黑洞")) return false;
return true;
});
const TM_HALF = APP_DATA.tmHalfStats || {};
const getHs = t => TM_HALF[`${t.lg}|${t.team}`] || null;
const cmp = {
total:(a,b)=>b.ov-a.ov,
htAll:(a,b)=>((getHs(b)?.[0])??-1)-((getHs(a)?.[0])??-1),
htH:(a,b)=>((getHs(b)?.[1])??-1)-((getHs(a)?.[1])??-1),
shAll:(a,b)=>((getHs(b)?.[3])??-1)-((getHs(a)?.[3])??-1),
shH:(a,b)=>((getHs(b)?.[4])??-1)-((getHs(a)?.[4])??-1),
hOv:(a,b)=>(b.hOv||0)-(a.hOv||0),
aOv:(a,b)=>(b.aOv||0)-(a.aOv||0)
};
arr.sort(cmp[sf] || cmp.total);
const fmtPct = (v, hi, col) => v == null ? `<span style="color:var(--subtle)">-</span>` : `<span class="num" style="font-weight:${v>=hi?'900':'700'};color:${v>=hi?col:'inherit'}">${v}%</span>`;
const renderRow = t => {
const isPureHole = t.tag.includes("黑洞") && !t.tag.includes("⭐");
const hs = getHs(t);
const htAll = hs ? fmtPct(hs[0], 76, "#ea580c") : `<span style="color:var(--subtle)">-</span>`;
const htHA  = hs ? `<span class="num" style="font-size:11.5px;">主<b style="color:${hs[1]>=78?'#ea580c':'inherit'}">${hs[1]}%</b> / 客<b style="color:${hs[2]>=78?'#ea580c':'inherit'}">${hs[2]}%</b></span>` : `<span style="color:var(--subtle)">-</span>`;
const shAll = hs ? fmtPct(hs[3], 82, "#7c3aed") : `<span style="color:var(--subtle)">-</span>`;
const shHA  = hs ? `<span class="num" style="font-size:11.5px;">主<b style="color:${hs[4]>=84?'#7c3aed':'inherit'}">${hs[4]}%</b> / 客<b style="color:${hs[5]>=84?'#7c3aed':'inherit'}">${hs[5]}%</b></span>` : `<span style="color:var(--subtle)">-</span>`;
return `<tr class="${isPureHole?'row-danger':''}">
<td><span class="lg-badge" style="${lgBadgeStyle(t.lg)}">${t.lg}</span></td>
<td style="white-space:normal;"><span class="tm-cell tm-clickable" style="gap:5px;" title="点击查看 ${t.cn} 近期盘口、大小球与半全场记录" onclick="openTeamProfileModal('${t.lg}','${t.team.replace(/'/g,"\\'")}')">${crestHtml(t.team,"sm")}<span style="line-height:1.25;">${t.cn}</span></span></td>
<td style="white-space:normal;">${compactTagHtml(t.tag)}</td>
<td class="num" style="font-weight:800">${t.ov}%</td>
<td>${htAll}</td>
<td>${htHA}</td>
<td>${shAll}</td>
<td>${shHA}</td>
<td class="num" title="主场近三季: ${t.h3||'-'}"><span style="font-weight:800;color:${t.hOv>=65?'var(--primary)':(t.hOv<=36?'var(--danger)':'inherit')}">${t.hOv}%</span></td>
<td class="num" title="客场近三季: ${t.a3||'-'}"><span style="font-weight:800;color:${t.aOv>=65?'var(--primary)':(t.aOv<=36?'var(--danger)':'inherit')}">${t.aOv}%</span></td>
</tr>`;
};
if (starLg === "ALL" && !q) {
const htmlGroups = [];
APP_DATA.lgOrder.forEach(lg => {
const sub = arr.filter(t => t.lg === lg);
if (!sub.length) return;
const ovTop = sub.filter(t => t.tag.includes("⭐")).sort(cmp[sf]);
const unTop = sub.filter(t => !t.tag.includes("⭐") && t.tag.includes("黑洞")).sort((a,b) => a.ov - b.ov);
const other = sub.filter(t => !t.tag.includes("⭐") && !t.tag.includes("黑洞")).sort(cmp[sf]);
const ordered = [...ovTop, ...other, ...unTop];
htmlGroups.push(`<tr style="background:var(--surface);border-top:2px solid var(--border);"><td colspan="12" style="padding:7px 10px;font-weight:800;font-size:12.5px;color:var(--fg);">🏆 ${lg} <span style="font-weight:600;font-size:11.5px;color:var(--muted);margin-left:6px;">⭐大球靠前 ${ovTop.length} 队 · 🚫小球靠前 ${unTop.length} 队（共 ${ordered.length} 队）</span></td></tr>`);
ordered.forEach(t => htmlGroups.push(renderRow(t)));
});
document.getElementById("starTbody").innerHTML = htmlGroups.join("") || `<tr><td colspan="12" style="text-align:center;color:var(--muted);padding:24px;">无匹配球队</td></tr>`;
} else {
document.getElementById("starTbody").innerHTML = arr.map(renderRow).join("") || `<tr><td colspan="12" style="text-align:center;color:var(--muted);padding:24px;">无匹配球队</td></tr>`;
}
}
function buildArchivedFixtureObj(bkKey, arc) {
const f = arc.fx;
const hS = f[18], aS = f[19], hH = f[22], aH = f[23];
const minEu = (f[16] && f[17]) ? Math.min(f[16], f[17]) : null;
const bj = toBjObj(f[1], f[2], f[0]);
const ftStr = FT_RESULTS[bkKey] || arc.ft || null;
const postponed = (ftStr === "POSTPONED");
let done = false, hg = null, ag = null, tot = null, over25 = null;
if (ftStr && !postponed && ftStr.includes("-")) {
const parts = ftStr.split("-").map(Number);
if (!isNaN(parts[0]) && !isNaN(parts[1])) {
done = true; hg = parts[0]; ag = parts[1]; tot = hg + ag; over25 = tot >= 3;
}
}
const htStr = HT_RESULTS[bkKey] || null;
let htH = null, htA = null, htTot = null, htBreakHit = null, shH = null, shA = null, shTot = null, shScore = null, shHit = null;
if (htStr && htStr.includes("-")) {
const hp = htStr.split("-").map(Number);
if (!isNaN(hp[0]) && !isNaN(hp[1])) {
htH = hp[0]; htA = hp[1]; htTot = htH + htA; htBreakHit = htTot >= 1;
if (done) { shH = Math.max(0, hg - htH); shA = Math.max(0, ag - htA); shTot = shH + shA; shScore = `${shH}-${shA}`; shHit = shTot >= 1; }
}
}
const bkObj = arc.bk || BK_MAP[bkKey] || null;
const b3Eu = bkObj?.eu?.find(x => Array.isArray(x) && x[0] === "Bet365");
const avgEu = bkObj?.eu?.find(x => Array.isArray(x) && x[0] === "全市场均值");
const m = {
idx: null, hasOdds: true, lg:f[0], date:f[1], time:f[2], bjDate: bj.bjDate, bjTime: bj.bjShort, bjClock: bj.bjTime,
isWk: !!f[3], hour:f[4], home:f[5], away:f[6], homeCn:cn(f[5]), awayCn:cn(f[6]), ref:f[7]||"",
bO:f[8], bU:f[9], aO:f[10], aU:f[11], mO:f[12], pO:f[13], estLine:f[14], ah:f[15], euH:f[16], euA:f[17],
euD: b3Eu?.[2] ?? avgEu?.[2] ?? null, minEu,
hRk: hS?hS[0]:null, hP: hS?hS[1]:null, hGF: hS?hS[2]:null, hGA: hS?hS[3]:null, hST: hS?hS[4]:null, hSTA: hS?hS[5]:null, hXG: hS?hS[6]:null, hXGA: hS?hS[7]:null, hOv26: hS?hS[8]:null, hL5: hS?hS[9]:"", hL5g: hS?hS[10]:null,
aRk: aS?aS[0]:null, aP: aS?aS[1]:null, aGF: aS?aS[2]:null, aGA: aS?aS[3]:null, aST: aS?aS[4]:null, aSTA: aS?aS[5]:null, aXG: aS?aS[6]:null, aXGA: aS?aS[7]:null, aOv26: aS?aS[8]:null, aL5: aS?aS[9]:"", aL5g: aS?aS[10]:null,
hTag: f[20]||"", aTag: f[21]||"",
hHistOv: hH?hH[0]:null, hHistMWin: hH?hH[1]:null, hHistMRoi: hH?hH[2]:null, hHistLine: hH?hH[3]:null, hHist3: hH?hH[4]:"",
aHistOv: aH?aH[0]:null, aHistMWin: aH?aH[1]:null, aHistMRoi: aH?aH[2]:null, aHistLine: aH?aH[3]:null, aHist3: aH?aH[4]:"",
bk: bkObj, live: arc.liveOpen || LIVE_MAP[bkKey] || null, bkKey, dp: null,
done, postponed, ft: ftStr, hg, ag, tot, over25, ht: htStr, htH, htA, htTot, htBreakHit, shH, shA, shTot, shScore, shHit, htFirstMin: (HT_FIRST_MIN[bkKey] ?? null), mRes: null
};
computeMainLineDp(m);
if (done && m.estLine != null) m.mRes = ouScore(tot, m.estLine);
m.ev = evaluateMatch(m);
ensurePickLocked(m);
return m;
}
let VERIFY_ROWS = [];      // 已完赛的全场大球锁定推荐
let VERIFY_HT_ROWS = [];   // 已完赛的上半场进球锁定推荐（含历史归档）
let VERIFY_SH_ROWS = [];   // 已完赛的下半年/下半场进球锁定推荐（含历史归档）
let LOCKED_WAIT_ROWS = []; // 已锁定但尚未完赛的推荐（锁单防漏池）
function rebuildVerifyRows() {
const byKey = new Map();
const byKeyHt = new Map();
const byKeySh = new Map();
const collectOne = (x, isArc = false) => {
if (!x || !x.bkKey || !x.ev) return;
const bjDate = x.bjDate || x.date;
if (!bjDate || bjDate < "2026-12-05") return;
if (x.ev.isRec && !byKey.has(x.bkKey)) {
const closeO = x.live?.b365?.ouC?.[0] ?? x.liveO ?? x.bO ?? 1.85;
byKey.set(x.bkKey, {
bkKey: x.bkKey, lg: x.lg, date: bjDate, time: x.bjClock || x.time || "00:00",
home: x.home, away: x.away, done: !!x.done,
score: x.done ? x.ft : (x.postponed ? "⏸️延期" : "待开赛"), tot: x.tot, over25: !!x.over25,
bO: x.bO, bcO: +Number(closeO).toFixed(2),
estLine: x.estLine ?? 2.5, mRes: x.done ? (x.mRes ?? ouScore(x.tot, x.estLine ?? 2.5)) : null,
ev: x.ev, fxIdx: isArc ? null : x.idx
});
}
if (x.done && x.htBreakHit != null && x.ev.htBreak?.isHtBreak && !byKeyHt.has(x.bkKey)) {
byKeyHt.set(x.bkKey, x);
}
if (x.done && x.shHit != null && x.ev.shBreak?.isShBreak && !byKeySh.has(x.bkKey)) {
byKeySh.set(x.bkKey, x);
}
};
(ALL_WEEK7.length ? ALL_WEEK7 : FIXTURES).forEach(x => {
ensurePickLocked(x);
collectOne(x, false);
});
const arcMap = APP_DATA.lockedArchive || {};
Object.keys(arcMap).forEach(bkKey => {
if (byKey.has(bkKey) && byKeyHt.has(bkKey) && byKeySh.has(bkKey)) return;
const m = buildArchivedFixtureObj(bkKey, arcMap[bkKey]);
collectOne(m, true);
});
const allLocked = [...byKey.values()];
VERIFY_ROWS = allLocked.filter(x => x.done).sort((a, b) => (`${b.date} ${b.time}`).localeCompare(`${a.date} ${a.time}`));
LOCKED_WAIT_ROWS = allLocked.filter(x => !x.done).sort((a, b) => (`${a.date} ${a.time}`).localeCompare(`${b.date} ${b.time}`));
VERIFY_HT_ROWS = [...byKeyHt.values()].sort((a, b) => ((b.bjDate || b.date) + (b.bjClock || b.time)).localeCompare((a.bjDate || a.date) + (a.bjClock || a.time)));
VERIFY_SH_ROWS = [...byKeySh.values()].sort((a, b) => ((b.bjDate || b.date) + (b.bjClock || b.time)).localeCompare((a.bjDate || a.date) + (a.bjClock || a.time)));
}
function miniRecRow(m) {
const ev = m.ev;
let oddsLine = `<span style="color:var(--accent)">第${m.round||''}轮赛程预评（待开盘）</span>`;
if (m.hasOdds) {
const co = getCardOdds(m);
const ouOpen = `${fmtDec(co.ouO[0])} | ${fmtOu(co.ouO[1])} | ${fmtDec(co.ouO[2])}`;
const ouLive = co.ouC
? `${fmtMove(co.ouC[0], co.ouO[0])} | ${fmtMove(co.ouC[1], co.ouO[1], "ou")} | ${fmtMove(co.ouC[2], co.ouO[2])}`
: `<span style="color:var(--subtle)">暂无即时</span>`;
const ahLive = co.ahC
? `亚即(${co.ahSrc}): ${fmtMove(co.ahC[0], co.ahO[0])} | ${fmtMove(co.ahC[1], co.ahO[1], "ah")} | ${fmtMove(co.ahC[2], co.ahO[2])}`
: `亚初: ${fmtDec(co.ahO[0])} | ${fmtAh(co.ahO[1])} | ${fmtDec(co.ahO[2])}`;
const euLive = co.euC
? `欧即(${co.euSrc}): ${fmtMove(co.euC[0], co.euO[0])}/${fmtMove(co.euC[1], co.euO[1])}/${fmtMove(co.euC[2], co.euO[2])}`
: `欧初: ${fmtDec(co.euO[0])}/${fmtDec(co.euO[1])}/${fmtDec(co.euO[2])}`;
oddsLine = `
<div class="num" style="font-size:11px;margin-top:4px;line-height:1.55;color:var(--muted);">
<div><b style="color:var(--fg);">大小(${co.ouSrc})</b> 初 <span>${ouOpen}</span> → 即 ${ouLive}</div>
<div>${ahLive} · ${euLive}</div>
</div>`;
}
return `<div class="mini-rec-item" onclick="openDetail(${m.idx})">
<div style="min-width:0;flex:1;">
<div style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--muted);margin-bottom:3px;flex-wrap:wrap;">
<span class="lg-badge" style="${lgBadgeStyle(m.lg)}">${m.lg}</span><span class="num">京 ${m.bjTime}</span>
</div>
<div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:13.5px;flex-wrap:wrap;">
${crestHtml(m.home,"sm")}<span>${m.homeCn}</span><span style="color:var(--subtle);font-weight:400;">vs</span>${crestHtml(m.away,"sm")}<span>${m.awayCn}</span>
</div>
${oddsLine}
</div>
<span class="star-chip ${ev.tier==='REC80'?'chip-red':(ev.tier==='REC70'?'chip-gold':'chip-blue')} num">🔒${ev.score}分 ${ev.tier==='REC80'?'🔥核心':'🎯推荐'}</span>
</div>`;
}
let curVerEngine = "OV";   // "OV" | "HT" | "SH" | "WAIT"
let curVerOutcome = "ALL"; // "ALL" | "WIN" | "LOSE" | "PUSH"
let curVerDate = "ALL";
function getVerEngineRows(eng) {
if (eng === "HT") return VERIFY_HT_ROWS;
if (eng === "SH") return VERIFY_SH_ROWS;
if (eng === "WAIT") return LOCKED_WAIT_ROWS;
return VERIFY_ROWS.filter(x => x.ev.isRec);
}
function getVerRowOutcome(x, eng) {
if (eng === "WAIT" || !x.done) return "WAIT";
if (eng === "HT") return x.htBreakHit ? "WIN" : "LOSE";
if (eng === "SH") return x.shHit ? "WIN" : "LOSE";
return pickOutcome(x);
}
function renderDec05Recap() {
const el = document.getElementById("dec05RecapPanel");
if (!el) return;
const overPicks = getVerEngineRows("OV");
const overWin = overPicks.filter(x => pickOutcome(x) === "WIN").length;
const overPush = overPicks.filter(x => pickOutcome(x) === "PUSH").length;
const overEff = overPicks.length - overPush;
const overRate = overEff ? (100 * overWin / overEff).toFixed(1) : "0.0";
const overRoi = overEff ? (100 * overPicks.reduce((a, x) => { const oc = pickOutcome(x); return a + (oc === "PUSH" ? 0 : (oc === "WIN" ? (x.bcO || 1.85) - 1 : -1)); }, 0) / overEff) : 0;
const htPicks = getVerEngineRows("HT");
const htWin = htPicks.filter(x => x.htBreakHit).length;
const htRate = htPicks.length ? (100 * htWin / htPicks.length).toFixed(1) : "0.0";
const shPicks = getVerEngineRows("SH");
const shWin = shPicks.filter(x => x.shHit).length;
const shRate = shPicks.length ? (100 * shWin / shPicks.length).toFixed(1) : "0.0";
const waitRows = LOCKED_WAIT_ROWS;
const minD = overPicks.length ? overPicks[overPicks.length - 1].date : "2026-12-05";
const maxD = overPicks.length ? overPicks[0].date : NOW_BJ_ISO;
const ring = (eng, col) => curVerEngine === eng ? `box-shadow:0 0 0 2.5px ${col};transform:translateY(-1px);` : "";
el.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
<div>
<div style="font-weight:900;font-size:16.5px;color:#e11d48;">📊 足球大哥历史实战复盘台（${minD} ~ ${maxD} · 永久锁单防漏）</div>
<div style="font-size:12px;color:var(--muted);margin-top:2px;">专注已完赛推荐复盘与错单审计（不与首页重复）；点击下方任意战报卡即可切换对应引擎明细</div>
</div>
<div style="display:flex;gap:8px;align-items:center;">
<button class="icon-btn" style="font-size:12px;border-color:#10b981;color:#047857;" onclick="setVerOutcome('LOSE')">❌ 一键查错单(绿单复盘)</button>
<button class="btn-primary" style="background:#e11d48;padding:7px 14px;font-size:12px;" onclick="switchTab('today')">返回今日推荐 →</button>
</div>
</div>
<div class="kpi-grid" style="margin-bottom:0;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
<div style="padding:12px 14px;border-radius:10px;background:#fff1f2;border:1.5px solid #f43f5e;cursor:pointer;transition:.15s;${ring('OV','#e11d48')}" onclick="setVerEngine('OV')">
<div style="font-size:12px;font-weight:800;color:#be123c;">🔥 全场大球战绩（≥76分 · ${overPicks.length} 场${overPush?` · 走${overPush}`:""}）</div>
<div class="num" style="font-size:23px;font-weight:900;color:#e11d48;margin-top:3px;">${overWin}红 ${overEff-overWin}绿 · ${overRate}%</div>
<div class="num" style="font-size:11.5px;color:var(--muted);margin-top:2px;">实盘估算 ROI：<b>${overRoi>=0?'+':''}${overRoi.toFixed(1)}%</b>（走盘已剔除）</div>
</div>
<div style="padding:12px 14px;border-radius:10px;background:#fff7ed;border:1.5px solid #fb923c;cursor:pointer;transition:.15s;${ring('HT','#ea580c')}" onclick="setVerEngine('HT')">
<div style="font-size:12px;font-weight:800;color:#c2410c;">⚡ 上半场进球战绩（V4概率模型 P(上)≥80% · ${htPicks.length} 场）</div>
<div class="num" style="font-size:23px;font-weight:900;color:#ea580c;margin-top:3px;">${htWin}红 ${htPicks.length-htWin}绿 · ${htRate}%</div>
<div class="num" style="font-size:11.5px;color:var(--muted);margin-top:2px;">点击查看全部 ${htPicks.length} 场上半场破蛋与首球复盘</div>
</div>
<div style="padding:12px 14px;border-radius:10px;background:#f5f3ff;border:1.5px solid #8b5cf6;cursor:pointer;transition:.15s;${ring('SH','#7c3aed')}" onclick="setVerEngine('SH')">
<div style="font-size:12px;font-weight:800;color:#6d28d9;">🚀 下半场进球战绩（V4概率模型 P(下)≥85% · ${shPicks.length} 场）</div>
<div class="num" style="font-size:23px;font-weight:900;color:#7c3aed;margin-top:3px;">${shWin}红 ${shPicks.length-shWin}绿 · ${shRate}%</div>
<div class="num" style="font-size:11.5px;color:var(--muted);margin-top:2px;">点击查看全部 ${shPicks.length} 场下半场进球复盘</div>
</div>
<div style="padding:12px 14px;border-radius:10px;background:var(--surface);border:1.5px solid var(--border);cursor:pointer;transition:.15s;${ring('WAIT','#0284c7')}" onclick="setVerEngine('WAIT')">
<div style="font-size:12px;font-weight:800;color:var(--fg);">🔒 已锁定待赛防漏池</div>
<div class="num" style="font-size:23px;font-weight:900;color:var(--accent);margin-top:3px;">待结算 ${waitRows.length} 场</div>
<div class="num" style="font-size:11.5px;color:var(--muted);margin-top:2px;">总归档 <b>${overPicks.length + waitRows.length}</b> 场大球锁单（完赛自动结算）</div>
</div>
</div>
`;
}
function renderVerifyQuickRecs() {}
function renderVerDailyBox() {
const box = document.getElementById("verDailyBox");
if (!box) return;
const ovAll = getVerEngineRows("OV");
const htAll = getVerEngineRows("HT");
const shAll = getVerEngineRows("SH");
const dates = Array.from(new Set([
...ovAll.map(x => x.date),
...htAll.map(x => x.bjDate || x.date),
...shAll.map(x => x.bjDate || x.date)
])).filter(Boolean).sort((a, b) => b.localeCompare(a));
const resetBtn = document.getElementById("verDateResetBtn");
if (resetBtn) resetBtn.style.display = curVerDate === "ALL" ? "none" : "inline-block";
if (!dates.length) {
box.innerHTML = `<div style="color:var(--muted);font-size:12px;">暂无按日战绩记录</div>`;
return;
}
box.innerHTML = dates.map(dt => {
const ov = ovAll.filter(x => x.date === dt);
const ovW = ov.filter(x => pickOutcome(x) === "WIN").length;
const ovP = ov.filter(x => pickOutcome(x) === "PUSH").length;
const ovE = ov.length - ovP;
const ovPct = ovE ? Math.round(100 * ovW / ovE) : null;
const ht = htAll.filter(x => (x.bjDate || x.date) === dt);
const htW = ht.filter(x => x.htBreakHit).length;
const htPct = ht.length ? Math.round(100 * htW / ht.length) : null;
const sh = shAll.filter(x => (x.bjDate || x.date) === dt);
const shW = sh.filter(x => x.shHit).length;
const shPct = sh.length ? Math.round(100 * shW / sh.length) : null;
const active = curVerDate === dt;
const ovBadge = ov.length
? `<span class="star-chip num" style="font-size:11px;padding:2px 7px;background:${ovPct>=60?'#fff1f2':(ovPct<50?'#ecfdf5':'var(--bg)')};color:${ovPct>=60?'#be123c':(ovPct<50?'#047857':'var(--fg)')};border:1px solid var(--border);">🔥大球 ${ovW}红${ovE-ovW}绿${ovP?` ${ovP}走`:''} (${ovPct!=null?ovPct+'%':'-'})</span>`
: `<span style="font-size:11px;color:var(--subtle);">🔥大球 -</span>`;
const htBadge = ht.length
? `<span class="star-chip num" style="font-size:11px;padding:2px 7px;background:#fff7ed;color:#c2410c;border:1px solid #fed7aa;">⚡上半 ${htW}/${ht.length} (${htPct}%)</span>`
: "";
const shBadge = sh.length
? `<span class="star-chip num" style="font-size:11px;padding:2px 7px;background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe;">🚀下半 ${shW}/${sh.length} (${shPct}%)</span>`
: "";
return `<div onclick="setVerDate('${dt}')" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding:8px 11px;border-radius:10px;cursor:pointer;border:1.5px solid ${active?'#e11d48':'var(--border)'};background:${active?'#fff1f2':'var(--bg-subtle)'};transition:.15s;">
<span class="num" style="font-weight:800;font-size:12.5px;color:${active?'#e11d48':'var(--fg)'};">${dt}</span>
<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">${ovBadge}${htBadge}${shBadge}</div>
</div>`;
}).join("");
}
function renderVerAttribution() {
const el = document.getElementById("verAttrPanel");
if (!el) return;
if (curVerEngine === "WAIT") {
el.innerHTML = `<div style="font-size:12.5px;color:var(--muted);">⏳ 当前处于<b>已锁待赛防漏池</b>视图，完赛后将自动归入上方红绿单并生成标签组合归因统计。</div>`;
return;
}
const rows = getVerEngineRows(curVerEngine);
if (!rows.length) {
el.innerHTML = "";
return;
}
const buckets = new Map();
const addBucket = (key, hit) => {
if (!buckets.has(key)) buckets.set(key, { key, n: 0, w: 0 });
const b = buckets.get(key);
b.n += 1;
if (hit) b.w += 1;
};
rows.forEach(x => {
const oc = getVerRowOutcome(x, curVerEngine);
if (oc === "PUSH") return;
const hit = oc === "WIN";
if (curVerEngine === "HT") {
const codes = (x.ev.htBreak?.codes || []).length ? x.ev.htBreak.codes : ["通用半场模板"];
codes.forEach(c => addBucket(`⚡ ${c}`, hit));
if (codes.length >= 2) addBucket("⚡ 多标签共振(≥2项)", hit);
} else if (curVerEngine === "SH") {
const codes = (x.ev.shBreak?.codes || []).length ? x.ev.shBreak.codes : ["通用下半场模板"];
codes.forEach(c => addBucket(`🚀 ${c}`, hit));
if (codes.length >= 2) addBucket("🚀 多标签共振(≥2项)", hit);
} else {
addBucket(x.ev.tier === "REC80" ? "🔥 80分+ 核心强推" : "🎯 76–79分 优质精选", hit);
(x.ev.reasons || []).filter(r => r.pts >= 6).slice(0, 2).forEach(r => {
const clean = r.text.replace(/[（(].*?[）)]/g, "").slice(0, 14);
addBucket(`因子: ${clean}`, hit);
});
}
});
const list = [...buckets.values()].filter(b => b.n >= 2).sort((a, b) => (b.w / b.n) - (a.w / a.n) || (b.n - a.n));
if (!list.length) {
el.innerHTML = "";
return;
}
const best = list[0];
const worst = list[list.length - 1];
el.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
<div>
<span style="font-weight:800;font-size:14.5px;color:#881324;">🔬 实盘信号因子归因看板（样本 ≥2 场）</span>
<span style="font-size:11.5px;color:var(--muted);margin-left:8px;">最高胜率：<b>${best.key}</b> (${(100*best.w/best.n).toFixed(0)}%) · 需警惕：<b>${worst.key}</b> (${(100*worst.w/worst.n).toFixed(0)}%)</span>
</div>
</div>
<div style="display:flex;flex-wrap:wrap;gap:7px;">
${list.slice(0, 10).map(b => {
const pct = Math.round(100 * b.w / b.n);
const isHot = pct >= 75;
const isCold = pct < 55;
const st = isHot
? "background:#ffe4e6;border:1px solid #f48c99;color:#9f1224;"
: (isCold ? "background:#eef9f4;border:1px solid #86efac;color:#065f46;" : "background:#fdf4f3;border:1px solid var(--border);color:var(--fg);");
return `<span class="num" style="font-size:11.5px;padding:4px 10px;border-radius:10px;font-weight:700;${st}">
${b.key} · <b>${b.w}红${b.n-b.w}绿</b> (${pct}%)
</span>`;
}).join("")}
</div>
`;
}
function refreshVerifyAll() {
rebuildVerifyRows();
renderDec05Recap();
renderVerDailyBox();
renderVerAttribution();
renderVerifyTable();
}
function initVerify() {
document.getElementById("verLg").innerHTML = `<option value="ALL">全部 ${APP_DATA.lgOrder.length} 联赛</option>` + APP_DATA.lgOrder.map(l => `<option value="${l}">${l}</option>`).join("");
document.getElementById("verSubTier").addEventListener("change", renderVerifyTable);
document.getElementById("verLg").addEventListener("change", renderVerifyTable);
refreshVerifyAll();
}
window.setVerEngine = eng => {
curVerEngine = eng;
if (eng === "WAIT") curVerOutcome = "ALL";
renderDec05Recap();
renderVerAttribution();
renderVerifyTable();
};
window.setVerOutcome = oc => {
curVerOutcome = (curVerOutcome === oc && oc !== "ALL") ? "ALL" : oc;
if (curVerEngine === "WAIT" && curVerOutcome !== "ALL") curVerEngine = "OV";
renderDec05Recap();
renderVerifyTable();
};
window.setVerDate = dt => {
curVerDate = (curVerDate === dt) ? "ALL" : dt;
renderVerDailyBox();
renderVerifyTable();
};
window.pickVerLg = lg => {
const sel = document.getElementById("verLg");
sel.value = (lg === "ALL" || sel.value === lg) ? "ALL" : lg;
renderVerifyTable();
};
const BADGE_RED_WIN = `style="background:#fff1f2;color:#be123c;border:1px solid #f43f5e;font-weight:800;"`;
const BADGE_GRN_LOSE = `style="background:#ecfdf5;color:#047857;border:1px solid #10b981;font-weight:700;"`;
const BADGE_WAIT_LOCK = `style="background:var(--accent-soft);color:var(--accent);border:1px solid rgba(37,99,235,0.35);font-weight:800;"`;
function renderVerifyTable() {
const lf = document.getElementById("verLg").value;
const subTierEl = document.getElementById("verSubTier");
const subTier = subTierEl ? subTierEl.value : "ALL";
if (subTierEl) subTierEl.style.display = (curVerEngine === "OV") ? "inline-block" : "none";
const ovCnt = getVerEngineRows("OV").length;
const htCnt = getVerEngineRows("HT").length;
const shCnt = getVerEngineRows("SH").length;
const wtCnt = getVerEngineRows("WAIT").length;
const engDefs = [
{ id: "OV", label: `🔥 全场大球 (${ovCnt})`, col: "#e11d48" },
{ id: "HT", label: `⚡ 上半场进球 (${htCnt})`, col: "#ea580c" },
{ id: "SH", label: `🚀 下半场进球 (${shCnt})`, col: "#7c3aed" },
{ id: "WAIT", label: `⏳ 已锁待赛 (${wtCnt})`, col: "#0284c7" },
];
document.getElementById("verEnginePills").innerHTML = engDefs.map(e => {
const act = curVerEngine === e.id;
return `<button class="pill num" onclick="setVerEngine('${e.id}')" style="font-size:12px;padding:5px 12px;font-weight:800;${act?`background:${e.col};color:#fff;border-color:${e.col};`:'background:var(--surface);color:var(--fg);'}">${e.label}</button>`;
}).join("");
let basePool = getVerEngineRows(curVerEngine);
if (curVerEngine === "OV" && subTier !== "ALL") {
basePool = basePool.filter(x => x.ev.tier === subTier);
}
if (curVerDate !== "ALL") {
basePool = basePool.filter(x => (x.bjDate || x.date) === curVerDate);
}
const ocWinCnt = basePool.filter(x => getVerRowOutcome(x, curVerEngine) === "WIN").length;
const ocLoseCnt = basePool.filter(x => getVerRowOutcome(x, curVerEngine) === "LOSE").length;
const ocPushCnt = basePool.filter(x => getVerRowOutcome(x, curVerEngine) === "PUSH").length;
const ocPillsEl = document.getElementById("verOutcomePills");
if (curVerEngine === "WAIT") {
ocPillsEl.innerHTML = `<span style="font-size:12px;color:var(--muted);font-weight:700;">⏳ 当前展示所有已锁定、尚未完赛的推荐场次</span>`;
} else {
const ocDefs = [
{ id: "ALL", label: `全部 (${basePool.length})`, col: "var(--fg)" },
{ id: "WIN", label: `🏆 仅看红单 (${ocWinCnt})`, col: "#e11d48" },
{ id: "LOSE", label: `❌ 仅看绿单·错单复盘 (${ocLoseCnt})`, col: "#059669" },
...(ocPushCnt ? [{ id: "PUSH", label: `🤝 走盘 (${ocPushCnt})`, col: "#d97706" }] : []),
];
ocPillsEl.innerHTML = ocDefs.map(o => {
const act = curVerOutcome === o.id;
return `<button class="pill num" onclick="setVerOutcome('${o.id}')" style="font-size:11.5px;padding:4px 10px;font-weight:700;${act?`background:${o.col};color:#fff;border-color:${o.col};`:'background:var(--surface);color:var(--fg);'}">${o.label}</button>`;
}).join("");
}
const engNameMap = { OV: "全场大球", HT: "上半场进球", SH: "下半场进球", WAIT: "已锁待赛" };
const lgTitleEl = document.getElementById("verLgBoardTitle");
if (lgTitleEl) lgTitleEl.textContent = `🏆 联赛红黑榜（${engNameMap[curVerEngine]}${curVerDate!=='ALL'?' · '+curVerDate:''}）`;
const lgResetBtn = document.getElementById("verLgResetBtn");
if (lgResetBtn) lgResetBtn.style.display = lf === "ALL" ? "none" : "inline-block";
const lgStats = APP_DATA.lgOrder.map(lg => {
const sub = basePool.filter(x => x.lg === lg);
if (!sub.length) return null;
if (curVerEngine === "WAIT") return { lg, n: sub.length, w: sub.length, l: 0, rate: 100, wait: true };
const w = sub.filter(x => getVerRowOutcome(x, curVerEngine) === "WIN").length;
const l = sub.filter(x => getVerRowOutcome(x, curVerEngine) === "LOSE").length;
const eff = w + l;
const rate = eff ? (100 * w / eff) : 0;
return { lg, n: sub.length, w, l, rate, wait: false };
}).filter(Boolean).sort((a, b) => (b.rate - a.rate) || (b.n - a.n));
const lgSumEl = document.getElementById("verLgSummary");
if (lgStats.length) {
lgSumEl.innerHTML = lgStats.map(s => {
const active = lf === s.lg;
if (s.wait) {
return `<button onclick="pickVerLg('${s.lg}')" class="pill num" style="font-size:11.5px;padding:4px 10px;${active?'background:var(--accent);color:#fff;border-color:var(--accent);':'background:var(--surface);color:var(--fg);'}"><b>${s.lg}</b> 已锁 ${s.n}场</button>`;
}
const rateCol = s.rate >= 70 ? "#e11d48" : (s.rate < 50 ? "#059669" : "var(--accent)");
const bgStyle = active ? "background:#e11d48;color:#fff;border-color:#e11d48;" : (s.rate < 50 ? "background:#ecfdf5;border-color:#a7f3d0;color:var(--fg);" : "background:var(--surface);color:var(--fg);");
return `<button onclick="pickVerLg('${s.lg}')" class="pill num" style="font-size:11.5px;padding:4px 10px;${bgStyle}">
<b>${s.lg}</b> ${s.w}红${s.l}绿 (<b style="color:${active?'#fff':rateCol}">${s.rate.toFixed(0)}%</b>)
</button>`;
}).join("");
} else {
const refLgs = APP_DATA.lgOrder.slice(0, 12).map(l => {
const bm = APP_DATA.bench[l] || { ov25: 54.0, mWin: 52.0 };
const act = lf === l;
return `<button onclick="pickVerLg('${l}')" class="pill num" style="font-size:11.5px;padding:4px 10px;${act?'background:#e11d48;color:#fff;border-color:#e11d48;':'background:var(--surface);color:var(--fg);'}"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${act?'#fff':getLgColor(l).fg};margin-right:5px;vertical-align:middle;"></span><b>${l}</b> 大${bm.ov25}% · 盘${bm.mWin}%</button>`;
}).join("");
lgSumEl.innerHTML = `<div style="width:100%;font-size:11.5px;color:var(--muted);margin-bottom:4px;">当前引擎暂无已完赛场次，以下为各联赛历史大球基准（点击可筛选）：</div>${refLgs}`;
}
let arr = basePool.filter(x => lf === "ALL" || x.lg === lf);
if (curVerEngine !== "WAIT" && curVerOutcome !== "ALL") {
arr = arr.filter(x => getVerRowOutcome(x, curVerEngine) === curVerOutcome);
}
const statsEl = document.getElementById("verLiveStats");
const scopeLbl = (lf === "ALL" ? "全部联赛" : lf) + (curVerDate === "ALL" ? "" : ` · ${curVerDate}`);
if (!arr.length) {
statsEl.innerHTML = `<span class="star-chip" style="background:var(--bg);color:var(--muted);border:1px solid var(--border);">当前筛选共 0 场</span>`;
} else if (curVerEngine === "WAIT") {
statsEl.innerHTML = `<span class="star-chip" ${BADGE_WAIT_LOCK} style="font-size:12px;padding:4px 10px;">🔒 ${scopeLbl} · 待结算 <b>${arr.length}</b> 场</span>`;
} else {
const wCnt = arr.filter(x => getVerRowOutcome(x, curVerEngine) === "WIN").length;
const lCnt = arr.filter(x => getVerRowOutcome(x, curVerEngine) === "LOSE").length;
const pCnt = arr.filter(x => getVerRowOutcome(x, curVerEngine) === "PUSH").length;
const eff = wCnt + lCnt;
const rate = eff ? (100 * wCnt / eff).toFixed(1) : "0.0";
statsEl.innerHTML = `
<span class="star-chip" style="background:var(--bg);color:var(--fg);border:1px solid var(--border);font-size:12px;padding:4px 10px;">${scopeLbl} · <b>${arr.length}</b> 场</span>
<span class="star-chip" ${parseFloat(rate)>=60?BADGE_RED_WIN:BADGE_GRN_LOSE} style="font-size:12px;padding:4px 10px;">${engNameMap[curVerEngine]}：<b>${wCnt}红</b> ${lCnt}绿${pCnt?` ${pCnt}走`:""} · 胜率 <b>${rate}%</b></span>
`;
}
const tbody = document.getElementById("verTbody");
if (!arr.length) {
const scopeTeams = (typeof TEAMS_LIST !== "undefined" ? TEAMS_LIST : [])
.filter(t => lf === "ALL" || t.lg === lf)
.sort((a, b) => (b.ov || 0) - (a.ov || 0))
.slice(0, 8);
if (scopeTeams.length) {
tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:12px;background:#fff4f3;color:#881324;font-weight:700;">当前筛选条件下暂无已完赛比赛记录 · 以下展示${lf==='ALL'?'全库高大球':lf+'重点'}球队历史大球档案（点击可跳转球队库）：</td></tr>` + scopeTeams.map(t => {
const bm = APP_DATA.bench[t.lg] || {};
return `<tr onclick="switchTab('handbook');setLibSubView('TEAMS');" style="cursor:pointer;">
<td class="num">-</td>
<td><span class="lg-badge" style="${lgBadgeStyle(t.lg)}">${t.lg}</span></td>
<td style="white-space:normal;"><span class="tm-cell">${crestHtml(t.team,"sm")}${t.cn} <span style="color:var(--subtle);font-size:11px;">(${t.tag || '常规球队'})</span></span></td>
<td class="num"><span class="star-chip chip-gold">历史基准</span></td>
<td style="font-size:11px;color:var(--muted);">主2.5大 ${t.hOv ?? '-'}% · 客2.5大 ${t.aOv ?? '-'}%</td>
<td class="num">${bm.mainLine ?? 2.5}球</td>
<td class="num" style="font-weight:800;color:#c81e32;">大 ${t.ov}%</td>
<td class="num" style="font-size:11.5px;color:var(--muted);">主盘赢 ${t.mWin ?? '-'}%</td>
<td><span class="star-chip chip-blue">查看球队库 →</span></td>
</tr>`;
}).join("");
return;
}
tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--muted);">当前筛选条件下暂无符合的比赛记录</td></tr>`;
return;
}
tbody.innerHTML = arr.map(x => {
const oc = getVerRowOutcome(x, curVerEngine);
let badgeHtml = "", reasonsTxt = "", resHtml = "", rowBg = "", scoreCol = "var(--fg)";
if (curVerEngine === "HT") {
badgeHtml = `<span class="star-chip" style="background:#fff7ed;color:#c2410c;border:1px solid #fb923c;font-weight:800;">⚡上半场进球</span>`;
reasonsTxt = x.ev.htBreak?.tip || "上半场破蛋模板命中";
const hit = oc === "WIN";
rowBg = hit ? "background:rgba(225,29,72,0.045);" : "background:rgba(5,150,105,0.055);";
scoreCol = hit ? "#e11d48" : "#059669";
resHtml = hit ? `<span class="star-chip" ${BADGE_RED_WIN}>🏆上半场红</span>` : `<span class="star-chip" ${BADGE_GRN_LOSE}>❌半场0-0绿</span>`;
} else if (curVerEngine === "SH") {
badgeHtml = `<span class="star-chip" style="background:#f5f3ff;color:#6d28d9;border:1px solid #a78bfa;font-weight:800;">🚀下半场进球</span>`;
reasonsTxt = x.ev.shBreak?.tip || "下半场压制模板命中";
const hit = oc === "WIN";
rowBg = hit ? "background:rgba(225,29,72,0.045);" : "background:rgba(5,150,105,0.055);";
scoreCol = hit ? "#e11d48" : "#059669";
resHtml = hit ? `<span class="star-chip" ${BADGE_RED_WIN}>🏆下半场红</span>` : `<span class="star-chip" ${BADGE_GRN_LOSE}>❌下半场0球绿</span>`;
} else {
badgeHtml = x.ev.tier === "REC80"
? `<span class="star-chip" ${BADGE_RED_WIN}>🔒${x.ev.score}分 🔥核心大</span>`
: `<span class="star-chip chip-gold">🔒${x.ev.score}分 🎯精选大</span>`;
reasonsTxt = (x.ev.reasons || []).slice(0, 2).map(r => r.text).join(" · ");
if (oc === "WAIT") {
resHtml = `<span class="star-chip" ${BADGE_WAIT_LOCK}>🔒已锁定待赛</span>`;
} else if (oc === "PUSH") {
rowBg = "background:rgba(245,158,11,0.06);";
scoreCol = "var(--amber)";
resHtml = `<span class="star-chip chip-gold">🤝走盘</span>`;
} else {
const hit = oc === "WIN";
rowBg = hit ? "background:rgba(225,29,72,0.045);" : "background:rgba(5,150,105,0.055);";
scoreCol = hit ? "#e11d48" : "#059669";
resHtml = hit ? `<span class="star-chip" ${BADGE_RED_WIN}>🏆大球红</span>` : `<span class="star-chip" ${BADGE_GRN_LOSE}>❌未中(绿)</span>`;
}
}
const ftScore = x.score || x.ft || "-";
const htScore = x.ht || (x.fxIdx != null ? FIXTURES[x.fxIdx]?.ht : null);
const shScore = x.shScore || (x.fxIdx != null ? FIXTURES[x.fxIdx]?.shScore : null);
const firstMin = x.htFirstMin ?? (x.fxIdx != null ? FIXTURES[x.fxIdx]?.htFirstMin : null);
const htInfoParts = [];
if (htScore) htInfoParts.push(`半 ${htScore}`);
if (shScore && curVerEngine === "SH") htInfoParts.push(`下 ${shScore}`);
if (firstMin != null) htInfoParts.push(`首球 ${firstMin}'`);
const htCell = htInfoParts.length ? htInfoParts.join(" · ") : "-";
const o25Txt = x.bcO ?? x.o25 ?? "-";
const lineTxt = x.estLine ?? "-";
const detailIdx = x.fxIdx != null ? x.fxIdx : (x.idx != null ? x.idx : null);
const clickAttr = detailIdx != null ? `onclick="openDetail(${detailIdx})" style="cursor:pointer;${rowBg}"` : `style="${rowBg}"`;
return `
<tr ${clickAttr}>
<td class="num">${x.bjDate || x.date} ${x.bjClock || x.time || ""}</td>
<td><span class="lg-badge" style="${lgBadgeStyle(x.lg)}">${x.lg}</span></td>
<td style="white-space:normal;"><span class="tm-cell">${crestHtml(x.home,"sm")}${cn(x.home)} <span style="color:var(--subtle);font-weight:400">vs</span> ${crestHtml(x.away,"sm")}${cn(x.away)}</span></td>
<td class="num">${badgeHtml}</td>
<td style="font-size:11px;white-space:normal;color:var(--muted);max-width:250px;">${reasonsTxt}</td>
<td class="num">${o25Txt} / ${lineTxt}</td>
<td class="num" style="font-weight:900;color:${scoreCol}">${ftScore}</td>
<td class="num" style="font-size:11.5px;color:var(--muted);">${htCell}</td>
<td>${resHtml}</td>
</tr>
`;
}).join("");
}
let curHbLg = null, curHbMode = "ALL";