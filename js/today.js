function matchCardHtml(m, mode = "") {
const ev = m.ev;
const isHtMode = (mode === "HT");
const isShMode = (mode === "SH");
const hBadge = ev.hIsStar ? `<span class="star-chip chip-gold">⭐主场硬大球</span>` : (ev.hIsHole ? `<span class="star-chip chip-red">🚫主场黑洞</span>` : (m.hTag.includes("防深盘") ? `<span class="star-chip chip-gold">防深盘</span>` : ""));
const aBadge = ev.aIsStar ? `<span class="star-chip chip-gold">⭐客场硬大球</span>` : (ev.aIsHole ? `<span class="star-chip chip-red">🚫客场黑洞</span>` : "");
const activeReasons = ev.reasons;
const topReasons = activeReasons.slice(0, 4).map(r => `<span class="r-pill r-${r.type}">${r.pts>0?'+':''}${r.pts} ${r.text}</span>`).join("");
let resCls = "";
let bigFtBanner = "";
if (m.done) {
const scoreBig = m.ft.replace("-", " : ");
const htBadgeTxt = m.ht ? `（半场 ${m.ht.replace("-", " : ")}）` : "";
if (isHtMode) {
if (m.htBreakHit != null) {
const hit = !!m.htBreakHit;
resCls = hit ? "res-WIN" : "res-LOSE";
bigFtBanner = hit
? `<div class="ft-big-banner win num"><span>🏆 半场 ${m.ht.replace("-", " : ")} · 完赛 ${scoreBig}</span><span>⚡ 半场进球红单（命中）</span></div>`
: `<div class="ft-big-banner lose num"><span>半场 ${m.ht.replace("-", " : ")} · 完赛 ${scoreBig}</span><span>半场 0:0 未进球（输）</span></div>`;
} else {
bigFtBanner = `<div class="ft-big-banner neutral num"><span>完赛比分 ${scoreBig}</span><span>半场比分待同步</span></div>`;
}
} else if (isShMode) {
if (m.shHit != null) {
const hit = !!m.shHit;
resCls = hit ? "res-WIN" : "res-LOSE";
bigFtBanner = hit
? `<div class="ft-big-banner win num"><span>🏆 下半场 ${m.shScore.replace("-", " : ")} · 完赛 ${scoreBig}</span><span>🚀 下半场进球红单（命中）</span></div>`
: `<div class="ft-big-banner lose num"><span>下半场 0 : 0 · 完赛 ${scoreBig}</span><span>下半场未进球（输）</span></div>`;
} else {
bigFtBanner = `<div class="ft-big-banner neutral num"><span>完赛比分 ${scoreBig}</span><span>半场比分待同步</span></div>`;
}
} else if (ev.isRec) {
const oc = pickOutcome(m);
if (oc === "PUSH") {
resCls = "res-PUSH";
bigFtBanner = `<div class="ft-big-banner neutral num" style="background:#fef3c7;border-color:#f59e0b;color:#b45309;"><span>🤝 完赛 ${scoreBig}${htBadgeTxt}</span><span>大 ${fmtOu(m.estLine ?? 2.5)} 走盘（退本）</span></div>`;
} else {
const hit = (oc === "WIN");
resCls = hit ? "res-WIN" : "res-LOSE";
bigFtBanner = hit
? `<div class="ft-big-banner win num"><span>🏆 完赛 ${scoreBig}${htBadgeTxt}</span><span>🔥 大 ${fmtOu(m.estLine ?? 2.5)} 红单（命中）</span></div>`
: `<div class="ft-big-banner lose num"><span>完赛 ${scoreBig}${htBadgeTxt}</span><span>大 ${fmtOu(m.estLine ?? 2.5)} 未命中（输）</span></div>`;
}
} else {
bigFtBanner = `<div class="ft-big-banner neutral num"><span>完赛比分 ${scoreBig}${htBadgeTxt}</span><span>${m.over25?'全场大 2.5':'全场小 2.5'}（未推荐）</span></div>`;
}
} else if (m.postponed) {
bigFtBanner = `<div class="ft-big-banner neutral num" style="background:var(--amber-soft);border-color:var(--amber);color:var(--amber);"><span>⏸️ 官方比赛延期 / 推迟</span><span>未完赛 · 不计红黑胜负</span></div>`;
}
const mktAlerts = (!m.done && !m.postponed) ? getMarketMoveAlerts(m) : [];
const liveTag = (!m.done && !m.postponed) && (
mktAlerts.length
? `<span class="mkt-alert-row">${mktAlerts.map(a => `<span class="mkt-badge ${a.cls}">${a.txt}</span>`).join("")}</span>`
: (m.dp != null && Math.abs(m.dp) >= 0.005
? `<span class="star-chip chip-blue">即时盘 Δ${(m.dp*100)>=0?'+':''}${(m.dp*100).toFixed(1)}%</span>`
: (m.live ? `<span class="star-chip chip-blue">已接入即时盘</span>` : (!m.hasOdds ? `<span class="star-chip chip-blue">第${m.round}轮·赛程预评</span>` : "")))
) || "";
let oddsRow = "";
if (m.hasOdds) {
const co = getCardOdds(m);
const euCurHtml = co.euC
? `<span>${fmtMove(co.euC[0], co.euO[0])}</span><span>${fmtMove(co.euC[1], co.euO[1])}</span><span>${fmtMove(co.euC[2], co.euO[2])}</span>`
: `<span style="grid-column:1/-1;color:var(--subtle)">暂无即时</span>`;
const ahCurHtml = co.ahC
? `<span>${fmtMove(co.ahC[0], co.ahO[0])}</span><span class="om-mid">${fmtMove(co.ahC[1], co.ahO[1], "ah")}</span><span>${fmtMove(co.ahC[2], co.ahO[2])}</span>`
: `<span style="grid-column:1/-1;color:var(--subtle)">暂无即时</span>`;
const ouCurHtml = co.ouC
? `<span>${fmtMove(co.ouC[0], co.ouO[0])}</span><span class="om-mid">${fmtMove(co.ouC[1], co.ouO[1], "ou")}</span><span>${fmtMove(co.ouC[2], co.ouO[2])}</span>`
: `<span style="grid-column:1/-1;color:var(--subtle)">暂无即时</span>`;
oddsRow = `
<div class="odds-matrix num">
<div class="om-head">
<span>盘口类型</span>
<span style="text-align:center;border-left:1px solid var(--border);">初盘（左 / 中 / 右）</span>
<span style="text-align:center;border-left:1px solid var(--border);">即时盘（<b class="mv-up">红↑涨</b> <b class="mv-down">绿↓跌</b>）</span>
</div>
<div class="om-row">
<div class="om-mk"><span>欧盘 1X2</span><small>主/平/客 · ${co.euSrc}</small></div>
<div class="om-tri"><span>${fmtDec(co.euO[0])}</span><span>${fmtDec(co.euO[1])}</span><span>${fmtDec(co.euO[2])}</span></div>
<div class="om-tri">${euCurHtml}</div>
</div>
<div class="om-row">
<div class="om-mk"><span>亚盘让球</span><small>主/盘/客 · ${co.ahSrc}</small></div>
<div class="om-tri"><span>${fmtDec(co.ahO[0])}</span><span class="om-mid">${fmtAh(co.ahO[1])}</span><span>${fmtDec(co.ahO[2])}</span></div>
<div class="om-tri">${ahCurHtml}</div>
</div>
<div class="om-row">
<div class="om-mk"><span>大小球盘</span><small>大/盘/小 · ${co.ouSrc}</small></div>
<div class="om-tri"><span>${fmtDec(co.ouO[0])}</span><span class="om-mid">${fmtOu(co.ouO[1])}</span><span>${fmtDec(co.ouO[2])}</span></div>
<div class="om-tri">${ouCurHtml}</div>
</div>
<div class="om-foot">
<span>${co.ouC && co.ouC[1] != null ? `真实即时主盘(${co.ouSrc}): <b style="color:var(--amber)">${fmtOu(co.ouC[1])}</b>` : `初盘参考主盘: <b style="color:var(--amber)">${m.estLine} 球</b>`}</span>
<span>两队xG / 射正: <b>${ev.sumXG!=null?ev.sumXG.toFixed(1):'-'} / ${ev.sumST!=null?ev.sumST.toFixed(1):'-'}</b></span>
</div>
</div>`;
} else {
oddsRow = `
<div class="odds-bar num">
<div class="odds-item"><span>赔率状态</span><span style="color:var(--accent)">待开盘</span></div>
<div class="odds-item"><span>两队xG之和</span><span style="color:var(--primary)">${ev.sumXG!=null?ev.sumXG.toFixed(2):'-'}</span></div>
<div class="odds-item"><span>两队射正之和</span><span>${ev.sumST!=null?ev.sumST.toFixed(1):'-'}</span></div>
<div class="odds-item"><span>主/客大球率</span><span>${m.hOv26!=null?m.hOv26+'%':'-'} / ${m.aOv26!=null?m.aOv26+'%':'-'}</span></div>
</div>`;
}
const cardTierCls = (isHtMode || isShMode) ? 'REC' : ev.tier;
const topRightColor = resCls === 'res-WIN' ? '#e11d48'
: (resCls === 'res-LOSE' ? '#059669'
: (isHtMode ? '#ea580c'
: (isShMode ? '#7c3aed'
: (!ev.isRec ? 'var(--muted)' : 'var(--accent)'))));
const topRightText = isHtMode ? '⚡ 推上半场进球·盘口详情 →'
: (isShMode ? '🚀 推下半场进球·盘口详情 →'
: (!ev.isRec ? '🚫 已屏蔽·看原因 →' : (m.hasOdds ? '🔥 推大球·盘口详情 →' : '查看攻防预评 →')));
const scoreBoxHtml = (isHtMode || isShMode) ? "" : `
<div class="score-box">
<div class="score-num num c-${ev.tier}">${ev.score}</div>
<div class="score-tier c-${ev.tier}">${resCls==='res-WIN'?'🏆红单':(resCls==='res-LOSE'?'未命中':(m.postponed?'⏸️延期':ev.tierLabel.split("·")[0]))}</div>
</div>`;
return `
<div class="match-card tier-${cardTierCls} ${resCls}" onclick="openDetail(${m.idx})">
<div class="mc-top">
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
<span class="lg-badge" style="${lgBadgeStyle(m.lg)}">${m.lg}</span>
<span class="num">京 ${m.bjTime}</span>
${ev.htBreak?.isHtBreak ? `<span class="${ev.htBreak.tier==='HOT'?'ht-brk-hot':'ht-brk-warm'}" title="上半场概率模型依据：${ev.htBreak.tip}">${ev.htBreak.label}${ev.htBreak.prob!=null?` ${ev.htBreak.prob}%`:""}</span>` : ""}
${ev.shBreak?.isShBreak ? `<span class="sh-brk-hot" title="下半场概率模型依据：${ev.shBreak.tip}">${ev.shBreak.label}${ev.shBreak.prob!=null?` ${ev.shBreak.prob}%`:""}</span>` : ""}
${m.ref ? `<span>👨‍⚖️ ${m.ref}</span>` : ""}
${liveTag}
</div>
<span style="font-size:11px;color:${topRightColor};font-weight:800;">${topRightText}</span>
</div>
<div class="mc-main">
<div class="teams-box">
<div class="team-row">
${crestHtml(m.home)}
<span class="venue-tag venue-h">主</span>
<span class="team-name">${m.homeCn}</span>
${m.hRk?`<span class="rank-tag" title="${m.lg}当前积分榜第${m.hRk}名">第${m.hRk}名</span>`:""}
${hBadge}
</div>
<div class="team-row">
${crestHtml(m.away)}
<span class="venue-tag venue-a">客</span>
<span class="team-name">${m.awayCn}</span>
${m.aRk?`<span class="rank-tag" title="${m.lg}当前积分榜第${m.aRk}名">第${m.aRk}名</span>`:""}
${aBadge}
</div>
</div>
${scoreBoxHtml}
</div>
${bigFtBanner}
${oddsRow}
<div class="reason-row">${topReasons}</div>
${(isShMode && ev.shBreak?.isShBreak) ? `<div style="margin-top:8px;padding:6px 10px;border-radius:8px;background:#f5f3ff;border:1px solid #c4b5fd;font-size:11.5px;color:#5b21b6;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
<span><b>🚀 下半场滚球追球点：</b>60'已≥2球再进1球率76.7%（68'–75'赔率≥1.80上车）｜若主场强队半场0:1落后必反扑（本季91.7%）</span>
<span style="font-size:11px;color:#6d28d9;font-weight:700;">命中：${ev.shBreak.tip}</span>
</div>` : ""}
${(!isShMode && ev.htBreak?.isHtBreak) ? (() => {
const fm = m.htFirstMin;
const buyMin = ev.htBreak.tier === 'HOT' ? 15 : 20;
const hitLiveBuy = (m.done && fm != null && fm > buyMin);
const boxSty = hitLiveBuy
? 'margin-top:8px;padding:6px 10px;border-radius:8px;background:#fff1f2;border:1.5px solid #e11d48;font-size:11.5px;color:#be123c;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;'
: 'margin-top:8px;padding:6px 10px;border-radius:8px;background:#fff7ed;border:1px solid #fdba74;font-size:11.5px;color:#9a3412;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;';
const fmTag = (m.done && fm != null)
? (hitLiveBuy
? `<span style="background:#e11d48;color:#fff;font-weight:800;padding:1px 8px;border-radius:999px;font-size:11px;">🔴 符合滚球买点 · 第${fm}'破门红单</span>`
: `<span style="background:#f59e0b;color:#fff;font-weight:800;padding:1px 8px;border-radius:999px;font-size:11px;">⚡ 第${fm}'早球破门（赛前红单）</span>`)
: `<span style="font-size:11px;color:#c2410c;font-weight:700;">命中：${ev.htBreak.tip}</span>`;
const _lp = (window.LEAGUE_LIVE_PROFILES || {})[m.lg];
const _htBuyTxt = _lp
  ? `<b>${_lp.htRecWin} 仍0:0</b>（${_lp.htRecLine} · 0.75满水${_lp.htFull075?.minMean ?? '-'}'破蛋${_lp.htFull075?.hitPct ?? '-'}%）`
  : (ev.htBreak.tier==='HOT' ? '<b>15\'–20\' 仍0:0</b>（赔率≥1.57黄金上车）｜<b>25\' 仍0:0</b>（≥1.79高盈亏比）' : '<b>20\'–25\' 仍0:0</b>（赔率≥1.75上车）｜<b>30\' 仍0:0</b>（≥2.10博补时）');
return `<div style="${boxSty}">
<span><b>⏱️ 滚球半场进球买入点：</b>${_htBuyTxt}</span>
${fmTag}
</div>`;
})() : ""}
${(() => {
const liveSt = (typeof LIVE_INPLAY_STATE !== 'undefined') ? LIVE_INPLAY_STATE[m.bkKey] : null;
if (liveSt && liveSt.sig) {
const s = liveSt.sig;
const bgL = s.actionable ? "linear-gradient(90deg,#ffe4e6,#ffedd5)" : "#f6e7e6";
const bdL = s.actionable ? "#e11d48" : "#d6b6b3";
return `<div style="background:${bgL};border:1.5px solid ${bdL};border-radius:11px;padding:8px 11px;font-size:12px;color:#9f1224;display:flex;flex-direction:column;gap:4px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<b><span class="live-dot"></span>赛中实时 ${liveSt.clock} · ${liveSt.hg} : ${liveSt.ag}</b>
<span style="font-size:10.5px;background:#fff;padding:1px 7px;border-radius:999px;font-weight:800;color:#c2410c;">${s.stateLabel}</span>
</div>
<div style="font-size:11px;color:#4a3234;">射门 ${liveSt.hShots}:${liveSt.aShots} · 射正 ${liveSt.hSot}:${liveSt.aSot} · 角球 ${liveSt.hCor}:${liveSt.aCor}${liveSt.totRed?` · 🟥红牌${liveSt.totRed}`:''}</div>
<div style="font-size:11.5px;font-weight:800;color:#be123c;">🎯 ${s.direction} ｜ ⏱️ ${s.window}</div>
</div>`;
}
const be = getBestSingleEntry(m);
if (!be) return "";
const isH = (mode === "HT") || (!mode && be.half === "HT");
const bg = isH ? "linear-gradient(90deg,#fff7ed,#ffedd5)" : "linear-gradient(90deg,#f5f3ff,#ede9fe)";
const bd = isH ? "#fb923c" : "#8b5cf6";
const fg = isH ? "#c2410c" : "#6d28d9";
return `<div style="background:${bg};border:1.5px solid ${bd};border-radius:11px;padding:9px 12px;font-size:12px;color:${fg};display:flex;flex-direction:column;gap:5px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<b style="font-size:13px;">🎯 唯一精准买入点：${be.window}</b>
<span style="font-size:10.5px;background:${be.isResonance?'#be123c':'rgba(255,255,255,.82)'};color:${be.isResonance?'#fff':'inherit'};padding:2px 8px;border-radius:999px;font-weight:800;">${be.isResonance?'💎 S级双标签共振':'A级单标签观察'}</span>
</div>
<div style="display:flex;flex-wrap:wrap;gap:5px;font-size:10.5px;color:#4a3234;">
<span style="background:rgba(255,255,255,.85);padding:1px 7px;border-radius:6px;font-weight:800;color:${fg};">📊 ${be.probTxt || be.distTxt}</span>
<span style="background:rgba(255,255,255,.7);padding:1px 6px;border-radius:6px;">⏱️ ${be.distTxt}</span>
<span style="background:rgba(255,255,255,.7);padding:1px 6px;border-radius:6px;">⚔️ ${be.effTxt}</span>
<span style="background:rgba(255,255,255,.7);padding:1px 6px;border-radius:6px;">📉 ${be.oddsTxt}</span>
</div>
<div style="font-size:11.5px;color:#2b191a;font-weight:600;">👉 ${be.action}</div>
</div>`;
})()}
<div style="display:flex;justify-content:flex-end;align-items:center;gap:8px;margin-top:4px;padding-top:8px;border-top:1px dashed var(--border);">
<span style="font-size:11px;color:var(--subtle);margin-right:auto;">点击卡片看盘口拆解</span>
<button class="icon-btn" style="padding:4px 11px;font-size:11.5px;border-color:var(--primary-border);color:var(--primary);background:var(--primary-soft);font-weight:700;" onclick="event.stopPropagation();openDetail(${m.idx}, true)">⚽ 足球大哥 · 赛中滚球评估</button>
</div>
</div>`;
}
let curLg = "ALL", curTier = "PICK", curSort = "time", curSearch = "";
function dayFriendly(d) {
const wkNames = ["周日","周一","周二","周三","周四","周五","周六"];
const dt = new Date(d + "T00:00:00+08:00");
const wkDt = new Date(d + "T12:00:00Z");
const wk = isNaN(wkDt.getTime()) ? "" : ` (${wkNames[wkDt.getUTCDay()]})`;
const nowMs = new Date(NOW_BJ_ISO + "T00:00:00+08:00").getTime();
const diffDays = Math.round((dt.getTime() - nowMs) / 86400000);
const mmdd = d.slice(5);
if (diffDays === 0) return `今日 ${mmdd}${wk}`;
if (diffDays === -1) return `昨日 ${mmdd}${wk}`;
if (diffDays === 1) return `明日 ${mmdd}${wk}`;
return `${mmdd}${wk}`;
}
function getTodayBase() {
if (curDay === "ALL") return TODAY_POOL;
return TODAY_POOL.filter(x => x.bjDate === curDay);
}
function renderTodayKpis() {
rebuildVerifyRows();
const allOver = VERIFY_ROWS.filter(x => x.ev.isRec);
const allOverW = allOver.filter(x => pickOutcome(x) === "WIN").length;
const allOverP = allOver.filter(x => pickOutcome(x) === "PUSH").length;
const allOverEff = allOver.length - allOverP;
const allOverPct = allOverEff ? (100 * allOverW / allOverEff).toFixed(1) : "0.0";
const dayBreakParts = [...new Set(allOver.map(x => x.date))].sort().map(d => {
const sub = allOver.filter(x => x.date === d);
const w = sub.filter(x => pickOutcome(x) === "WIN").length;
const p = sub.filter(x => pickOutcome(x) === "PUSH").length;
const eff = sub.length - p;
return `${d.slice(5)} ${w}/${eff}红${p ? `(${p}走)` : ""}`;
});
const allHt = getVerEngineRows("HT");
const allHtW = allHt.filter(x => x.htBreakHit).length;
const allHtPct = allHt.length ? (100 * allHtW / allHt.length).toFixed(1) : "0.0";
const allSh = getVerEngineRows("SH");
const allShW = allSh.filter(x => x.shHit).length;
const allShPct = allSh.length ? (100 * allShW / allSh.length).toFixed(1) : "0.0";
const backTarget = (ACTIVE_TODAY_DAY && ACTIVE_TODAY_DAY !== "DONE") ? ACTIVE_TODAY_DAY : (TODAY_DATES[TODAY_DATES.length - 1] || "ALL");
const stripEl = document.getElementById("yesterdayRecapStrip");
if (stripEl) {
stripEl.innerHTML = `
<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:11px 16px;border-radius:14px;background:linear-gradient(90deg, color-mix(in srgb,#fff1f2 85%,var(--card)), var(--card));border:2px solid #f43f5e;box-shadow:var(--shadow);">
<div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px;">
<span style="font-weight:900;font-size:14.5px;color:#be123c;">📊 已完赛战报：</span>
<span class="num" style="font-size:14.5px;font-weight:800;">🔥全场大球 <b>${allOverW}红 ${allOverEff-allOverW}绿</b> · <b style="font-size:18px;color:#e11d48;">${allOverPct}%</b></span>
<span class="num" style="font-size:14.5px;font-weight:800;">⚡上半场进球 <b>${allHtW}红 ${allHt.length-allHtW}绿</b> · <b style="font-size:18px;color:#ea580c;">${allHtPct}%</b></span>
<span class="num" style="font-size:14.5px;font-weight:800;">🚀下半场进球 <b>${allShW}红 ${allSh.length-allShW}绿</b> · <b style="font-size:18px;color:#7c3aed;">${allShPct}%</b></span>
</div>
<button class="btn-primary" style="background:#e11d48;padding:6px 13px;font-size:12.5px;" onclick="switchTab('verify')">查看历史验证红绿单 →</button>
</div>`;
}
const pool = getTodayBase();
const recList = pool.filter(x => x.ev.isRec);
const rec80 = recList.filter(x => x.ev.tier === "REC80").length;
const rec70 = recList.filter(x => x.ev.tier === "REC70").length;
const recDone = recList.filter(x => x.done);
const recHit = recDone.filter(x => pickOutcome(x) === "WIN").length;
const recPush = recDone.filter(x => pickOutcome(x) === "PUSH").length;
const recEff = recDone.length - recPush;
const recRate = recEff ? (100 * recHit / recEff).toFixed(1) : null;
const htList = pool.filter(x => x.ev.htBreak?.isHtBreak);
const htDone = htList.filter(x => x.done && x.htBreakHit != null);
const htHit = htDone.filter(x => x.htBreakHit).length;
const htRate = htDone.length ? (100 * htHit / htDone.length).toFixed(1) : null;
const shList = pool.filter(x => x.ev.shBreak?.isShBreak);
const shDone = shList.filter(x => x.done && x.shHit != null);
const shHitCnt = shDone.filter(x => x.shHit).length;
const shRate = shDone.length ? (100 * shHitCnt / shDone.length).toFixed(1) : null;
const noList = pool.filter(x => !x.ev.isRec && !x.ev.htBreak?.isHtBreak && !x.ev.shBreak?.isShBreak);
const banCnt = noList.filter(x => x.ev.tier === "BAN").length;
const pendingRec = TODAY_POOL.filter(x => !x.done && x.ev.isRec).length;
const pendingHt = TODAY_POOL.filter(x => !x.done && x.ev.htBreak?.isHtBreak).length;
const pendingSh = TODAY_POOL.filter(x => !x.done && x.ev.shBreak?.isShBreak).length;
document.getElementById("subMeta").textContent = `更新 ${APP_DATA.liveUpdated || APP_DATA.gen || ""}`;
const recMainHtml = recRate != null
? `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:5px;flex-wrap:wrap;">
<span class="num" style="font-size:25px;font-weight:900;color:#e11d48;line-height:1.1;">胜率 ${recRate}%</span>
<span class="num" style="font-size:13.5px;font-weight:900;padding:2px 8px;border-radius:8px;background:#fff1f2;color:#e11d48;border:1px solid #fda4af;">完赛 ${recHit}红 ${recEff-recHit}绿${recPush?` ${recPush}走`:""} / 共${recList.length}场</span>
</div>`
: `<div class="kpi-val num c-REC">${recList.length} <span style="font-size:13px;font-weight:600;color:var(--muted)">场待开赛</span></div>`;
const htMainHtml = htRate != null
? `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:5px;flex-wrap:wrap;">
<span class="num" style="font-size:25px;font-weight:900;color:#ea580c;line-height:1.1;">胜率 ${htRate}%</span>
<span class="num" style="font-size:13.5px;font-weight:900;padding:2px 8px;border-radius:8px;background:#fff7ed;color:#c2410c;border:1px solid #fdba74;">完赛 ${htHit}红 ${htDone.length-htHit}绿 / 共${htList.length}场</span>
</div>`
: `<div class="kpi-val num" style="color:#ea580c;">${htList.length} <span style="font-size:13px;font-weight:600;color:var(--muted)">场待开赛</span></div>`;
const shMainHtml = shRate != null
? `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:5px;flex-wrap:wrap;">
<span class="num" style="font-size:25px;font-weight:900;color:#7c3aed;line-height:1.1;">胜率 ${shRate}%</span>
<span class="num" style="font-size:13.5px;font-weight:900;padding:2px 8px;border-radius:8px;background:#f5f3ff;color:#6d28d9;border:1px solid #c4b5fd;">完赛 ${shHitCnt}红 ${shDone.length-shHitCnt}绿 / 共${shList.length}场</span>
</div>`
: `<div class="kpi-val num" style="color:#7c3aed;">${shList.length} <span style="font-size:13px;font-weight:600;color:var(--muted)">场待开赛</span></div>`;
const tabEl = document.getElementById("threePageTabs");
if (tabEl) {
const mkTab = (key, icon, title, sub, activeBg, activeBorder, activeCol) => {
const act = (curTier === key || (key === "REC" && (curTier === "REC80" || curTier === "REC70")));
return `<button onclick="setThreePage('${key}')" style="cursor:pointer;text-align:left;padding:12px 16px;border-radius:14px;border:2px solid ${act?activeBorder:'var(--border)'};background:${act?activeBg:'var(--card)'};color:${act?activeCol:'var(--fg)'};box-shadow:${act?'0 6px 18px rgba(0,0,0,.08)':'var(--shadow)'};transition:all .15s;">
<div style="font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:space-between;gap:6px;">
<span>${icon} ${title}</span>
${act ? `<span style="font-size:11px;padding:2px 8px;border-radius:999px;background:${activeBorder};color:#fff;">当前页</span>` : `<span style="font-size:11px;color:var(--muted);font-weight:600;">点击切换 →</span>`}
</div>
<div class="num" style="font-size:12.5px;margin-top:4px;font-weight:700;opacity:0.9;">${sub}</div>
</button>`;
};
tabEl.innerHTML =
mkTab("REC", "🔥", "第 1 页 · 全场大球推荐", `本页 ${recList.length} 场${recRate!=null?` · 已赛胜率 ${recRate}%`:""}`, "linear-gradient(135deg,#fff1f2,#ffe4e6)", "#e11d48", "#be123c") +
mkTab("HTBRK", "⚡", "第 2 页 · 上半场进球推荐", `本页 ${htList.length} 场${htRate!=null?` · 已赛胜率 ${htRate}%`:""}`, "linear-gradient(135deg,#fff7ed,#ffedd5)", "#ea580c", "#c2410c") +
mkTab("SHBRK", "🚀", "第 3 页 · 下半场进球推荐", `本页 ${shList.length} 场${shRate!=null?` · 已赛胜率 ${shRate}%`:""}`, "linear-gradient(135deg,#f5f3ff,#ede9fe)", "#7c3aed", "#6d28d9");
}
document.getElementById("todayKpis").style.gridTemplateColumns = "repeat(auto-fit, minmax(220px, 1fr))";
document.getElementById("todayKpis").innerHTML = `
<div class="kpi-card kpi-rec ${(curTier==='REC'||curTier==='REC80'||curTier==='REC70')?'active-filter':''}" onclick="quickTier('REC')">
<div class="kpi-label"><span style="color:var(--primary);font-weight:800;font-size:13px;">🔥 V3 全场大球精选（≥76分）</span><span class="chip-green star-chip">${recDone.length?`已赛${recDone.length}场`:'回测92.6%'}</span></div>
${recMainHtml}
<div class="kpi-sub">≥80分核心 ${rec80} 场 · 76–79分 ${rec70} 场 · 点击单看</div>
</div>
<div class="kpi-card ${curTier==='HTBRK'?'active-filter':''}" style="border-color:#fdba74;background:linear-gradient(180deg,#fff7ed 0%,var(--card) 68%);" onclick="quickTier('HTBRK')">
<div class="kpi-label"><span style="color:#ea580c;font-weight:800;font-size:13px;">⚡ V3 上半场进球精选</span><span class="ht-brk-warm">专推上半场≥1球</span></div>
${htMainHtml}
<div class="kpi-sub">V4概率模型 P(上)≥80%（样本外83.4%）· 点击单看</div>
</div>
<div class="kpi-card ${curTier==='SHBRK'?'active-filter':''}" style="border-color:#c4b5fd;background:linear-gradient(180deg,#f5f3ff 0%,var(--card) 68%);" onclick="quickTier('SHBRK')">
<div class="kpi-label"><span style="color:#7c3aed;font-weight:800;font-size:13px;">🚀 V3 下半场进球精选</span><span class="star-chip" style="background:#ede9fe;color:#6d28d9;border:1px solid #c4b5fd;">P(下)≥85% 精选</span></div>
${shMainHtml}
<div class="kpi-sub">V4概率模型 P(下)≥85%（样本外88.7%）· 点击单看</div>
</div>
<div class="kpi-card kpi-danger ${curTier==='NO'?'active-filter':''}" onclick="quickTier('NO')">
<div class="kpi-label"><span style="color:var(--danger);font-weight:800;font-size:13px;">🚫 其余不推荐 / 避雷屏蔽</span><span class="chip-red star-chip">默认隐藏</span></div>
<div class="kpi-val num c-BAN">${noList.length} <span style="font-size:13px;font-weight:600;color:var(--danger)">场</span></div>
<div class="kpi-sub" style="color:var(--danger);">含高危陷阱/黑洞 ${banCnt} 场，均不推荐</div>
</div>
`;
}
window.setThreePage = t => {
curTier = t;
const sel = document.getElementById("tierFilter");
if (sel) sel.value = t;
renderTodayKpis(); renderFixtures();
};
window.quickTier = t => {
curTier = (curTier === t) ? "PICK" : t;
document.getElementById("tierFilter").value = curTier;
renderTodayKpis(); renderFixtures();
};
function initTodayPills() {
const dayItems = ["ALL", ...TODAY_DATES];
document.getElementById("todayDayPills").innerHTML = dayItems.map(d => {
const sub = d === "ALL" ? TODAY_POOL : TODAY_POOL.filter(x => x.bjDate === d);
const recC = sub.filter(x => x.ev.isRec).length;
const htC = sub.filter(x => x.ev.htBreak?.isHtBreak).length;
const shC = sub.filter(x => x.ev.shBreak?.isShBreak).length;
const lbl = d === "ALL"
? `📅 近7日全部·昨今明+周末 (${recC}大+${htC}上+${shC}下)`
: (sub.length ? `${dayFriendly(d)} (${recC}大+${htC}上+${shC}下)` : `${dayFriendly(d)} (休赛)`);
return `<button class="pill ${d===curDay?'active':''}" onclick="setTodayDay('${d}')">${lbl}</button>`;
}).join("");
const pool = getTodayBase();
const counts = {}; pool.forEach(x => counts[x.lg] = (counts[x.lg]||0) + 1);
const allLgs = ["ALL", ...APP_DATA.lgOrder.filter(l => counts[l] || l === "中超")];
document.getElementById("todayLeaguePills").innerHTML = allLgs.map(l => {
const act = l === curLg;
const st = l === "ALL" ? "" : `style="${lgPillStyle(l, act)}"`;
const dot = l === "ALL" ? "" : `<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${act?'#fff':getLgColor(l).fg};margin-right:5px;vertical-align:middle;"></span>`;
return `<button class="pill ${act?'active':''}" ${st} onclick="setRoundLg('${l}')">${dot}${l==='ALL'?'全部联赛 ('+pool.length+')':(counts[l]?l+' ('+counts[l]+')':l+' (休赛)')}</button>`;
}).join("");
}
window.setTodayDay = d => { curDay = d; curLg = "ALL"; initTodayPills(); renderTodayKpis(); renderFixtures(); };
window.setRoundLg = l => { curLg = l; initTodayPills(); renderFixtures(); };
function sortMatches(arr) {
const copy = [...arr];
copy.sort((a, b) => {
const finA = (a.done || a.postponed) ? 1 : 0, finB = (b.done || b.postponed) ? 1 : 0;
if (finA !== finB) return finA - finB;
if (curSort === "time") {
const tDiff = (a.bjDate + a.bjClock).localeCompare(b.bjDate + b.bjClock);
if (tDiff !== 0) return tDiff;
return (b.ev.score - a.ev.score);
}
if (curSort === "score") {
const sDiff = (b.ev.score - a.ev.score);
if (sDiff !== 0) return sDiff;
return (a.bjDate + a.bjClock).localeCompare(b.bjDate + b.bjClock);
}
return (b.bO || 0) - (a.bO || 0);
});
return copy;
}
function renderFixtures() {
const el = document.getElementById("matchList");
if (curLg === "中超") {
el.innerHTML = `<div class="empty-tip">🇨🇳 <b>中超 2026 赛季</b>已于 2026-11-08 圆满收官（5年1,266场数据已入库，场均3.02球，大球率57.6%），当前处于冬季休赛期。<br/><button class="btn-primary" style="margin-top:10px;" onclick="switchTab('handbook');openLeagueDetail('中超');">查看中超 2026 收官积分榜与大小球星标队 →</button></div>`;
return;
}
const base = getTodayBase().filter(x => {
if (curLg !== "ALL" && x.lg !== curLg) return false;
if (curSearch) {
const q = curSearch.toLowerCase();
if (!(`${x.homeCn} ${x.awayCn} ${x.home} ${x.away} ${x.lg} ${x.ref}`.toLowerCase().includes(q))) return false;
}
return true;
});
if (curTier === "PICK") {
const htArr = [], shArr = [];
base.forEach(x => {
const be = getBestSingleEntry(x);
if (!be) return;
if (be.half === "HT") htArr.push(x);
else shArr.push(x);
});
const htSorted = sortMatches(htArr, false);
const shSorted = sortMatches(shArr, false);
const hDone = htSorted.filter(x => x.done && x.htBreakHit != null), hHit = hDone.filter(x => x.htBreakHit).length;
const sDone = shSorted.filter(x => x.done && x.shHit != null), sHit = sDone.filter(x => x.shHit).length;
const hStat = hDone.length ? `完赛 ${hHit}红 ${hDone.length-hHit}绿 · 胜率 ${(100*hHit/hDone.length).toFixed(1)}%` : `待开赛 ${htSorted.length} 场`;
const sStat = sDone.length ? `完赛 ${sHit}红 ${sDone.length-sHit}绿 · 胜率 ${(100*sHit/sDone.length).toFixed(1)}%` : `待开赛 ${shSorted.length} 场`;
let html = "";
html += `<div class="sec-divider" style="background:linear-gradient(90deg,#fff7ed,#ffedd5);border:1.5px solid #fb923c;color:#c2410c;"><span>⚡ 上半场 · 唯一精准买入点推荐（每场仅推1个半场切入窗 · 共 ${htSorted.length} 场）</span><span class="num" style="font-size:14px;">${hStat}</span></div>`;
html += htSorted.length ? htSorted.map(x => matchCardHtml(x, "HT")).join("") : `<div class="empty-tip" style="padding:18px;">当前筛选下暂无上半场精准买入点推荐</div>`;
html += `<div class="sec-divider" style="background:linear-gradient(90deg,#f5f3ff,#ede9fe);border:1.5px solid #8b5cf6;color:#6d28d9;"><span>🚀 下半场 · 唯一精准买入点推荐（每场仅推1个半场切入窗 · 共 ${shSorted.length} 场）</span><span class="num" style="font-size:14px;">${sStat}</span></div>`;
html += shSorted.length ? shSorted.map(x => matchCardHtml(x, "SH")).join("") : `<div class="empty-tip" style="padding:18px;">当前筛选下暂无下半场精准买入点推荐</div>`;
el.innerHTML = html;
return;
}
let list = base.filter(x => {
if (curTier === "REC" && !x.ev.isRec) return false;
if (curTier === "RES_S" && !(x.ev.htBreak?.isResonance || x.ev.shBreak?.isResonance)) return false;
if (curTier === "REC80" && x.ev.tier !== "REC80") return false;
if (curTier === "LIVE_MOVE" && !getMarketMoveAlerts(x).some(a => a.isDrop)) return false;
if (curTier === "REC70" && x.ev.tier !== "REC70") return false;
if (curTier === "HTBRK" && !x.ev.htBreak?.isHtBreak) return false;
if (curTier === "SHBRK" && !x.ev.shBreak?.isShBreak) return false;
if (curTier === "NO" && (x.ev.isRec || x.ev.htBreak?.isHtBreak || x.ev.shBreak?.isShBreak)) return false;
return true;
});
list = sortMatches(list, false);
const cardMode = curTier === "HTBRK" ? "HT" : (curTier === "SHBRK" ? "SH" : "");
el.innerHTML = list.length ? list.map(x => matchCardHtml(x, cardMode)).join("") : `<div class="empty-tip">当前筛选下暂无场次，可切回「🎯 每场唯一精准买入点」或「显示全部比赛」。</div>`;
}
window.openDetail = (idx, focusInplay = false) => {
const m = ALL_BY_IDX[idx]; if (!m) return;
const ev = m.ev;
const cmpRow = (label, hv, av) => `<div class="stat-cmp"><div class="num" style="text-align:right;font-weight:700">${hv??"-"}</div><div style="text-align:center;color:var(--muted)">${label}</div><div class="num" style="font-weight:700">${av??"-"}</div></div>`;
let bkHtml = "";
if (m.bk || m.live) {
const dk = m.live?.dk || null;
const b3 = m.live?.b365 || null;
const rows = [];
const addCompany = (name, liveBadge, euO, euC, ahO, ahC, ouO, ouC, noteLive) => {
const hasAnyLive = (euC && euC.some(v=>v!=null)) || (ahC && ahC.some(v=>v!=null)) || (ouC && ouC.some(v=>v!=null));
rows.push(`
<tr>
<td rowspan="2" class="col-left" style="font-weight:800;font-family:inherit;background:var(--surface);border-bottom:2px solid var(--border);">
<div>${name}</div>
${liveBadge ? `<div style="margin-top:2px;">${liveBadge}</div>` : ""}
</td>
<td><span class="tag-init">初盘</span></td>
<td>${fmtDec(euO?.[0])}</td><td>${fmtDec(euO?.[1])}</td><td>${fmtDec(euO?.[2])}</td>
<td>${fmtDec(ahO?.[0])}</td><td class="bk-line-cell">${fmtAh(ahO?.[1])}</td><td>${fmtDec(ahO?.[2])}</td>
<td>${fmtDec(ouO?.[0])}</td><td class="bk-line-cell">${fmtOu(ouO?.[1])}</td><td>${fmtDec(ouO?.[2])}</td>
</tr>
<tr class="bk-live bk-end">
<td><span class="${hasAnyLive?'tag-live':'tag-init'}">即时</span></td>
${hasAnyLive ? `
<td>${euC ? fmtMove(euC[0], euO?.[0]) : '-'}</td>
<td>${euC ? fmtMove(euC[1], euO?.[1]) : '-'}</td>
<td>${euC ? fmtMove(euC[2], euO?.[2]) : '-'}</td>
<td>${ahC ? fmtMove(ahC[0], ahO?.[0]) : '<span style="color:var(--subtle)">-</span>'}</td>
<td class="bk-line-cell">${ahC ? fmtMove(ahC[1], ahO?.[1], "ah") : '<span style="color:var(--subtle)">-</span>'}</td>
<td>${ahC ? fmtMove(ahC[2], ahO?.[2]) : '<span style="color:var(--subtle)">-</span>'}</td>
<td>${ouC ? fmtMove(ouC[0], ouO?.[0]) : '<span style="color:var(--subtle)">-</span>'}</td>
<td class="bk-line-cell">${ouC ? fmtMove(ouC[1], ouO?.[1], "ou") : '<span style="color:var(--subtle)">-</span>'}</td>
<td>${ouC ? fmtMove(ouC[2], ouO?.[2]) : '<span style="color:var(--subtle)">-</span>'}</td>
` : `<td colspan="9" style="color:var(--subtle);font-family:inherit;font-size:11px;">${noteLive || '免费源仅提供初盘快照，即时变动参考上方 Bet365 / DraftKings 实时盘'}</td>`}
</tr>`);
};
const b365EuO = m.bk?.eu?.find(x => Array.isArray(x) && x[0]==="Bet365");
const b365OuO = m.bk?.ou?.find(x => Array.isArray(x) && x[0]==="Bet365");
const b365AhO = m.bk?.ah?.find(x => Array.isArray(x) && x[0]==="Bet365");
const b365OuLive = (m.liveO != null && m.liveU != null) ? [m.liveO, 2.5, m.liveU] : (b3?.ouC || null);
addCompany(
"Bet365",
(b3 || m.liveO) ? `<span class="star-chip chip-green" style="font-size:9.5px;padding:1px 5px;">实时连通</span>` : "",
b365EuO ? [b365EuO[1], b365EuO[2], b365EuO[3]] : null,
b3?.euC || null,
b365AhO ? [b365AhO[2], b365AhO[1], b365AhO[3]] : null,
null,
b365OuO ? [b365OuO[1], 2.5, b365OuO[2]] : [m.bO, 2.5, m.bU],
b365OuLive,
"待刷新即时盘"
);
if (dk) {
addCompany(
"DraftKings",
`<span class="star-chip chip-green" style="font-size:9.5px;padding:1px 5px;">三盘实时</span>`,
dk.euO, dk.euC, dk.ahO, dk.ahC, dk.ouO, dk.ouC
);
}
if (m.bk) {
["Betfair交易所", "全市场最高", "全市场均值"].forEach(nm => {
const eu = m.bk.eu?.find(x => Array.isArray(x) && x[0]===nm);
const ou = m.bk.ou?.find(x => Array.isArray(x) && x[0]===nm);
const ah = m.bk.ah?.find(x => Array.isArray(x) && x[0]===nm);
if (eu || ou || ah) {
addCompany(
nm, "",
eu ? [eu[1], eu[2], eu[3]] : null, null,
ah ? [ah[2], ah[1], ah[3]] : null, null,
ou ? [ou[1], 2.5, ou[2]] : null, null
);
}
});
m.bk.eu?.filter(x => Array.isArray(x) && ["Betway","BetVictor","SkyBet","PaddyPower"].includes(x[0])).forEach(eu => {
addCompany(eu[0], "", [eu[1], eu[2], eu[3]], null, null, null, null, null, "欧赔初盘参考（免费源暂不含该司亚/大小即时盘）");
});
}
bkHtml = `
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:14px;margin-bottom:6px;">
<div class="section-title" style="margin:0;">🏦 各大博彩公司 欧盘 / 亚盘 / 大小盘（初盘 vs 即时盘）</div>
<div style="display:flex;align-items:center;gap:8px;font-size:11px;">
<span><b class="mv-up">红色 ↑</b> 上涨/升盘 · <b class="mv-down">绿色 ↓</b> 下调/降盘</span>
${m.live ? `<button class="icon-btn" style="padding:3px 9px;font-size:11px;" onclick="refreshSingleLive(${idx}, this)">🔄 刷新本场即时盘</button>` : ""}
</div>
</div>
<div class="table-wrap" style="margin-bottom:8px;">
<table class="bk-tbl">
<thead>
<tr>
<th rowspan="2" class="col-left">博彩公司</th>
<th rowspan="2">盘口</th>
<th colspan="3" class="bk-grp-eu">欧盘（1X2）</th>
<th colspan="3" class="bk-grp-ah">亚盘（主水 / 盘口 / 客水）</th>
<th colspan="3" class="bk-grp-ou">大小盘（大水 / 盘口 / 小水）</th>
</tr>
<tr>
<th class="bk-grp-eu">主胜</th><th class="bk-grp-eu">平局</th><th class="bk-grp-eu">客胜</th>
<th class="bk-grp-ah">主水</th><th class="bk-grp-ah">盘口</th><th class="bk-grp-ah">客水</th>
<th class="bk-grp-ou">大水</th><th class="bk-grp-ou">盘口</th><th class="bk-grp-ou">小水</th>
</tr>
</thead>
<tbody class="num">${rows.join("")}</tbody>
</table>
</div>`;
}
const simHtml = m.hasOdds ? `
<div class="sim-box">
<div style="font-weight:700;font-size:13px;color:var(--accent);">⚡ 临场即时盘手动校准（赛前 30 分钟可填入最新 2.5 大小赔率，自动重算 Δp、箭头与最新得分）</div>
<div class="sim-grid">
<label>即时大 2.5 水位<input class="input num" id="simO" type="number" step="0.01" value="${m.liveO || m.bO || ''}" /></label>
<label>即时小 2.5 水位<input class="input num" id="simU" type="number" step="0.01" value="${m.liveU || m.bU || ''}" /></label>
<div style="display:flex;align-items:flex-end;gap:6px;">
<button class="btn-primary" style="flex:1;" onclick="applyLive(${idx})">重算评分</button>
<button class="icon-btn" onclick="resetLive(${idx})">重置</button>
</div>
</div>
</div>` : `<div class="sim-box" style="font-size:12px;color:var(--muted);">📅 该场为下周第 ${m.round} 轮赛程预评，待开出初盘后将纳入盘口评分；当前评分基于联赛友好度、主客星标库与 2026-27 攻防/xG。</div>`;
const bannerStyle = (!ev.isRec
? "background:var(--danger);color:#fff;border:1px solid var(--danger);"
: "background:var(--bg);border:1px solid var(--border);");
document.getElementById("detailContent").innerHTML = `
<div class="modal-head">
<div>
<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap;">
<span class="lg-badge" style="${lgBadgeStyle(m.lg)}">${m.lg}</span>
<span class="num" style="font-size:12px;color:var(--muted)">北京时间 ${m.bjDate} ${m.bjClock}</span>
${m.ref?`<span style="font-size:12px;color:var(--muted)">裁判: ${m.ref}</span>`:""}
${m.done?`<span class="star-chip chip-green">完赛比分 ${m.ft} (${m.over25?'大2.5':'小2.5'})</span>`:""}
</div>
<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:19px;font-weight:800;">
<span style="display:inline-flex;align-items:center;gap:7px;">${crestHtml(m.home,"lg")} ${m.homeCn}</span>
<span style="color:var(--subtle);font-weight:500;font-size:14px;">${m.done ? `<b class="num" style="font-size:18px;color:var(--primary);">${m.ft}</b>` : "vs"}</span>
<span style="display:inline-flex;align-items:center;gap:7px;">${crestHtml(m.away,"lg")} ${m.awayCn}</span>
</div>
</div>
<button class="close-btn" onclick="closeDetail()">✕</button>
</div>
${ev.isRec ? `    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;padding:12px 14px;border-radius:12px;${bannerStyle}">
<div>
<div style="font-size:12px;opacity:0.85;">V3 零泄露双引擎（大球主力7联赛≥76分·临场dp≥0）</div>
<div class="${ev.isRec?('c-'+ev.tier):''}" style="font-size:20px;font-weight:900;">${ev.tierLabel}（${ev.score} 分）</div>
<div style="font-size:12px;opacity:0.9;margin-top:2px;">${(() => {
if (!m.hasOdds) return '赛程预评（待出初盘赔率）';
const co = getCardOdds(m);
const ouLiveStr = co.ouC ? ` · 真实即时大小(${co.ouSrc}): <b>${fmtDec(co.ouC[0])} | ${fmtOu(co.ouC[1])} | ${fmtDec(co.ouC[2])}</b>` : '';
const ahLiveStr = co.ahC ? ` · 亚盘即时(${co.ahSrc}): <b>${fmtDec(co.ahC[0])} | ${fmtAh(co.ahC[1])} | ${fmtDec(co.ahC[2])}</b>` : ` · 亚盘初: <b>${fmtAh(m.ah)}</b>`;
return `初盘 2.5: <b>${fmtDec(co.ouO[0])} | 2.5球 | ${fmtDec(co.ouO[2])}</b>${ouLiveStr}${ahLiveStr}`;
})()}</div>
</div>
<div style="text-align:right;">
<div style="font-size:11px;opacity:0.85;">操作建议</div>
<div style="font-size:13px;font-weight:800;margin-top:2px;">${ev.isRec ? (m.estLine >= 3.75 ? '⚠️ 超深盘赔率低，仅宜走地等降盘' : '✅ 全场大球达标，可跟踪大球') : (ev.htBreak?.isHtBreak ? '⚡ 半场进球达标，盯 15\'–25\' 仍0:0上车' : '🚫 已屏蔽·不推荐出手')}</div>
</div>
</div>` : ''}
${(() => {
const hasHt = !!ev.htBreak?.isHtBreak;
const hasSh = !!ev.shBreak?.isShBreak;
if (!hasHt && !hasSh) return "";
const best = getBestSingleEntry(m);
const targetHalf = best ? best.half : (hasHt ? "HT" : "SH");
const dyn = computeDynamicEntryNodes(m, targetHalf);
const isHt = (targetHalf === "HT");
const brkObj = isHt ? ev.htBreak : ev.shBreak;
const themeBg = isHt ? "linear-gradient(135deg,#fff7ed,#ffedd5)" : "linear-gradient(135deg,#f5f3ff,#ede9fe)";
const themeBorder = isHt ? "#fb923c" : "#8b5cf6";
const themeCol = isHt ? "#9a3412" : "#5b21b6";
const titleCol = isHt ? "#c2410c" : "#6d28d9";
const fm = m.htFirstMin;
const cardsHtml = dyn.nodes.map(n => {
  const isHitSlot = isHt && m.done && fm != null && fm > n.t;
  const cardStyle = isHitSlot
    ? "background:#fff1f2;padding:9px 11px;border-radius:10px;border:2px solid #e11d48;color:#be123c;"
    : (n.primary
      ? `background:#fff1f2;padding:9px 11px;border-radius:10px;border:1.5px solid ${isHt ? '#f43f5e' : '#7c3aed'};color:${isHt ? '#be123c' : '#5b21b6'};`
      : `background:#fff;padding:9px 11px;border-radius:10px;border:1px solid ${isHt ? '#fed7aa' : '#ddd6fe'};color:#334155;`);
  const hitBadge = isHitSlot ? `<div style="margin-top:4px;font-weight:900;color:#e11d48;">🔴 第${fm}'破门红单</div>` : "";
  return `<div style="${cardStyle}">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
      <b style="font-size:13px;">${n.lbl}</b>
      <span class="num" style="font-size:12px;font-weight:800;">动态胜率 <b>${n.pct}%</b> · 平衡赔率 ≥ <b>${n.fairOdds.toFixed(2)}</b></span>
    </div>
    <div style="font-size:11.5px;margin-top:3px;opacity:0.9;">${n.desc}</div>
    ${hitBadge}
  </div>`;
}).join("");
return `<div style="margin:10px 0;padding:12px 14px;border-radius:12px;background:${themeBg};border:1.5px solid ${themeBorder};color:${themeCol};">
  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
    <span style="font-weight:900;font-size:13.5px;color:${titleCol};">⏱️ ${isHt ? '上半场' : '下半场'}进球 · 本场专属滚球买点（预测 ${dyn.baseProbPct}% · 命中：${brkObj.tip}）</span>
    <span class="${isHt && brkObj.tier==='HOT' ? 'ht-brk-hot' : 'ht-brk-warm'}">${brkObj.label}</span>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:6px 12px;font-size:11.5px;margin-bottom:9px;padding:6px 9px;border-radius:8px;background:rgba(255,255,255,0.65);">
    <span>📊 <b>时间分布：</b>${dyn.distSummary}</span>
    <span>⚔️ <b>本场攻防：</b>${dyn.statSummary}</span>
    <span>💰 <b>赔率动向：</b>${dyn.oddsSummary}</span>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">
    ${cardsHtml}
  </div>
  <div style="font-size:11px;color:${themeCol};margin-top:7px;">💡 动态计算依据：结合本场主客半场进球时间分布、攻防/xG与实时盘口赔率精选 ${dyn.nodes.length} 个买点；踢到对应分钟仍无球且滚球「${isHt ? '上半场' : '下半场'}大0.5」水位 <b>高于平衡赔率</b> 即为正收益(+EV)切入时机。</div>
</div>`;
})()}
<div id="inplayEvalBox" class="sim-box" style="border:1.5px solid var(--primary-border);background:linear-gradient(180deg, color-mix(in srgb, var(--primary-soft) 40%, var(--surface)) 0%, var(--bg) 100%);margin-top:12px;">
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
<div>
<span style="font-weight:900;font-size:14.5px;color:var(--primary-hover);">⚽ 足球大哥 · 赛中滚球评估</span>
<span style="font-size:11.5px;color:var(--muted);margin-left:6px;">结合实盘滚球赔率 + 场上攻防数据，实时判断是否买入</span>
</div>
<button class="icon-btn" id="inplaySyncBtn" onclick="syncInplayLiveStats(${m.idx})" style="border-color:var(--primary-border);color:var(--primary);font-weight:700;padding:4px 10px;">📡 同步赛中实时数据</button>
</div>
<div class="sim-grid" style="grid-template-columns:repeat(4,1fr);gap:8px;">
<label>当前分钟 (Min)<input class="input num" id="ipMin" type="number" min="1" max="95" value="25" oninput="evalInplayMatch(${m.idx})" /></label>
<label>当前比分 (主-客)<div style="display:flex;gap:4px;align-items:center;"><input class="input num" id="ipHg" type="number" min="0" max="15" value="0" style="width:46%;text-align:center;" oninput="evalInplayMatch(${m.idx})" /><span>-</span><input class="input num" id="ipAg" type="number" min="0" max="15" value="0" style="width:46%;text-align:center;" oninput="evalInplayMatch(${m.idx})" /></div></label>
<label>滚球大小盘口<input class="input num" id="ipLine" type="number" step="0.25" min="0.5" max="8.5" value="${Math.max(1.5, ((m.estLine || 2.5) - 0.5)).toFixed(2)}" oninput="evalInplayMatch(${m.idx})" /></label>
<label>大球即时水位<input class="input num" id="ipOdds" type="number" step="0.01" min="1.10" max="10.0" value="1.90" oninput="evalInplayMatch(${m.idx})" /></label>
</div>
<div class="sim-grid" style="grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px;">
<label>两队总射门<input class="input num" id="ipShots" type="number" min="0" max="60" value="7" oninput="evalInplayMatch(${m.idx})" /></label>
<label>两队总射正<input class="input num" id="ipSot" type="number" min="0" max="30" value="3" oninput="evalInplayMatch(${m.idx})" /></label>
<label>两队总角球<input class="input num" id="ipCor" type="number" min="0" max="30" value="3" oninput="evalInplayMatch(${m.idx})" /></label>
<label>场上节奏/红牌<select class="select" id="ipTempo" style="padding:7px 8px;font-size:12px;" onchange="evalInplayMatch(${m.idx})">
<option value="open">🔥 对攻开放（节奏快）</option>
<option value="normal" selected>⚡ 正常攻防节奏</option>
<option value="slow">🧊 沉闷保守（互磨）</option>
<option value="red">🟥 已有红牌（少打多）</option>
</select></label>
</div>
<div id="ipResultBox" style="margin-top:11px;"></div>
</div>
${simHtml}
${bkHtml}
<div class="section-title">V3 完整评分拆解（全场大球综合 ${ev.score} 分${ev.htBreak?.isHtBreak ? ` ｜ ${ev.htBreak.label}` : ""}）</div>
${ev.formScore != null ? `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;margin-bottom:6px;border-radius:8px;background:var(--accent-soft);border:1px solid color-mix(in srgb, var(--accent) 35%, var(--border));font-size:12px;">
<span>⚡ 主客 60/20/20 近态分（主客近5场60% + 本季20% + 上两季20% · 主加权大球 ${ev.formHW}% / 客加权大球 ${ev.formAW}%）</span>
<b class="num" style="color:var(--accent)">${ev.formScore} 分（占30%）</b>
</div>` : ""}
<div style="display:flex;flex-direction:column;gap:6px;">
${ev.reasons.map(r => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:8px;background:${r.type==='neg'?'var(--danger-bg)':'var(--bg)'};border:1px solid ${r.type==='neg'?'var(--danger-border)':'var(--border)'};font-size:12.5px;">
<span style="${r.type==='neg'?'color:var(--danger);font-weight:700;':''}">${r.text}</span>
<b class="num ${r.pts>0?'c-REC':'c-BAN'}">${r.pts>0?'+':''}${r.pts}</b>
</div>`).join("")}
</div>
<div class="section-title">两队 2026-27 主客场攻防对比 & 差距重点标注（主队按主场 · 客队按客场）</div>
${(() => {
const stArr = APP_DATA.standings?.[m.lg] || [];
const hSt = stArr.find(r => r[0] === m.home || cn(r[0]) === m.homeCn);
const aSt = stArr.find(r => r[0] === m.away || cn(r[0]) === m.awayCn);
const hfFind = (tm, tmCn) => {
if (HA_FORM[m.lg + "|" + tm]) return HA_FORM[m.lg + "|" + tm];
const hitKey = Object.keys(HA_FORM).find(k => k.startsWith(m.lg + "|") && cn(k.slice(m.lg.length + 1)) === tmCn);
return hitKey ? HA_FORM[hitKey] : null;
};
const hHf = hfFind(m.home, m.homeCn);
const aHf = hfFind(m.away, m.awayCn);
const hasHomeSplit = !!(hSt && hSt[10] > 0);
const hasAwaySplit = !!(aSt && aSt[18] > 0);
const hasBothSplit = hasHomeSplit && hasAwaySplit;
const hRkVal = m.hRk ?? (hSt ? hSt[1] : null);
const aRkVal = m.aRk ?? (aSt ? aSt[1] : null);
const hGFVal = m.hGF ?? (hSt && hSt[2] > 0 ? +(hSt[6] / hSt[2]).toFixed(2) : null);
const aGFVal = m.aGF ?? (aSt && aSt[2] > 0 ? +(aSt[6] / aSt[2]).toFixed(2) : null);
const hGAVal = m.hGA ?? (hSt && hSt[2] > 0 ? +(hSt[7] / hSt[2]).toFixed(2) : null);
const aGAVal = m.aGA ?? (aSt && aSt[2] > 0 ? +(aSt[7] / aSt[2]).toFixed(2) : null);
const hHomeGF = hasHomeSplit ? +(hSt[14] / hSt[10]).toFixed(2) : null;
const hHomeGA = hasHomeSplit ? +(hSt[15] / hSt[10]).toFixed(2) : null;
const hHomeOv = hasHomeSplit ? hSt[17] : (hHf ? hHf[0] : (hSt ? hSt[9] : null));
const hHomeRec = hasHomeSplit
? `${hSt[11]}胜${hSt[12]}平${hSt[13]}负 (${hSt[16]}分)`
: (hSt ? `${hSt[3]}胜${hSt[4]}平${hSt[5]}负 (${hSt[8]}分)` : "-");
const hRecPts = hasHomeSplit ? hSt[16] : (hSt ? hSt[8] : null);
const aAwayGF = hasAwaySplit ? +(aSt[22] / aSt[18]).toFixed(2) : null;
const aAwayGA = hasAwaySplit ? +(aSt[23] / aSt[18]).toFixed(2) : null;
const aAwayOv = hasAwaySplit ? aSt[25] : (aHf ? aHf[2] : (aSt ? aSt[9] : null));
const aAwayRec = hasAwaySplit
? `${aSt[19]}胜${aSt[20]}平${aSt[21]}负 (${aSt[24]}分)`
: (aSt ? `${aSt[3]}胜${aSt[4]}平${aSt[5]}负 (${aSt[8]}分)` : "-");
const aRecPts = hasAwaySplit ? aSt[24] : (aSt ? aSt[8] : null);
const hHomeTotG = hasHomeSplit ? +((hSt[14] + hSt[15]) / hSt[10]).toFixed(2) : (hHf ? hHf[1] : null);
const aAwayTotG = hasAwaySplit ? +((aSt[22] + aSt[23]) / aSt[18]).toFixed(2) : (aHf ? aHf[3] : null);
const formToCn = s => String(s || "").replace(/W/g, "胜").replace(/D/g, "平").replace(/L/g, "负");
const hL5Val = m.hL5 || (hSt && hSt[26] ? formToCn(hSt[26]) : "");
const aL5Val = m.aL5 || (aSt && aSt[26] ? formToCn(aSt[26]) : "");
const hL5gVal = m.hL5g ?? (hHf ? hHf[1] : (hGFVal != null && hGAVal != null ? +(hGFVal + hGAVal).toFixed(1) : null));
const aL5gVal = m.aL5g ?? (aHf ? aHf[3] : (aGFVal != null && aGAVal != null ? +(aGFVal + aGAVal).toFixed(1) : null));
const bigGaps = [];
const smartCmp = (label, hvDisp, avDisp, hvNum, avNum, thresh, opts = {}) => {
let hHtml = hvDisp ?? "-", aHtml = avDisp ?? "-", hasGap = false;
if (hvNum != null && avNum != null && !isNaN(hvNum) && !isNaN(avNum)) {
const diff = hvNum - avNum;
const absD = Math.abs(diff);
if (absD >= thresh) {
hasGap = true;
const unit = opts.unit || "";
const dStr = opts.isInt ? String(Math.round(absD)) : absD.toFixed(opts.dec ?? 2);
const hBetter = opts.lowerWins ? (diff < 0) : (diff > 0);
const cls = opts.isWarn ? "cmp-warn" : (absD >= thresh * 1.8 ? "cmp-win-hot" : "cmp-win");
const badgeTxt = opts.badge ? `${opts.badge} +${dStr}${unit}` : `▲高 ${dStr}${unit}`;
if (hBetter) {
hHtml = `<span class="${cls}">${hvDisp} <small style="font-size:10px;opacity:0.92;">${badgeTxt}</small></span>`;
if (opts.sumLabel) bigGaps.push(`<b>主队${opts.sumLabel}</b>高于客队 <b>+${dStr}${unit}</b>（${hvDisp} vs ${avDisp}）`);
} else {
aHtml = `<span class="${cls}">${avDisp} <small style="font-size:10px;opacity:0.92;">${badgeTxt}</small></span>`;
if (opts.sumLabel) bigGaps.push(`<b>客队${opts.sumLabel}</b>高于主队 <b>+${dStr}${unit}</b>（${avDisp} vs ${hvDisp}）`);
}
} else if (absD > 0) {
const hBetter = opts.lowerWins ? (diff < 0) : (diff > 0);
if (hBetter) hHtml = `<span style="color:#e11d48;font-weight:800;">${hvDisp} ▲</span>`;
else aHtml = `<span style="color:#e11d48;font-weight:800;">${avDisp} ▲</span>`;
}
}
const idAttr = opts.rowId ? ` id="${opts.rowId}"` : "";
return `<div class="stat-cmp ${hasGap?'has-gap':''}"${idAttr}>
<div class="num" style="text-align:right;font-weight:700">${hHtml}</div>
<div style="text-align:center;color:${hasGap?'#dc2626':'var(--muted)'};font-weight:${hasGap?'800':'600'};font-size:11.5px;">${label}${hasGap?' ⚡':''}</div>
<div class="num" style="font-weight:700">${aHtml}</div>
</div>`;
};
const rows = [
smartCmp("当前联赛排名", hRkVal?`第${hRkVal}名`:"-", aRkVal?`第${aRkVal}名`:"-", hRkVal, aRkVal, 5, { lowerWins:true, isInt:true, unit:"名", badge:"▲高", sumLabel:"排名" }),
smartCmp(hasBothSplit ? "🏠主队主场 vs ✈️客队客场 战绩" : "本季总战绩（积分榜）", hHomeRec, aAwayRec, hRecPts, aRecPts, 5, { isInt:true, unit:"分", badge:"▲多", sumLabel: hasBothSplit ? "主客积分" : "联赛积分" }),
];
if (hHomeGF != null || aAwayGF != null) {
rows.push(smartCmp("🏠主场场均进 vs ✈️客场场均进", hHomeGF!=null?`${hHomeGF}球`:"-", aAwayGF!=null?`${aAwayGF}球`:"-", hHomeGF, aAwayGF, 0.45, { dec:2, unit:"", badge:"🔥火力强", sumLabel:"主客场均进球" }));
rows.push(smartCmp("🏠主场场均失 vs ✈️客场场均失", hHomeGA!=null?`${hHomeGA}球`:"-", aAwayGA!=null?`${aAwayGA}球`:"-", hHomeGA, aAwayGA, 0.45, { dec:2, unit:"", isWarn:true, badge:"⚠️失球多", sumLabel:"主客场均失球" }));
} else if (hHomeTotG != null || aAwayTotG != null) {
rows.push(smartCmp("🏠主场场均总球 vs ✈️客场场均总球", hHomeTotG!=null?`${hHomeTotG}球`:"-", aAwayTotG!=null?`${aAwayTotG}球`:"-", hHomeTotG, aAwayTotG, 0.5, { dec:2, unit:"", badge:"🔥进球猛", sumLabel:"主客场均总球" }));
}
rows.push(smartCmp(hasBothSplit ? "🏠本季主场2.5% vs ✈️客场2.5%" : "🏠主场2.5% vs ✈️客场2.5%（主客维度）", hHomeOv!=null?`${hHomeOv}%`:"-", aAwayOv!=null?`${aAwayOv}%`:"-", hHomeOv, aAwayOv, 15, { dec:0, unit:"%", badge:"🔥大球高", sumLabel:"主客2.5大球率" }));
if (hGFVal != null || aGFVal != null) {
rows.push(smartCmp("本季总场均进球", hGFVal!=null?`${hGFVal}`:"-", aGFVal!=null?`${aGFVal}`:"-", hGFVal, aGFVal, 0.45, { dec:2, badge:"🔥进攻强", sumLabel:"总场均进球" }));
rows.push(smartCmp("本季总场均失球", hGAVal!=null?`${hGAVal}`:"-", aGAVal!=null?`${aGAVal}`:"-", hGAVal, aGAVal, 0.45, { dec:2, isWarn:true, badge:"⚠️漏球多" }));
}
if (m.hST != null || m.aST != null) {
rows.push(smartCmp("本季场均射正", m.hST!=null?`${m.hST}`:"-", m.aST!=null?`${m.aST}`:"-", m.hST, m.aST, 1.2, { dec:1, badge:"🔥射正强", sumLabel:"场均射正" }));
rows.push(smartCmp("本季场均被射正", m.hSTA!=null?`${m.hSTA}`:"-", m.aSTA!=null?`${m.aSTA}`:"-", m.hSTA, m.aSTA, 1.2, { dec:1, isWarn:true, badge:"⚠️被射多" }));
}
if (m.hXG != null || m.aXG != null) {
rows.push(smartCmp("本季场均 xG（预期进球）", m.hXG!=null?`${m.hXG}`:"-", m.aXG!=null?`${m.aXG}`:"-", m.hXG, m.aXG, 0.45, { dec:2, badge:"🔥xG强", sumLabel:"场均xG" }));
rows.push(smartCmp("本季场均被 xG（预期失球）", m.hXGA!=null?`${m.hXGA}`:"-", m.aXGA!=null?`${m.aXGA}`:"-", m.hXGA, m.aXGA, 0.45, { dec:2, isWarn:true, badge:"⚠️被xG多" }));
}
rows.push(smartCmp(m.hL5g!=null || m.aL5g!=null ? "近 5 场场均总进球" : "近期主客场均总进球", hL5gVal!=null?`${hL5gVal}球`:"-", aL5gVal!=null?`${aL5gVal}球`:"-", hL5gVal, aL5gVal, 0.7, { dec:1, unit:"球", badge:"🔥近期猛", rowId:"detailL5gRow" }));
rows.push(`<div class="stat-cmp" id="detailL5Row"><div class="num" style="text-align:right;font-weight:700">${hL5Val||"-"}</div><div style="text-align:center;color:var(--muted)">近 5 场战绩</div><div class="num" style="font-weight:700">${aL5Val||"-"}</div></div>`);
rows.push(smartCmp("3季🏠主场 vs ✈️客场 2.5%", m.hHistOv!=null?`${m.hHistOv}%`:"新升级", m.aHistOv!=null?`${m.aHistOv}%`:"新升级", m.hHistOv, m.aHistOv, 12, { dec:1, unit:"%", badge:"🔥3季高" }));
rows.push(smartCmp("3季🏠主场 vs ✈️客场 主盘赢%", m.hHistMWin!=null?`${m.hHistMWin}% (ROI ${m.hHistMRoi}%)`:"-", m.aHistMWin!=null?`${m.aHistMWin}% (ROI ${m.aHistMRoi}%)`:"-", m.hHistMWin, m.aHistMWin, 10, { dec:1, unit:"%", badge:"🔥主盘强" }));
rows.push(cmpRow("3季走势 (24/25/26)", m.hHist3||"-", m.aHist3||"-"));
const rowsHtml = rows.join("");
const summaryBanner = bigGaps.length
? `<div class="gap-summary"><b>⚡ 主客显著差距自动提炼：</b>${bigGaps.slice(0, 4).join(" ｜ ")}</div>`
: "";
const headRow = `<div class="stat-cmp" style="border-bottom:2px solid var(--border);font-weight:800;padding-bottom:6px;margin-bottom:2px;">
<div style="text-align:right;color:var(--accent);">🏠 ${m.homeCn}（主场维度）</div>
<div style="text-align:center;color:var(--muted);font-size:11px;">差距大项已高亮 ⚡</div>
<div style="color:var(--purple);">✈️ ${m.awayCn}（客场维度）</div>
</div>`;
return `${summaryBanner}<div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:8px 12px;">${headRow}${rowsHtml}</div>`;
})()}
<div class="section-title">👥 两队本赛季核心球员对比 & 实时伤停（前锋 / 中后卫 / 门将）</div>
<div id="detailLineupBox" style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:10px 12px;font-size:12px;color:var(--muted);">
⏳ 正在联网拉取本赛季两队核心前锋、中后卫、门将及最新伤停名单...
</div>
`;
document.getElementById("detailModal").classList.add("open");
evalInplayMatch(idx);
if (focusInplay) {
setTimeout(() => {
const el = document.getElementById("inplayEvalBox");
if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
}, 60);
}
loadDetailLineups(m);
};
const LINEUP_CACHE = {};
async function loadDetailLineups(m) {
const box = document.getElementById("detailLineupBox");
if (!box) return;
if (!m.live || !m.live.slug || !m.live.eid) {
box.innerHTML = `<div style="color:var(--muted);">该场次暂未关联 ESPN 实时事件 ID，无法拉取实时阵容与伤停。</div>`;
return;
}
const cacheKey = `${m.live.slug}|${m.live.eid}`;
try {
let data = LINEUP_CACHE[cacheKey];
if (!data) {
const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${m.live.slug}/summary?event=${m.live.eid}`);
if (!res.ok) throw new Error("HTTP " + res.status);
data = await res.json();
LINEUP_CACHE[cacheKey] = data;
}
try {
const forms = data.boxscore?.form || [];
if (forms.length >= 2) {
const parseForm = (fObj) => {
const evs = (fObj?.events || []).slice(0, 5);
if (!evs.length) return { str: "", avgG: null };
const str = evs.map(e => e.gameResult === "W" ? "胜" : (e.gameResult === "D" ? "平" : (e.gameResult === "L" ? "负" : ""))).join("");
let tot = 0, cnt = 0;
evs.forEach(e => {
const hs = Number(e.homeTeamScore), as = Number(e.awayTeamScore);
if (!isNaN(hs) && !isNaN(as)) { tot += hs + as; cnt++; }
});
return { str, avgG: cnt ? +(tot / cnt).toFixed(1) : null };
};
const hf = parseForm(forms[0]), af = parseForm(forms[1]);
const l5Row = document.getElementById("detailL5Row");
if (l5Row && (!m.hL5 || !m.aL5) && (hf.str || af.str)) {
const cols = l5Row.querySelectorAll("div");
if (cols.length === 3) {
if (cols[0].textContent.trim() === "-" && hf.str) cols[0].textContent = hf.str;
if (cols[2].textContent.trim() === "-" && af.str) cols[2].textContent = af.str;
}
}
const l5gRow = document.getElementById("detailL5gRow");
if (l5gRow && (!m.hL5g || !m.aL5g) && (hf.avgG != null || af.avgG != null)) {
const cols = l5gRow.querySelectorAll("div");
if (cols.length === 3) {
if (hf.avgG != null) cols[0].textContent = `${hf.avgG}球`;
if (af.avgG != null) cols[2].textContent = `${af.avgG}球`;
cols[1].textContent = "近 5 场场均总进球";
}
}
}
} catch (e) {}
const extractTeam = (sideIdx) => {
const rObj = (data.rosters || [])[sideIdx] || {};
const roster = rObj.roster || [];
const starters = roster.filter(p => p.starter);
const pool = starters.length ? starters : roster;
const getStat = (p, names) => {
const st = (p.stats || []).find(s => names.includes(s.name));
return st && st.value != null ? Number(st.value) : null;
};
const posCn = (abbr) => {
const a = (abbr || "").toUpperCase();
if (/^(G|GK)$/.test(a)) return "门将";
if (/^(F|FW|ST|CF|LF|RF|LW|RW|LCF|RCF)$/.test(a)) return "前锋";
if (/^(D|DF|CB|CD|CD-L|CD-R|LB|RB|LWB|RWB|SW)$/.test(a)) return "后卫";
if (/^(M|MF|CM|CDM|CAM|LM|RM|AM|DM)$/.test(a)) return "中场";
return a || "";
};
const stCn = (s) => {
const t = (s || "").toLowerCase();
if (t.includes("out")) return "缺阵";
if (t.includes("doubt")) return "出战成疑";
if (t.includes("question") || t.includes("day")) return "伤疑";
if (t.includes("prob")) return "大概率出战";
if (t.includes("suspend")) return "停赛";
return s || "伤疑";
};
const fmtPlayer = (p, role) => {
const nm = p.athlete?.shortName || p.athlete?.displayName || "";
if (!nm) return "";
const playTag = p.starter ? `<span style="color:#059669;font-size:10.5px;">[首发]</span>` : `<span style="color:var(--subtle);font-size:10.5px;">[名单]</span>`;
if (role === "FW") {
const g = getStat(p, ["totalGoals", "goals"]);
const sh = getStat(p, ["totalShots", "shots"]);
const st = getStat(p, ["shotsOnTarget"]);
const eff = [];
if (g != null && g > 0) eff.push(`${g}球`);
if (st != null && st > 0) eff.push(`${st}射正`);
else if (sh != null && sh > 0) eff.push(`${sh}射门`);
return `${nm}${playTag}${eff.length ? `（${eff.join("·")}）` : ""}`;
}
if (role === "CB") {
const itc = getStat(p, ["interceptions", "effectiveTackles", "tacklesWon", "tackles"]);
const clr = getStat(p, ["effectiveClearance", "clearances", "blockedShots"]);
const def = [];
if (itc != null && itc > 0) def.push(`${itc}拦截`);
if (clr != null && clr > 0) def.push(`${clr}解围`);
return `${nm}${playTag}${def.length ? `（${def.join("·")}）` : ""}`;
}
if (role === "GK") {
const gaAvg = sideIdx === 0 ? m.hGA : m.aGA;
return `${nm}${playTag}${gaAvg != null ? `（场均丢${gaAvg.toFixed(2)}球）` : ""}`;
}
return `${nm}${playTag}`;
};
const fw = [], cb = [], gk = [];
let fwG = 0, fwST = 0, cbDef = 0, gkSv = 0;
const seen = new Set();
for (const p of pool) {
const nm = p.athlete?.shortName || p.athlete?.displayName || "";
if (!nm || seen.has(nm)) continue;
const abbr = (p.position?.abbreviation || "").toUpperCase().trim();
const disp = (p.position?.displayName || "").toUpperCase();
if (abbr === "G" || abbr === "GK" || disp.includes("GOALKEEPER")) {
seen.add(nm);
if (gk.length < 1) {
gkSv += (getStat(p, ["saves"]) || 0);
gk.push(fmtPlayer(p, "GK"));
}
} else if (/^(F|FW|ST|CF|LF|RF|LW|RW|LCF|RCF|AM)$/.test(abbr) || disp.includes("FORWARD") || disp.includes("STRIKER")) {
seen.add(nm);
if (fw.length < 3) {
fwG  += (getStat(p, ["totalGoals", "goals"]) || 0);
fwST += (getStat(p, ["shotsOnTarget"]) || 0);
fw.push(fmtPlayer(p, "FW"));
}
} else if (/^(D|DF|CB|CD|CD-L|CD-R|LB|RB|LWB|RWB|SW)$/.test(abbr) || disp.includes("DEFENDER")) {
seen.add(nm);
if (cb.length < 3) {
cbDef += (getStat(p, ["interceptions", "effectiveTackles", "tacklesWon", "tackles"]) || 0)
+ (getStat(p, ["effectiveClearance", "clearances", "blockedShots"]) || 0);
cb.push(fmtPlayer(p, "CB"));
}
}
}
const injRaw = ((data.injuries || [])[sideIdx]?.injuries) || [];
const inj = injRaw.slice(0, 5).map(x => {
const nm = x.athlete?.shortName || x.athlete?.displayName || "球员";
const pos = x.athlete?.position?.abbreviation || "";
const st = stCn(x.status);
const isFw = /F|ST|CF|W/i.test(pos), isDef = /D|CB|CD|G|GK/i.test(pos);
const impact = isFw ? `<span style="color:#059669;font-weight:700;">(利空大球)</span>` : (isDef ? `<span style="color:#e11d48;font-weight:700;">(利好大球)</span>` : "");
return `${nm}${pos?`[${posCn(pos)}]`:""} · ${st} ${impact}`;
});
return { hasLineup: starters.length > 0, form: rObj.formation || "", fw, cb, gk, inj, fwG, fwST, cbDef, gkSv };
};
const hL = extractTeam(0), aL = extractTeam(1);
const fmtList = arr => arr.length ? arr.join("、") : `<span style="color:var(--subtle);">赛前60分钟公布</span>`;
const fmtInj = arr => arr.length ? arr.map(s => `<div style="margin-top:2px;">• ${s}</div>`).join("") : `<span style="color:#059669;">✅ 无核心伤停</span>`;
const hiRed = (val, other, txt) => val > other
? `<span class="num" style="color:#e11d48;font-weight:900;">${txt} ▲</span>`
: `<span class="num" style="color:var(--fg);font-weight:600;">${txt}</span>`;
const cmpLine = (label, hv, av, hTxt, aTxt) => `
<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;padding:4px 0;border-top:1px dashed var(--border);font-size:12px;">
<div style="text-align:right;">${hiRed(hv, av, hTxt)}</div>
<div style="color:var(--muted);font-weight:700;font-size:11px;">${label}</div>
<div style="text-align:left;">${hiRed(av, hv, aTxt)}</div>
</div>`;
const modeTag = (hL.hasLineup || aL.hasLineup)
? `<span class="star-chip chip-green" style="font-size:11px;">✅ 官方首发已同步</span>`
: `<span class="star-chip" style="background:var(--surface);color:var(--muted);font-size:11px;">⏳ 正式首发赛前60分钟更新</span>`;
const hasLiveFw = (hL.fwG + aL.fwG + hL.fwST + aL.fwST) > 0;
const fwRowHtml = hasLiveFw
? cmpLine("⚽ 前锋本场效率", hL.fwG*3+hL.fwST, aL.fwG*3+aL.fwST, `${hL.fwG}球 / ${hL.fwST}射正`, `${aL.fwG}球 / ${aL.fwST}射正`)
: ((m.hGF != null && m.aGF != null)
? cmpLine("⚽ 前锋进攻效率", m.hGF*2+(m.hST||0)*0.3, m.aGF*2+(m.aST||0)*0.3, `${m.hGF.toFixed(2)}球 / ${m.hST!=null?m.hST.toFixed(1):'-'}射正`, `${m.aGF.toFixed(2)}球 / ${m.aST!=null?m.aST.toFixed(1):'-'}射正`)
: "");
const hasCoreStats = !!fwRowHtml || (hL.cbDef + aL.cbDef) > 0 || (m.hSTA != null && m.aSTA != null) || (m.hGA != null && m.aGA != null);
const coreCmpHtml = hasCoreStats ? `
<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:6px 10px;margin-bottom:8px;">
<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;font-size:11.5px;font-weight:800;padding-bottom:4px;">
<div style="text-align:right;color:var(--fg);">🏠 ${m.homeCn}</div>
<div style="color:var(--subtle);">红标=数值高</div>
<div style="text-align:left;color:var(--fg);">✈️ ${m.awayCn}</div>
</div>
${fwRowHtml}
${(hL.cbDef+aL.cbDef)>0 ? cmpLine("🛡️ 中卫拦截解围", hL.cbDef, aL.cbDef, `${hL.cbDef}次`, `${aL.cbDef}次`) : ""}
${(m.hSTA!=null && m.aSTA!=null) ? cmpLine("🛡️ 中卫防线(被射正)", m.hSTA, m.aSTA, `${m.hSTA.toFixed(1)}次/场`, `${m.aSTA.toFixed(1)}次/场`) : ""}
${(m.hGA!=null && m.aGA!=null) ? cmpLine("🧤 门将场均丢球", m.hGA, m.aGA, `${m.hGA.toFixed(2)}球/场`, `${m.aGA.toFixed(2)}球/场`) : ""}
</div>` : "";
box.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
<span style="font-weight:800;color:var(--fg);">2026-27 本季核心三线效率对比（数值高标红）</span>
${modeTag}
</div>
${coreCmpHtml}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:8px 10px;">
<div style="font-weight:800;color:var(--fg);margin-bottom:6px;">🏠 ${m.homeCn} ${hL.form?`<span class="num" style="color:var(--accent);font-size:11px;">(${hL.form})</span>`:""}</div>
<div style="margin-bottom:4px;"><b>⚽ 前锋：</b>${fmtList(hL.fw)}</div>
<div style="margin-bottom:4px;"><b>🛡️ 中后卫：</b>${fmtList(hL.cb)}</div>
<div style="margin-bottom:6px;"><b>🧤 门将：</b>${fmtList(hL.gk)}</div>
<div style="border-top:1px dashed var(--border);padding-top:5px;"><b>🏥 实时伤停：</b>${fmtInj(hL.inj)}</div>
</div>
<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:8px 10px;">
<div style="font-weight:800;color:var(--fg);margin-bottom:6px;">✈️ ${m.awayCn} ${aL.form?`<span class="num" style="color:var(--accent);font-size:11px;">(${aL.form})</span>`:""}</div>
<div style="margin-bottom:4px;"><b>⚽ 前锋：</b>${fmtList(aL.fw)}</div>
<div style="margin-bottom:4px;"><b>🛡️ 中后卫：</b>${fmtList(aL.cb)}</div>
<div style="margin-bottom:6px;"><b>🧤 门将：</b>${fmtList(aL.gk)}</div>
<div style="border-top:1px dashed var(--border);padding-top:5px;"><b>🏥 实时伤停：</b>${fmtInj(aL.inj)}</div>
</div>
</div>
`;
} catch (e) {
box.innerHTML = `<div style="color:var(--muted);">⚠️ 联网拉取阵容失败（请检查网络或稍后重试）。</div>`;
}
}
window.evalInplayMatch = function(idx) {
const m = ALL_BY_IDX[idx];
const box = document.getElementById("ipResultBox");
if (!m || !box) return;
const min = Math.max(1, Math.min(95, Number(document.getElementById("ipMin")?.value || 25)));
const hg = Math.max(0, Number(document.getElementById("ipHg")?.value || 0));
const ag = Math.max(0, Number(document.getElementById("ipAg")?.value || 0));
const line = Math.max(0.5, Number(document.getElementById("ipLine")?.value || 2.0));
const odds = Math.max(1.05, Number(document.getElementById("ipOdds")?.value || 1.90));
const shots = Math.max(0, Number(document.getElementById("ipShots")?.value || 0));
const sot = Math.max(0, Number(document.getElementById("ipSot")?.value || 0));
const cor = Math.max(0, Number(document.getElementById("ipCor")?.value || 0));
const tempo = document.getElementById("ipTempo")?.value || "normal";
const curGoals = hg + ag;
const needGoals = +(line - curGoals).toFixed(2);
const remMin = Math.max(2, 93 - min);
const preLine = m.estLine || 2.5;
const preScore = m.ev?.score || 60;
const effMin = Math.max(10, min);
const projSot90 = (sot / effMin) * 90;
const projShots90 = (shots / effMin) * 90;
const projCor90 = (cor / effMin) * 90;
const preRatePerMin = preLine / 93;
let liveIntensity = 1.0;
if (projSot90 >= 12) liveIntensity = 1.38;
else if (projSot90 >= 9.5) liveIntensity = 1.22;
else if (projSot90 >= 7.5) liveIntensity = 1.08;
else if (projSot90 >= 5.5) liveIntensity = 0.92;
else liveIntensity = 0.72;
if (projShots90 >= 26) liveIntensity += 0.10;
else if (projShots90 < 14 && min >= 20) liveIntensity -= 0.12;
if (projCor90 >= 11) liveIntensity += 0.06;
if (tempo === "open") liveIntensity += 0.14;
else if (tempo === "slow") liveIntensity -= 0.22;
else if (tempo === "red") liveIntensity += 0.12;
const liveW = Math.min(0.80, Math.max(0.25, min / 65));
const blendedRate = preRatePerMin * (1 - liveW) + (preRatePerMin * liveIntensity) * liveW;
const lambdaRem = +(blendedRate * remMin).toFixed(2);
const poisAtLeast = (lam, k) => {
if (k <= 0) return 1;
let sum = 0, term = Math.exp(-lam);
for (let i = 0; i < k; i++) {
if (i > 0) term *= lam / i;
sum += term;
}
return Math.max(0, Math.min(0.99, 1 - sum));
};
let winProb = 0;
if (needGoals <= 0) {
winProb = 0.99;
} else {
const floorK = Math.floor(needGoals);
const frac = +(needGoals - floorK).toFixed(2);
if (frac === 0) {
const pWin = poisAtLeast(lambdaRem, floorK + 1);
const pPush = poisAtLeast(lambdaRem, floorK) - pWin;
winProb = pWin + pPush * 0.5;
} else if (frac === 0.5) {
winProb = poisAtLeast(lambdaRem, floorK + 1);
} else if (frac === 0.25) {
const pFull = poisAtLeast(lambdaRem, floorK + 1);
const pHalfLose = poisAtLeast(lambdaRem, floorK) - pFull;
winProb = pFull + pHalfLose * 0.25;
} else {
const pFull = poisAtLeast(lambdaRem, floorK + 2);
const pHalfWin = poisAtLeast(lambdaRem, floorK + 1) - pFull;
winProb = pFull + pHalfWin * 0.75;
}
}
const fairOdds = winProb > 0.05 ? +(1 / winProb).toFixed(2) : 9.99;
const evPct = +((winProb * odds - 1) * 100).toFixed(1);
const reasons = [];
let score = 50;
if (preScore >= 76) { score += 12; reasons.push(`赛前 V3 精选基因（${preScore}分，主盘 ${preLine} 球）`); }
else if (preScore >= 65) { score += 5; reasons.push(`赛前大球倾向中等（${preScore}分）`); }
else { score -= 6; reasons.push(`赛前大球基因偏弱（${preScore}分），需严格依赖场上火力`); }
if (projSot90 >= 9.5) { score += 18; reasons.push(`场上射正火力强劲（${min}' 已 ${sot} 射正，折合全场 ${projSot90.toFixed(1)} 次）`); }
else if (projSot90 >= 7) { score += 8; reasons.push(`场上射正节奏达标（${min}' 已 ${sot} 射正，${shots} 射门）`); }
else { score -= 18; reasons.push(`场上射正偏低（${min}' 仅 ${sot} 射正），谨防闷局`); }
if (tempo === "open") { score += 8; reasons.push("场面大开大合，防线转换漏洞多"); }
else if (tempo === "slow") { score -= 15; reasons.push("场面沉闷保守，双方进攻意愿不足"); }
else if (tempo === "red") { score += 7; reasons.push("场上出现红牌，少打多易打破平衡"); }
if (evPct >= 8 && odds >= 1.75) { score += 18; reasons.push(`实盘水位极具性价比（当前 @${odds.toFixed(2)} > 合理赔率 @${fairOdds}，正收益 +${evPct}%）`); }
else if (evPct >= 0 && odds >= 1.70) { score += 9; reasons.push(`实盘水位合理（@${odds.toFixed(2)}，预期收益 +${evPct}%）`); }
else if (odds < 1.65) { score -= 12; reasons.push(`当前水位偏低（@${odds.toFixed(2)}），盈亏比不足，建议等升水或降盘`); }
else { score -= 14; reasons.push(`当前盘口偏深/水位倒挂（合理赔率约 @${fairOdds}，当前仅 @${odds.toFixed(2)}）`); }
if (min >= 78 && needGoals > 0.75) { score -= 20; reasons.push(`剩余时间仅约 ${remMin}'，需再进 ${needGoals} 球难度较大`); }
score = Math.max(0, Math.min(99, Math.round(score)));
let verdict, badgeBg, borderCol, actionTip;
if (needGoals <= 0) {
verdict = "✅ 当前盘口已打出";
badgeBg = "linear-gradient(135deg,#10b981,#059669)";
borderCol = "#10b981";
actionTip = `当前已进 ${curGoals} 球，已超过所填盘口 ${line} 球，请调整为最新滚球盘口再评估。`;
} else if (score >= 76 && evPct >= 4 && odds >= 1.72) {
verdict = "🔥 强烈建议买入";
badgeBg = "linear-gradient(135deg,#f43f5e,#e11d48)";
borderCol = "#f43f5e";
actionTip = (min <= 32 && curGoals === 0 && m.ev?.htBreak?.isHtBreak)
? `建议买入：全场大 ${line} 球（@${odds.toFixed(2)}），或同步关注「上半场大 0.5 球」。`
: `建议买入：全场大 ${line} 球（@${odds.toFixed(2)}），场面火力与水位双达标。`;
} else if (score >= 64 && evPct >= -2 && odds >= 1.70) {
verdict = "✅ 可以轻仓介入";
badgeBg = "linear-gradient(135deg,#0d9488,#0284c7)";
borderCol = "#0d9488";
actionTip = `可轻仓介入全场大 ${line} 球（@${odds.toFixed(2)}），或再等 3–5 分钟水位升至 @${Math.max(1.85, fairOdds).toFixed(2)} 买入更佳。`;
} else if (score >= 50) {
verdict = "⏳ 暂缓观察 · 等升水/降盘";
badgeBg = "linear-gradient(135deg,#f59e0b,#d97706)";
borderCol = "#f59e0b";
actionTip = `暂不急于出手，建议等盘口降至 ${Math.max(0.5, line - 0.25)} 球或大球水位升至 @${Math.max(1.90, fairOdds).toFixed(2)} 以上再重新评估。`;
} else {
verdict = "🚫 放弃 · 不建议买入";
badgeBg = "linear-gradient(135deg,#64748b,#475569)";
borderCol = "#94a3b8";
actionTip = "场上进攻效率不足或盘口性价比偏低，建议直接放弃本场滚球。";
}
box.innerHTML = `
<div style="border-radius:12px;border:1.5px solid ${borderCol};background:var(--surface);padding:12px 14px;">
<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
<span style="padding:4px 12px;border-radius:999px;background:${badgeBg};color:#fff;font-weight:900;font-size:13.5px;">${verdict}</span>
<span class="num" style="font-weight:800;font-size:13px;color:var(--fg);">滚球评估 ${score} 分</span>
</div>
<div class="num" style="font-size:11.5px;color:var(--muted);">
剩余预期进球 <b>${lambdaRem}球</b> · 过盘率 <b>${(winProb*100).toFixed(0)}%</b> · 合理赔率 <b>@${fairOdds}</b>
</div>
</div>
<div style="margin-top:8px;font-size:12.5px;font-weight:700;color:var(--fg);">${actionTip}</div>
<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px;">
${reasons.map(r => `<span class="r-pill ${r.includes('偏低')||r.includes('沉闷')||r.includes('倒挂')||r.includes('难度')?'r-neg':'r-pos'}">${r}</span>`).join("")}
</div>
</div>
`;
};
window.syncInplayLiveStats = async function(idx) {
const m = ALL_BY_IDX[idx];
const btn = document.getElementById("inplaySyncBtn");
if (!m || !btn) return;
const slug = ESPN_LG_SLUGS[m.lg];
const eid = m.live?.eid;
if (!slug || !eid) {
btn.textContent = "⚠️ 暂无实时ID·请手动填";
setTimeout(() => { btn.textContent = "📡 同步赛中实时数据"; }, 2200);
return;
}
btn.disabled = true;
btn.textContent = "⏳ 拉取赛中数据...";
try {
const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/summary?event=${eid}`);
if (!r.ok) throw new Error("HTTP " + r.status);
const sj = await r.json();
const comp = sj.header?.competitions?.[0];
if (comp) {
const hm = (comp.competitors || []).find(x => x.homeAway === "home");
const aw = (comp.competitors || []).find(x => x.homeAway === "away");
if (hm?.score != null) document.getElementById("ipHg").value = Number(hm.score) || 0;
if (aw?.score != null) document.getElementById("ipAg").value = Number(aw.score) || 0;
const clk = String(comp.status?.displayClock || "").replace(/[^0-9]/g, "");
if (clk) document.getElementById("ipMin").value = Math.min(95, Math.max(1, Number(clk)));
}
const teamsBox = sj.boxscore?.teams || [];
let totShots = 0, totSot = 0, totCor = 0, totRed = 0, foundStat = false;
teamsBox.forEach(tb => {
(tb.statistics || []).forEach(st => {
const nm = String(st.name || "").toLowerCase();
const val = Number(st.displayValue || 0);
if (nm === "totalshots") { totShots += val; foundStat = true; }
else if (nm === "shotsontarget") { totSot += val; foundStat = true; }
else if (nm === "woncorners") { totCor += val; foundStat = true; }
else if (nm === "redcards") { totRed += val; }
});
});
if (foundStat) {
document.getElementById("ipShots").value = totShots;
document.getElementById("ipSot").value = totSot;
document.getElementById("ipCor").value = totCor;
if (totRed > 0) document.getElementById("ipTempo").value = "red";
}
evalInplayMatch(idx);
btn.textContent = "✅ 已同步实时数据";
} catch (e) {
btn.textContent = "⚠️ 暂未开赛或网络受限";
} finally {
btn.disabled = false;
setTimeout(() => { if (btn) btn.textContent = "📡 同步赛中实时数据"; }, 2600);
}
};
window.closeDetail = () => document.getElementById("detailModal").classList.remove("open");
document.getElementById("detailModal").addEventListener("click", e => { if (e.target.id === "detailModal") closeDetail(); });
window.applyLive = idx => {
const m = ALL_BY_IDX[idx]; if (!m) return;
const lo = parseFloat(document.getElementById("simO").value);
const lu = parseFloat(document.getElementById("simU").value);
if (!(lo > 1 && lu > 1)) return;
const pC = (1 / lo) / (1 / lo + 1 / lu);
m.liveO = lo; m.liveU = lu; m.dp = m.pO != null ? (pC - m.pO) : 0;
m.estLine = fairMainLine(pC); m.ev = evaluateMatch(m);
renderTodayKpis(); renderFixtures(); renderVerifyQuickRecs(); openDetail(idx);
};
window.resetLive = idx => {
const m = ALL_BY_IDX[idx]; if (!m) return;
m.liveO = null; m.liveU = null; m.dp = null;
if (m.pO != null) m.estLine = fairMainLine(m.pO);
m.ev = evaluateMatch(m);
renderTodayKpis(); renderFixtures(); renderVerifyQuickRecs(); openDetail(idx);
};
async function fetchOneEspnLive(m) {
if (!m.live || !m.live.slug || !m.live.eid) return false;
const u = `https://sports.core.api.espn.com/v2/sports/soccer/leagues/${m.live.slug}/events/${m.live.eid}/competitions/${m.live.eid}/odds`;
const res = await fetch(u);
if (!res.ok) return false;
const j = await res.json();
const gd = o => o ? (o.decimal ?? o.value ?? amerToDec(o.american)) : null;
for (const it of (j.items || [])) {
const pid = String(it.provider?.id || "");
if (pid === "100") {
const hO = it.homeTeamOdds?.open, hC = it.homeTeamOdds?.current;
const aO = it.awayTeamOdds?.open, aC = it.awayTeamOdds?.current;
const oG = it.open, cG = it.current;
m.live.dk = {
euO: [gd(hO?.moneyLine), gd(oG?.draw), gd(aO?.moneyLine)],
euC: [gd(hC?.moneyLine) ?? amerToDec(it.homeTeamOdds?.moneyLine), gd(cG?.draw) ?? amerToDec(it.drawOdds?.moneyLine), gd(aC?.moneyLine) ?? amerToDec(it.awayTeamOdds?.moneyLine)],
ahO: [gd(hO?.spread), parseNumLine(hO?.pointSpread?.alternateDisplayValue), gd(aO?.spread)],
ahC: [gd(hC?.spread) ?? amerToDec(it.homeTeamOdds?.spreadOdds), parseNumLine(hC?.pointSpread?.alternateDisplayValue) ?? parseNumLine(it.spread), gd(aC?.spread) ?? amerToDec(it.awayTeamOdds?.spreadOdds)],
ouO: [gd(oG?.over), parseNumLine(oG?.total?.alternateDisplayValue), gd(oG?.under)],
ouC: [gd(cG?.over) ?? amerToDec(it.overOdds), parseNumLine(cG?.total?.alternateDisplayValue) ?? parseNumLine(it.overUnder), gd(cG?.under) ?? amerToDec(it.underOdds)]
};
} else if (pid === "2000") {
const to = it.bettingOdds?.teamOdds || {};
m.live.b365 = {
euC: [
fracToDec(to.preMatchFullTimeResultHome?.value) ?? (it.homeTeamOdds?.odds?.value ? +Number(it.homeTeamOdds.odds.value).toFixed(2) : null),
fracToDec(to.preMatchFullTimeResultDraw?.value) ?? (it.drawOdds?.value ? +Number(it.drawOdds.value).toFixed(2) : null),
fracToDec(to.preMatchFullTimeResultAway?.value) ?? (it.awayTeamOdds?.odds?.value ? +Number(it.awayTeamOdds.odds.value).toFixed(2) : null)
],
ouC: [fracToDec(to.preMatchGoalLineOver?.value), parseNumLine(to.preMatchOverUnderHandicap?.value), fracToDec(to.preMatchGoalLineUnder?.value)]
};
}
}
const b3ou = m.live?.b365?.ouC;
const dkou = m.live?.dk?.ouC;
const live25 = (b3ou && b3ou[1] === 2.5 && b3ou[0] > 1 && b3ou[2] > 1)
? b3ou
: ((dkou && dkou[1] === 2.5 && dkou[0] > 1 && dkou[2] > 1) ? dkou : null);
if (m.liveO == null && live25 && m.pO != null) {
const pC = (1 / live25[0]) / (1 / live25[0] + 1 / live25[2]);
m.dp = pC - m.pO;
m.dpVerifiedAt = new Date().toTimeString().slice(0, 5);
if (!m.locked) m.estLine = fairMainLine(pC);
const freshEv = evaluateMatch(m);
if (m.locked) { ensurePickLocked(m); } else { m.ev = freshEv; ensurePickLocked(m); }
}
return true;
}
async function runPreMatch30mDpCheck() {
const nowMs = Date.now();
const due = FIXTURES.filter(m => {
if (m.done || m.postponed || !m.live || !m.live.slug || !m.live.eid) return false;
const koMs = new Date(`${m.bjDate}T${m.bjClock}:00+08:00`).getTime();
if (isNaN(koMs)) return false;
const diffMin = (koMs - nowMs) / 60000;
const need30m = (!m.dpVerified30m && diffMin > 5 && diffMin <= 30);
const need5m  = (!m.dpVerified5m  && diffMin > 0 && diffMin <= 5);
return need30m || need5m;
});
if (!due.length) return;
let updated = 0;
for (const m of due) {
const koMs = new Date(`${m.bjDate}T${m.bjClock}:00+08:00`).getTime();
const diffMin = (koMs - nowMs) / 60000;
if (diffMin <= 5) m.dpVerified5m = true;
else m.dpVerified30m = true;
try {
const ok = await fetchOneEspnLive(m);
if (ok && m.dp != null) updated++;
} catch (e) {}
}
if (updated > 0) {
renderTodayKpis(); renderFixtures(); refreshVerifyAll();
}
}
const ESPN_LG_SLUGS = {
"英超":"eng.1","西甲":"esp.1","意甲":"ita.1","德甲":"ger.1","法甲":"fra.1",
"荷甲":"ned.1","葡超":"por.1","土超":"tur.1","比甲":"bel.1","希超":"gre.1","苏超":"sco.1",
"挪超":"nor.1","瑞典超":"swe.1","芬兰超":"fin.1","荷乙":"ned.2","丹麦超":"den.1","奥甲":"aut.1",
"中超":"chn.1","日职联":"jpn.1","印尼超":"idn.1","澳超":"aus.1","墨超":"mex.1","美职联":"usa.1",
"德乙":"ger.2","英冠":"eng.2","法乙":"fra.2","意乙":"ita.2","西乙":"esp.2"
};
async function syncRollingWindowFromEspn(onProgress) {
rebuildRollingWindow(true);
const startYmd = YESTERDAY_BJ_ISO.replace(/-/g, "");
const endYmd = WEEK7_MAX_ISO.replace(/-/g, "");
const rangeParam = `${startYmd}-${endYmd}`;
const entries = Object.entries(ESPN_LG_SLUGS);
let addedFixtures = 0, settledCount = 0;
const existingCnKeys = new Set(ALL_WEEK7.map(x => `${x.lg}|${x.bjDate}|${cn(x.home)}|${cn(x.away)}`));
const byEid = {};
ALL_WEEK7.forEach(m => { if (m.live?.eid) byEid[String(m.live.eid)] = m; });
for (let i = 0; i < entries.length; i += 7) {
if (onProgress) onProgress(Math.min(i + 7, entries.length), entries.length);
const batch = entries.slice(i, i + 7);
await Promise.allSettled(batch.map(async ([lg, slug]) => {
try {
const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/scoreboard?dates=${rangeParam}`);
if (!r.ok) return;
const sj = await r.json();
for (const ev of (sj.events || [])) {
const eid = String(ev.id || "");
const c = (ev.competitions || [])[0];
if (!eid || !c) continue;
const hm = (c.competitors || []).find(x => x.homeAway === "home");
const aw = (c.competitors || []).find(x => x.homeAway === "away");
if (!hm || !aw) continue;
const hName = hm.team?.shortDisplayName || hm.team?.displayName || "";
const aName = aw.team?.shortDisplayName || aw.team?.displayName || "";
if (!hName || !aName) continue;
const dtUtc = new Date(ev.date || c.date);
if (isNaN(dtUtc.getTime())) continue;
const bjDt = new Date(dtUtc.getTime() + 8 * 3600 * 1000);
const bjDate = bjDt.toISOString().slice(0, 10);
const bjClock = bjDt.toISOString().slice(11, 16);
if (bjDate < YESTERDAY_BJ_ISO || bjDate > PLUS3_BJ_ISO) continue;
const stType = ev.status?.type || {};
const isDone = !!stType.completed;
const stName = String(stType.name || "").toUpperCase();
const hg = parseInt(hm.score, 10), ag = parseInt(aw.score, 10);
if (hm.team?.logo && !LOGO_MAP[hName]) LOGO_MAP[hName] = hm.team.logo;
if (aw.team?.logo && !LOGO_MAP[aName]) LOGO_MAP[aName] = aw.team.logo;
const hitM = byEid[eid];
if (hitM && !hitM.done) {
if (isDone && !isNaN(hg) && !isNaN(ag)) {
const ftStr = `${hg}-${ag}`;
hitM.done = true; hitM.postponed = false; hitM.ft = ftStr;
hitM.hg = hg; hitM.ag = ag; hitM.tot = hg + ag; hitM.over25 = hitM.tot >= 3;
if (hitM.estLine != null) hitM.mRes = ouScore(hitM.tot, hitM.estLine);
FT_RESULTS[hitM.bkKey] = ftStr; FT_LOCAL_CACHE[hitM.bkKey] = ftStr;
settledCount++;
} else if (/POSTPONED|CANCELED|CANCELLED|ABANDONED|SUSPENDED/.test(stName)) {
hitM.postponed = true; hitM.ft = "POSTPONED";
FT_RESULTS[hitM.bkKey] = "POSTPONED"; FT_LOCAL_CACHE[hitM.bkKey] = "POSTPONED";
}
}
const cnKey = `${lg}|${bjDate}|${cn(hName)}|${cn(aName)}`;
if (!existingCnKeys.has(cnKey)) {
existingCnKeys.add(cnKey);
const bkKey = `${lg}|${bjDate}|${hName}|${aName}`;
APP_DATA.next.push([lg, 0, bjDate, bjClock, hName, aName]);
if (!LIVE_MAP[bkKey]) LIVE_MAP[bkKey] = { slug, eid };
if (isDone && !isNaN(hg) && !isNaN(ag)) {
const ftStr = `${hg}-${ag}`;
FT_RESULTS[bkKey] = ftStr; FT_LOCAL_CACHE[bkKey] = ftStr;
}
addedFixtures++;
}
}
} catch (e) {}
}));
}
try { localStorage.setItem(FT_CACHE_KEY, JSON.stringify(FT_LOCAL_CACHE)); } catch (e) {}
if (addedFixtures > 0 || settledCount > 0) {
rebuildRollingWindow(true);
if (typeof runStrictRollingEval === "function") runStrictRollingEval();
initTodayPills(); renderTodayKpis(); renderFixtures(); refreshVerifyAll();
if (typeof renderStars === "function") renderStars();
}
return { addedFixtures, settledCount };
}
let _lastRollingBjDay = NOW_BJ_ISO;
function checkRollingDayChange() {
const latestDay = getNowBjIso();
if (latestDay !== _lastRollingBjDay) {
_lastRollingBjDay = latestDay;
rebuildRollingWindow(true);
if (typeof runStrictRollingEval === "function") runStrictRollingEval();
initTodayPills(); renderTodayKpis(); renderFixtures(); refreshVerifyAll();
if (typeof renderStars === "function") renderStars();
syncRollingWindowFromEspn().catch(() => {});
}
}
if (typeof setInterval === "function") {
setTimeout(runPreMatch30mDpCheck, 2500);
setInterval(() => {
checkRollingDayChange();
runPreMatch30mDpCheck();
}, 60000);
}
if (typeof document !== "undefined" && document.addEventListener) {
document.addEventListener("visibilitychange", () => {
if (!document.hidden) checkRollingDayChange();
});
}
window.refreshSingleLive = async (idx, btn) => {
const m = ALL_BY_IDX[idx]; if (!m) return;
if (btn) { btn.disabled = true; btn.textContent = "⏳ 拉取中..."; }
try {
await fetchOneEspnLive(m);
renderTodayKpis(); renderFixtures(); refreshVerifyAll(); openDetail(idx);
} catch (e) {
if (btn) { btn.disabled = false; btn.textContent = "⚠️ 联网失败"; }
}
};
document.getElementById("refreshLiveBtn").addEventListener("click", async function() {
const btn = this;
btn.disabled = true;
let scoreSettled = 0, oddsOk = 0, newAdded = 0;
btn.textContent = "⏳ 滚动更新28联赛赛程...";
try {
const rollRes = await syncRollingWindowFromEspn((done, tot) => {
btn.textContent = `⏳ 滚动同步 ${done}/${tot} 联赛...`;
});
scoreSettled += rollRes.settledCount;
newAdded += rollRes.addedFixtures;
} catch (e) {}
const pendingWithEid = FIXTURES.filter(m => !m.done && m.live && m.live.slug && m.live.eid);
const sbQueries = new Set();
pendingWithEid.forEach(m => {
const ymd = m.date.replace(/-/g, "");
sbQueries.add(`${m.live.slug}|${ymd}`);
});
const sbList = [...sbQueries];
const eidStatusMap = {};
if (sbList.length) {
btn.textContent = `⏳ 同步赛果 0/${sbList.length}...`;
await Promise.allSettled(sbList.map(async (q) => {
const [sl, ymd] = q.split("|");
const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${sl}/scoreboard?dates=${ymd}`);
if (!r.ok) return;
const sj = await r.json();
for (const ev of (sj.events || [])) {
const eid = String(ev.id || "");
const c = (ev.competitions || [])[0];
if (!eid || !c) continue;
const hm = (c.competitors || []).find(x => x.homeAway === "home");
const aw = (c.competitors || []).find(x => x.homeAway === "away");
const stType = ev.status?.type || {};
eidStatusMap[eid] = {
done: !!stType.completed,
st: String(stType.name || "").toUpperCase(),
hg: hm ? parseInt(hm.score, 10) : NaN,
ag: aw ? parseInt(aw.score, 10) : NaN
};
}
}));
pendingWithEid.forEach(m => {
const hit = eidStatusMap[String(m.live.eid)];
if (!hit) return;
if (hit.done && !isNaN(hit.hg) && !isNaN(hit.ag)) {
const ftStr = `${hit.hg}-${hit.ag}`;
m.done = true; m.postponed = false; m.ft = ftStr;
m.hg = hit.hg; m.ag = hit.ag; m.tot = hit.hg + hit.ag; m.over25 = m.tot >= 3;
if (m.estLine != null) m.mRes = ouScore(m.tot, m.estLine);
FT_RESULTS[m.bkKey] = ftStr;
FT_LOCAL_CACHE[m.bkKey] = ftStr;
if (APP_DATA.lockedArchive && APP_DATA.lockedArchive[m.bkKey]) APP_DATA.lockedArchive[m.bkKey].ft = ftStr;
scoreSettled++;
} else if (/POSTPONED|CANCELED|CANCELLED|ABANDONED|SUSPENDED/.test(hit.st)) {
m.postponed = true; m.ft = "POSTPONED";
FT_RESULTS[m.bkKey] = "POSTPONED";
FT_LOCAL_CACHE[m.bkKey] = "POSTPONED";
}
});
try { localStorage.setItem(FT_CACHE_KEY, JSON.stringify(FT_LOCAL_CACHE)); } catch (e) {}
}
const oddsTargets = TODAY_POOL.filter(m => !m.done && !m.postponed && m.live && m.live.eid);
for (let i = 0; i < oddsTargets.length; i += 8) {
btn.textContent = `⏳ 刷新盘口 ${Math.min(i+8, oddsTargets.length)}/${oddsTargets.length}`;
const batch = oddsTargets.slice(i, i + 8);
const rs = await Promise.allSettled(batch.map(fetchOneEspnLive));
oddsOk += rs.filter(r => r.status === "fulfilled" && r.value).length;
}
if (typeof runStrictRollingEval === "function") runStrictRollingEval();
initTodayPills(); renderTodayKpis(); renderFixtures(); refreshVerifyAll();
if (typeof renderStars === "function") renderStars();
const now = new Date();
const hmStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
btn.textContent = `✅ 已同步 (${newAdded ? `+${newAdded}新赛 · ` : ""}${scoreSettled ? `+${scoreSettled}完场 · ` : ""}即时${oddsOk}场 · ${hmStr})`;
btn.disabled = false;
});