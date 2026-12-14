function getLeagueRecTeams(lg) {
const activeSet = new Set((APP_DATA.standings?.[lg] || []).map(r => r[0]));
const allLg = TEAMS_LIST.filter(t => t.lg === lg);
const list = activeSet.size ? allLg.filter(t => activeSet.has(t.team)) : allLg;
const overRecs = [...list].sort((a, b) => {
const sa = (a.tag.includes("⭐⭐")?30:0) + (a.tag.includes("⭐")?15:0) + a.ov + (a.mWin - 50);
const sb = (b.tag.includes("⭐⭐")?30:0) + (b.tag.includes("⭐")?15:0) + b.ov + (b.mWin - 50);
return sb - sa;
}).filter(t => t.tag.includes("⭐") || t.ov >= 56).slice(0, 6);
const underRecs = [...list].sort((a, b) => {
const ua = (100 - a.ov) + (a.tag.includes("黑洞")?12:0) - (a.tag.includes("⭐")?15:0);
const ub = (100 - b.ov) + (b.tag.includes("黑洞")?12:0) - (b.tag.includes("⭐")?15:0);
return ub - ua;
}).filter(t => (100 - t.ov) >= 48 || t.tag.includes("黑洞") || t.hOv <= 42 || t.aOv <= 42).slice(0, 6);
return { overRecs, underRecs };
}
function formBadgesHtml(formStr) {
if (!formStr) return "-";
const map = { W: "胜", D: "平", L: "负" };
return formStr.split("").map(ch => `<span class="form-dot f-${ch}">${map[ch]||ch}</span>`).join("");
}
function fmtOverBadge(pct, prefix = "大") {
if (pct == null || isNaN(pct)) return "-";
const v = Number(pct);
if (v >= 70) return `<span class="pct-over-hot">🔥${prefix}${v}%</span>`;
if (v >= 65) return `<span class="pct-over-mid">${prefix}${v}%</span>`;
return `<span>${prefix}${v}%</span>`;
}
function fmtUnderBadge(pct, prefix = "小") {
if (pct == null || isNaN(pct)) return "-";
const v = Number(pct);
if (v >= 60) return `<span class="pct-under-hot">🧊${prefix}${v}%</span>`;
if (v >= 55) return `<span class="pct-under-mid">${prefix}${v}%</span>`;
return `<span>${prefix}${v}%</span>`;
}
const EXTRA_BENCH = {
"挪超": { ov25:61.4, mainLine:3.0, mWin:55.8, avgG:3.15 },
"荷乙": { ov25:61.4, mainLine:3.0, mWin:55.5, avgG:3.13 },
"丹麦超": { ov25:56.9, mainLine:2.75, mWin:54.2, avgG:2.95 },
"奥甲": { ov25:53.5, mainLine:2.75, mWin:52.1, avgG:2.79 }
};
const EXTRA_HANDBOOK = {
"挪超": { lvl:"S级大球主战场", pros:["5年1,190场大2.5高达61.4%（场均3.15球）","强队欧赔<1.55大球率72.5%"], cons:["低平赔≤3.30胶着局防闷"] },
"荷乙": { lvl:"S级大球主战场", pros:["5年1,693场大2.5高达61.4%（场均3.13球）","平手/平半对攻局火力充沛"], cons:["禁推小球，青年队波动偏大"] },
"丹麦超": { lvl:"A级优质大球", pros:["5年866场大2.5达56.9%（场均2.95球）","强队欧赔<1.55大球率63.5%"], cons:["低平赔胶着局偏闷（小球54%）"] },
"奥甲": { lvl:"B级均衡联赛", pros:["强队欧赔<1.55大球率60.6%","双队场均总进球≥3.0优先看大"], cons:["整体偏均衡，未纳入无脑大球核心池"] }
};
Object.keys(EXTRA_BENCH).forEach(k => { if (!APP_DATA.bench[k]) APP_DATA.bench[k] = EXTRA_BENCH[k]; });
Object.keys(EXTRA_HANDBOOK).forEach(k => { if (!HANDBOOK[k]) HANDBOOK[k] = EXTRA_HANDBOOK[k]; });
const FULL_28_HANDBOOK_PATCH = {
"澳超": { lvl:"🔥 高大球活跃联赛", pros:["本季2.5大球率达60.6%，攻防节奏快","阿德莱德联、珀斯光荣、悉尼FC、惠灵顿凤凰大球属性突出"], cons:["部分轮次主盘波动较大，注意赛前阵容"] },
"墨超": { lvl:"⭐ 强队/主客分化明显", pros:["蓝十字、帕丘卡、托卢卡、墨西哥美洲大球率较高","主场与客场大球分布分化清晰"], cons:["瓜达拉哈拉、普埃布拉、亚特兰特偏闷，大球需谨慎"] },
"印尼超": { lvl:"⭐ 临场与主客拆分", pros:["部分强弱对阵与主场高大球球队破门效率较高","可结合主客场2.5大球率与盘口水位筛选"], cons:["望加锡PSM等小球黑洞球队需规避"] },
"美职联": { lvl:"⭐⭐⭐ 高进球节奏联赛", pros:["场均进球与2.5大球率居前列，对攻空间大","迈阿密国际、芝加哥火焰、奥兰多城、堪萨斯城竞技大球火力旺"], cons:["休斯敦迪纳摩、西雅图海湾人相对偏稳"] },
"瑞典超": { lvl:"⭐ 重点盯星标队", pros:["AIK索尔纳、布洛马波卡纳、天狼星、奥尔格里特大球表现稳健","适合结合主客场拆分与大小球率筛选"], cons:["哥德堡盖斯等小球黑洞场次防闷平"] },
"芬兰超": { lvl:"🧊 偏稳/严选星标", pros:["HJK赫尔辛基、埃尔维斯、吉尼斯坦进球率相对更高","适合区分高产队与小球黑洞"], cons:["整体大球率偏低（约45%），多数球队偏小球，盲目追大易绿"] }
};
Object.keys(FULL_28_HANDBOOK_PATCH).forEach(k => {
if (!HANDBOOK[k]) HANDBOOK[k] = FULL_28_HANDBOOK_PATCH[k];
});
function renderLeagueLivePanel(lg) {
const lp = (window.LEAGUE_LIVE_PROFILES || {})[lg];
if (!lp) return "";
const bucketLabels = ["0-15'", "16-30'", "31-45+'", "46-60'", "61-75'", "76-90+'"];
const maxPct = Math.max(...(lp.bucketPct || [20]), 1);
const snapCols = ["10m", "15m", "20m", "25m", "30m"];
const snapNames = { "10m": "10分钟", "15m": "15分钟", "20m": "20分钟", "25m": "25分钟", "30m": "30分钟" };
const nodeItems = [
  { label: "半场降≤1.0", d: lp.htDrop10, unit: "半场≥1球" },
  { label: "半场1.0满水", d: lp.htFull10, unit: "半场≥1球" },
  { label: "半场降≤0.75", d: lp.htDrop075, unit: "半场≥1球" },
  { label: "半场0.75满水", d: lp.htFull075, unit: "半场≥1球" },
  { label: "全场2.5满水", d: lp.ftFull25, unit: "全场≥3球" },
  { label: "全场2.25满水", d: lp.ftFull225, unit: "全场≥2球" },
  { label: "全场2.0满水", d: lp.ftFull20, unit: "全场≥2球" }
].filter(x => x.d && x.d.n > 0);
return `
<div class="panel" style="margin-bottom:14px;border:1.5px solid color-mix(in srgb, #f59e0b 45%, var(--border));background:color-mix(in srgb, #fffbeb 35%, var(--card));">
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
<div>
<div style="font-weight:900;font-size:15.5px;color:#b45309;">⏱️ ${lg} · 滚球进球时间节点 · 0-0盘口赔率轨迹 · 精准时间推荐</div>
<div style="font-size:11.5px;color:var(--muted);">基于近一年 ${lp.n} 场实测：半场均球 <b>${lp.htAvg}</b>（≥1球 <b>${lp.ht1Pct}%</b>）· 全场均球 <b>${lp.ftAvg}</b>（≥3球 <b>${lp.ft3Pct}%</b>）· 首球中位数 半场<b>${lp.htFirstMed ?? '-'}'</b> / 全场<b>${lp.ftFirstMed ?? '-'}'</b></div>
</div>
<span class="star-chip chip-gold" style="font-size:11px;">高产峰：上 ${lp.htPeak} · 下 ${lp.shPeak}</span>
</div>
<div class="dual-rec-grid" style="margin-bottom:12px;">
<div style="background:var(--surface);border:1px solid #fdba74;border-radius:12px;padding:11px 13px;">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
<span style="font-weight:900;font-size:13.5px;color:#c2410c;">⚡ 上半场精准切入窗：${lp.htRecWin}</span>
<span class="star-chip" style="background:#ffedd5;color:#9a3412;font-size:10.5px;">${lp.htRecLine}</span>
</div>
<div style="font-size:11.5px;color:var(--fg);line-height:1.5;">${lp.htRecReason}</div>
<div style="margin-top:6px;font-size:11px;color:var(--muted);">🔥 <b>快热前30'球队</b>：${(lp.earlyTeams||[]).map(t=>`<span class="hb-tm-chip over" style="margin-right:3px;">${t.name} 前30'占${t.pct}%</span>`).join("")}</div>
</div>
<div style="background:var(--surface);border:1px solid #c4b5fd;border-radius:12px;padding:11px 13px;">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
<span style="font-weight:900;font-size:13.5px;color:#6d28d9;">🚀 下半场精准切入窗：${lp.shRecWin}</span>
<span class="star-chip" style="background:#ede9fe;color:#5b21b6;font-size:10.5px;">${lp.shRecLine}</span>
</div>
<div style="font-size:11.5px;color:var(--fg);line-height:1.5;">${lp.shRecReason}</div>
<div style="margin-top:6px;font-size:11px;color:var(--muted);">🚀 <b>末段发力(61-90+')球队</b>：${(lp.lateTeams||[]).map(t=>`<span class="hb-tm-chip over-hot" style="margin-right:3px;">${t.name} 末段占${t.pct}%</span>`).join("")}</div>
</div>
</div>
<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:12px;">
${bucketLabels.map((lbl, idx) => {
  const pct = (lp.bucketPct || [])[idx] ?? 0;
  const hit = (lp.bucketHitPct || [])[idx] ?? 0;
  const isHt = idx < 3;
  const barColor = isHt ? "#ea580c" : "#7c3aed";
  const w = Math.max(8, Math.round(pct / maxPct * 100));
  return `<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:8px 9px;">
    <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;color:${barColor};"><span>${lbl}</span><span>${pct}%</span></div>
    <div style="height:6px;background:var(--bg);border-radius:99px;margin:5px 0;overflow:hidden;"><div style="height:100%;width:${w}%;background:${barColor};border-radius:99px;"></div></div>
    <div style="font-size:10px;color:var(--muted);">场均出现 ${hit}%</div>
  </div>`;
}).join("")}
</div>
${(() => {
if (typeof TEAM_BUY_TAGS === "undefined") return "";
const entries = Object.entries(TEAM_BUY_TAGS).filter(([k]) => k.split("|")[1] === lg);
if (!entries.length) return "";
const seen = new Set();
const uniq = [];
for (const [k, v] of entries) {
  const [side, , tm] = k.split("|");
  const uid = side + "|" + tm + "|" + v.n + "|" + v.g20;
  if (seen.has(uid)) continue;
  seen.add(uid);
  uniq.push({ side, sc: side === "H" ? "主" : "客", tm, ...v });
}
const pickSeg = (code, field, minVal) => {
  const tagged = uniq.filter(x => (x.tags || []).some(t => t.c === code)).sort((a, b) => (b[field] || 0) - (a[field] || 0));
  if (tagged.length >= 3) return tagged.slice(0, 6);
  return uniq.slice().sort((a, b) => (b[field] || 0) - (a[field] || 0)).slice(0, 4);
};
const s20 = pickSeg("W20", "g20"), s30 = pickSeg("W30", "g30"), s60 = pickSeg("W60", "g60"), s75 = pickSeg("W75", "g75");
const renderRow = (title, color, bg, bd, items, field, pField) => `
  <div style="background:${bg};border:1px solid ${bd};border-radius:10px;padding:8px 10px;">
    <div style="font-weight:900;font-size:12px;color:${color};margin-bottom:5px;">${title}</div>
    <div style="display:flex;flex-wrap:wrap;gap:5px;">
      ${items.map(x => {
        const sub = pField && x[pField] != null ? ` · 0-0破${x[pField]}%` : "";
        return `<span style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#fff;border:1px solid ${bd};color:${color};" title="样本${x.n}场 · 强势/均势/受让分对阵详见卡片">[${x.sc}] ${x.tm} ${x[field]}%${sub}</span>`;
      }).join("")}
    </div>
  </div>`;
return `
<div style="margin-bottom:12px;padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;">
  <div style="font-weight:900;font-size:13px;color:#1e293b;margin-bottom:8px;">🏷️ ${lg} · 分主客场四段买入窗口榜（20'-30' / 30'-45' / 60'-75' / 75'-90'）</div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
    ${renderRow("⚡ 20'-30' 破蛋强队", "#b45309", "#fffbeb", "#fcd34d", s20, "g20", "p20")}
    ${renderRow("🎯 30'-45' 压哨强队", "#be123c", "#fff1f2", "#fda4af", s30, "g30", "p30")}
    ${renderRow("🔥 60'-75' 发力强队", "#6b21a8", "#faf5ff", "#d8b4fe", s60, "g60", null)}
    ${renderRow("⏱️ 75'-90' 绝杀强队", "#0369a1", "#f0f9ff", "#7dd3fc", s75, "g75", null)}
  </div>
</div>`;
})()}
<div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:11px;color:var(--primary);cursor:pointer;font-weight:700;" onclick="const b=this.nextElementSibling;const open=b.style.display!=='none';b.style.display=open?'none':'grid';this.querySelector('span:last-child').textContent=open?'展开 0-0 盘口赔率轨迹与满水节点明细 ▾':'收起 0-0 盘口赔率轨迹明细 ▴';">
<span>📉 0-0 半场盘口赔率轨迹 (${snapCols.length}个时间点) · 🎯 滚球降盘/满水节点 (${nodeItems.length}项)</span>
<span>展开 0-0 盘口赔率轨迹与满水节点明细 ▾</span>
</div>
<div style="display:none;grid-template-columns:1fr 1.35fr;gap:10px;margin-top:8px;" class="dual-rec-grid">
<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:9px 11px;">
<div style="font-weight:800;font-size:12px;margin-bottom:6px;color:var(--fg);">📉 0-0 半场各分钟盘口与赔率轨迹</div>
<table style="width:100%;font-size:11px;">
<thead><tr><th>时间点</th><th>主流/均口</th><th>大球均水</th><th>小球均水</th></tr></thead>
<tbody>
${snapCols.map(c => {
  const s = (lp.snaps || {})[c];
  if (!s) return `<tr><td>${snapNames[c]}</td><td colspan="3" style="color:var(--subtle)">-</td></tr>`;
  return `<tr><td style="font-weight:700">${snapNames[c]}</td><td class="num"><b>${s.modeLine}</b> <span style="color:var(--muted)">(${s.avgLine})</span></td><td class="num" style="color:#dc2626;font-weight:700">${s.over}</td><td class="num" style="color:#059669">${s.under}</td></tr>`;
}).join("")}
</tbody>
</table>
</div>
<div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:9px 11px;">
<div style="font-weight:800;font-size:12px;margin-bottom:6px;color:var(--fg);">🎯 0-0 滚球降盘/满水(≥0.95)节点与后续进球率</div>
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
${nodeItems.map(it => `<div style="border:1px solid var(--border);border-radius:8px;padding:6px 8px;background:var(--bg);">
  <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;"><span>${it.label}</span><span style="color:#b45309">${it.d.minMean}' (中位${it.d.minMed}')</span></div>
  <div style="font-size:10.5px;color:var(--muted);margin-top:2px;">水${it.d.water ?? '-'} · ${it.unit} <b style="color:${it.d.hitPct>=65?'#dc2626':'var(--fg)'}">${it.d.hitPct}%</b> (${it.d.n}场)</div>
</div>`).join("")}
</div>
</div>
</div>
</div>`;
}
function initHandbook() {
const activeLgSet = new Set(FIXTURES.map(x => x.lg));
const nextLgSet = new Set((APP_DATA.next || []).map(x => x[0]));
document.getElementById("hbGrid").innerHTML = APP_DATA.lgOrder.map(lg => {
const b = APP_DATA.bench[lg] || { ov25:54.0, mainLine:2.75, mWin:52.0 };
const h = HANDBOOK[lg] || { lvl:"拓展联赛", pros:["按5年实测特征动态校准"], cons:["严控临场升水与深盘"] };
const { overRecs } = getLeagueRecTeams(lg);
const hasMatch = activeLgSet.has(lg) || nextLgSet.has(lg);
const statusChip = !hasMatch
? `<span class="star-chip" style="background:#f3e2e0;color:var(--muted);border:1px solid var(--border);font-size:10.5px;">⏸️ 休赛期/收官归档</span>`
: (b.n && b.n < 100
? `<span class="star-chip chip-gold" style="font-size:10.5px;">📊 本季样本 ${b.n}场</span>`
: `<span class="star-chip chip-blue" style="font-size:11px;">查看积分榜 / 球队表 →</span>`);
const lgOvTag = b.ov25 >= 58 ? `<span class="pct-over-hot">🔥2.5大球 ${b.ov25}%</span>` : (b.ov25 < 50 ? `<span class="pct-under-hot">🧊偏小球(大${b.ov25}%)</span>` : `<b>2.5大球 ${b.ov25}%</b>`);
const lp = (window.LEAGUE_LIVE_PROFILES || {})[lg];
const liveChipHtml = lp ? `<div class="num" style="font-size:11px;background:color-mix(in srgb, #fffbeb 60%, var(--surface));border:1px solid #fde68a;border-radius:8px;padding:4px 8px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span>⏱️ <b style="color:#c2410c;">上 ${lp.htRecWin}</b> · <b style="color:#6d28d9;">下 ${lp.shRecWin}</b></span><span style="color:var(--muted);">0.75满水 ${lp.htFull075?.minMean ?? '-'}'(破蛋${lp.htFull075?.hitPct ?? '-'}%)</span></div>` : "";
return `<div class="hb-card ${!hasMatch?'is-offseason':''}" style="border-left:4px solid ${getLgColor(lg).fg};" onclick="openLeagueDetail('${lg}')">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<span style="font-size:16px;font-weight:800;display:inline-flex;align-items:center;gap:6px;"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${getLgColor(lg).fg};"></span><span style="color:${getLgColor(lg).fg};">${lg}</span><span style="font-size:12px;color:var(--amber);font-weight:700;">${h.lvl}</span></span>
${statusChip}
</div>
<div class="num" style="font-size:12px;color:var(--muted);display:flex;align-items:center;gap:8px;flex-wrap:wrap;">${lgOvTag}<span>· 主盘 <b>${b.mainLine}球</b> 赢 <b>${b.mWin}%</b></span>${b.liveRound ? `<span class="star-chip chip-green" style="font-size:10.5px;padding:1px 7px;">📡 实时第${b.liveRound}轮 · 场均${b.liveAvgG}球</span>` : ""}</div>
${liveChipHtml}
<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
<span style="font-size:11px;font-weight:800;color:#dc2626;">🔥高大球:</span>
${overRecs.slice(0,3).map(t => `<span class="hb-tm-chip ${t.ov>=70?'over-hot':'over'}">${t.cn} ${t.ov}%</span>`).join("") || '<span style="font-size:11px;color:var(--subtle)">严选临场</span>'}
</div>
</div>`;
}).join("");
}
window.closeLeagueDetail = () => {
curHbLg = null;
document.getElementById("hbDetail").classList.add("hidden");
document.getElementById("hbOverview").classList.remove("hidden");
};
window.setHbMode = mode => {
curHbMode = mode;
if (curHbLg) renderLeagueDetail(curHbLg);
};
window.openLeagueDetail = lg => {
curHbLg = lg; curHbMode = "ALL";
document.getElementById("hbOverview").classList.add("hidden");
document.getElementById("hbDetail").classList.remove("hidden");
renderLeagueDetail(lg);
window.scrollTo({ top: 0, behavior: "smooth" });
};
function renderLeagueDetail(lg) {
const b = APP_DATA.bench[lg] || { ov25: 54.0, mainLine: 2.75, mWin: 52.0, avgG: 2.75 };
const h = HANDBOOK[lg] || { lvl: "拓展联赛", pros: ["按5年实测特征动态校准"], cons: ["严控临场升水与深盘"] };
const { overRecs } = getLeagueRecTeams(lg);
const rawSt = (APP_DATA.standings && APP_DATA.standings[lg]) ? APP_DATA.standings[lg] : [];
let rows = [...rawSt];
if (curHbMode === "HOME") {
rows.sort((a,b) => (b[16]-a[16]) || ((b[14]-b[15])-(a[14]-a[15])) || (b[14]-a[14]));
} else if (curHbMode === "AWAY") {
rows.sort((a,b) => (b[24]-a[24]) || ((b[22]-b[23])-(a[22]-a[23])) || (b[22]-a[22]));
} else {
rows.sort((a,b) => a[1] - b[1]);
}
let tableHead = "", tableRows = "";
if (curHbMode === "ALL") {
tableHead = `<tr>
<th>排名</th><th>球队</th><th>赛</th><th>胜/平/负</th><th>进/失 (净胜)</th><th>积分</th>
<th>主场战绩 (胜-平-负 | 进:失 | 积 | 大2.5)</th>
<th>客场战绩 (胜-平-负 | 进:失 | 积 | 大2.5)</th>
<th>本季大2.5 / 小2.5</th><th>近5场</th>
</tr>`;
tableRows = rows.map((r, i) => {
const tInfo = TEAM_BY_KEY[lg+"|"+r[0]];
const gd = r[6] - r[7];
const tagBadge = tInfo?.tag ? `<span class="star-chip ${tInfo.tag.includes('黑洞')&&!tInfo.tag.includes('⭐')?'chip-red':'chip-gold'}" style="font-size:10px;padding:1px 5px;">${tInfo.tag.split('/')[0]}</span>` : "";
const underP = +(100 - r[9]).toFixed(1);
const hOvDisp = r[17] >= 65 ? fmtOverBadge(r[17]) : (r[17] <= 40 ? fmtUnderBadge(+(100-r[17]).toFixed(0), "小") : `<span style="color:var(--muted)">大${r[17]}%</span>`);
const aOvDisp = r[25] >= 65 ? fmtOverBadge(r[25]) : (r[25] <= 40 ? fmtUnderBadge(+(100-r[25]).toFixed(0), "小") : `<span style="color:var(--muted)">大${r[25]}%</span>`);
return `<tr>
<td class="num" style="font-weight:800;color:${r[1]<=4?'var(--primary)':(r[1]>=rows.length-2?'var(--danger)':'inherit')}">第${r[1]}名</td>
<td><span class="tm-cell">${crestHtml(r[0],"sm")}<span>${cn(r[0])}</span>${tagBadge}</span></td>
<td class="num">${r[2]}</td>
<td class="num">${r[3]}/${r[4]}/${r[5]}</td>
<td class="num">${r[6]}:${r[7]} (${gd>0?'+'+gd:gd})</td>
<td class="num" style="font-weight:900;font-size:14px;color:var(--accent)">${r[8]}</td>
<td class="num" style="font-size:11.5px;">${r[11]}胜${r[12]}平${r[13]}负 · ${r[14]}:${r[15]} · <b>${r[16]}分</b> · ${hOvDisp}</td>
<td class="num" style="font-size:11.5px;">${r[19]}胜${r[20]}平${r[21]}负 · ${r[22]}:${r[23]} · <b>${r[24]}分</b> · ${aOvDisp}</td>
<td class="num">${fmtOverBadge(r[9])} / ${fmtUnderBadge(underP)}</td>
<td>${formBadgesHtml(r[26])}</td>
</tr>`;
}).join("");
} else {
const isH = curHbMode === "HOME";
tableHead = `<tr>
<th>${isH?'主场排名':'客场排名'}</th><th>总排名</th><th>球队</th><th>${isH?'主场赛':'客场赛'}</th>
<th>胜</th><th>平</th><th>负</th><th>胜率</th><th>进:失 (净胜)</th><th>${isH?'主场积分':'客场积分'}</th>
<th>${isH?'主场大2.5%':'客场大2.5%'}</th><th>${isH?'主场小2.5%':'客场小2.5%'}</th><th>三季对应主盘赢%</th>
</tr>`;
tableRows = rows.map((r, i) => {
const p = isH ? r[10] : r[18], w = isH ? r[11] : r[19], d = isH ? r[12] : r[20], l = isH ? r[13] : r[21];
const gf = isH ? r[14] : r[22], ga = isH ? r[15] : r[23], pts = isH ? r[16] : r[24], ov = isH ? r[17] : r[25];
const gd = gf - ga, wp = p ? (100 * w / p).toFixed(0) : 0, un = +(100 - ov).toFixed(1);
const tInfo = TEAM_BY_KEY[lg+"|"+r[0]];
const histM = tInfo ? (isH ? tInfo.hMWin : tInfo.aMWin) : null;
return `<tr>
<td class="num" style="font-weight:800;color:${i<4?'var(--primary)':'inherit'}">第${i+1}名</td>
<td class="num" style="color:var(--muted)">总第${r[1]}</td>
<td><span class="tm-cell">${crestHtml(r[0],"sm")}<span>${cn(r[0])}</span></span></td>
<td class="num">${p}</td>
<td class="num" style="color:var(--primary);font-weight:700">${w}</td>
<td class="num">${d}</td>
<td class="num" style="color:var(--danger)">${l}</td>
<td class="num">${wp}%</td>
<td class="num">${gf}:${ga} (${gd>0?'+'+gd:gd})</td>
<td class="num" style="font-weight:900;font-size:14px;color:var(--accent)">${pts}</td>
<td class="num">${fmtOverBadge(ov, "")}</td>
<td class="num">${fmtUnderBadge(un, "")}</td>
<td class="num">${histM!=null ? histM+'%' : '-'}</td>
</tr>`;
}).join("");
}
document.getElementById("hbDetail").innerHTML = `
<div class="panel" style="margin-bottom:14px;">
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
<button class="icon-btn" onclick="closeLeagueDetail()">← 返回 28 联赛总览</button>
<span style="font-size:20px;font-weight:900;display:inline-flex;align-items:center;gap:8px;"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${getLgColor(lg).fg};"></span><span style="color:${getLgColor(lg).fg};">${lg}</span></span>
<span class="star-chip chip-gold">${h.lvl}</span>
<span class="num" style="font-size:12px;color:var(--muted);">三季 2.5大球 <b>${b.ov25}%</b> · 主盘 <b>${b.mainLine}球</b> 赢 <b>${b.mWin}%</b></span>
</div>
</div>
<div class="pill-row">
${APP_DATA.lgOrder.map(l => `<button class="pill ${l===lg?'active':''}" onclick="openLeagueDetail('${l}')">${l}</button>`).join("")}
</div>
</div>
${renderLeagueLivePanel(lg)}
<div class="dual-rec-grid">
<div class="panel" style="border:1.5px solid #ef4444;background:color-mix(in srgb, #fef2f2 45%, var(--card));">
<div style="font-weight:800;font-size:15px;color:#dc2626;margin-bottom:8px;">🔥 ${lg} · 高大球占比推荐（重点标红 · 按胜率排序）</div>
<div style="display:flex;flex-direction:column;gap:7px;">
${overRecs.map(t => {
const sideHint = t.tag.includes("⭐主场硬大球") && t.tag.includes("⭐客场硬大球") ? "主客双硬大" : (t.tag.includes("⭐主场硬大球") ? `主场优先 (主${t.hOv}%)` : (t.tag.includes("⭐客场硬大球") ? `客场优先 (客${t.aOv}%)` : `总大2.5 ${t.ov}%`));
return `<div class="mini-rec-item" style="cursor:default;border-color:#fca5a5;background:var(--surface);">
<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
${crestHtml(t.team,"sm")}<b>${t.cn}</b>
<span class="hb-tm-chip ${t.ov>=70?'over-hot':'over'}">${sideHint}</span>
</div>
<div class="num" style="font-size:11.5px;text-align:right;">
<div>${fmtOverBadge(t.ov, "总大")} · 主盘赢 <b>${t.mWin}%</b></div>
<div style="color:var(--muted);font-size:10.5px;margin-top:2px;">主 ${t.hOv}% / 客 ${t.aOv}%</div>
</div>
</div>`;
}).join("") || '<div style="color:var(--muted);font-size:12px;">该联赛无稳定高大球星标队，建议按临场硬策略筛选。</div>'}
</div>
</div>
</div>
<div class="panel" style="margin-bottom:14px;">
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
<div>
<div style="font-weight:800;font-size:15px;">🏆 ${lg} 2026-27 最新积分榜 & 主客场战绩（同步至最新完赛 · ${APP_DATA.liveUpdated || APP_DATA.gen || "2026-12"}）</div>
<div style="font-size:11.5px;color:var(--muted);">可切换查看总榜（含主客拆分）、纯主场战绩榜与纯客场战绩榜</div>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;">
<button class="pill ${curHbMode==='ALL'?'active':''}" onclick="setHbMode('ALL')">🏆 总积分榜（含主客）</button>
<button class="pill ${curHbMode==='HOME'?'active':''}" onclick="setHbMode('HOME')">🏠 主场战绩榜</button>
<button class="pill ${curHbMode==='AWAY'?'active':''}" onclick="setHbMode('AWAY')">✈️ 客场战绩榜</button>
</div>
</div>
<div class="table-wrap" style="box-shadow:none;">
<table>
<thead>${tableHead}</thead>
<tbody>${tableRows || '<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--muted)">暂无积分榜数据</td></tr>'}</tbody>
</table>
</div>
</div>
<div class="panel" style="margin-bottom:14px;">
<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
<div>
<div style="font-weight:800;font-size:15px;">⭐ ${lg} 全部球队 · 星标判定与半全场大小球数据</div>
<div style="font-size:11.5px;color:var(--muted);">已整合原「星标球队」数据：含全季 2.5 大球率、上下半场破门率及主客拆分</div>
</div>
<button class="icon-btn" style="font-size:11.5px;padding:4px 12px;" onclick="setLibSubView('TEAMS');setStarLg('${lg}');">展开全屏筛选对比 →</button>
</div>
<div class="table-wrap" style="box-shadow:none;">
<table class="compact-star-tbl">
<colgroup>
<col style="width:18%" />
<col style="width:18%" />
<col style="width:8%" />
<col style="width:10%" />
<col style="width:13%" />
<col style="width:10%" />
<col style="width:13%" />
<col style="width:10%" />
</colgroup>
<thead>
<tr>
<th>球队</th><th>星标判定</th><th>总2.5</th>
<th style="color:#c2410c;">⚡上半场%</th><th style="color:#c2410c;">⚡上(主/客)</th>
<th style="color:#6d28d9;">🚀下半场%</th><th style="color:#6d28d9;">🚀下(主/客)</th>
<th>主2.5 / 客2.5</th>
</tr>
</thead>
<tbody>
${(() => {
const TM_HALF = APP_DATA.tmHalfStats || {};
const lgTeams = TEAMS_LIST.filter(t => t.lg === lg).sort((a,b) => b.ov - a.ov);
return lgTeams.map(t => {
const isPureHole = t.tag.includes("黑洞") && !t.tag.includes("⭐");
const hs = TM_HALF[`${t.lg}|${t.team}`] || null;
const htAll = hs ? `<span class="num" style="font-weight:${hs[0]>=76?'900':'700'};color:${hs[0]>=76?'#ea580c':'inherit'}">${hs[0]}%</span>` : `<span style="color:var(--subtle)">-</span>`;
const htHA  = hs ? `<span class="num" style="font-size:11px;">主<b>${hs[1]}%</b> / 客<b>${hs[2]}%</b></span>` : `<span style="color:var(--subtle)">-</span>`;
const shAll = hs ? `<span class="num" style="font-weight:${hs[3]>=82?'900':'700'};color:${hs[3]>=82?'#7c3aed':'inherit'}">${hs[3]}%</span>` : `<span style="color:var(--subtle)">-</span>`;
const shHA  = hs ? `<span class="num" style="font-size:11px;">主<b>${hs[4]}%</b> / 客<b>${hs[5]}%</b></span>` : `<span style="color:var(--subtle)">-</span>`;
const tp = ((window.TEAM_TIME_PROFILES || {})[lg] || {})[t.cn];
const peakStr = typeof tp === "string" ? tp : tp?.peak;
const peakBadge = peakStr ? `<span class="star-chip" style="font-size:9.5px;padding:1px 5px;background:#fef3c7;color:#92400e;" title="球队进球最高产时段">🕒 ${peakStr}</span>` : "";
return `<tr class="${isPureHole?'row-danger':''}">
<td style="white-space:normal;"><span class="tm-cell tm-clickable" style="gap:5px;" title="点击查看 ${t.cn} 近期盘口、大小球与半全场记录" onclick="openTeamProfileModal('${t.lg}','${t.team.replace(/'/g,"\\'")}')">${crestHtml(t.team,"sm")}<span>${t.cn}</span>${peakBadge}</span></td>
<td style="white-space:normal;">${compactTagHtml(t.tag)}</td>
<td class="num" style="font-weight:800">${t.ov}%</td>
<td>${htAll}</td>
<td>${htHA}</td>
<td>${shAll}</td>
<td>${shHA}</td>
<td class="num"><b style="color:${t.hOv>=65?'var(--primary)':(t.hOv<=36?'var(--danger)':'inherit')}">${t.hOv}%</b> / <b style="color:${t.aOv>=65?'var(--primary)':(t.aOv<=36?'var(--danger)':'inherit')}">${t.aOv}%</b></td>
</tr>`;
}).join("") || '<tr><td colspan="8" style="text-align:center;padding:18px;color:var(--muted)">暂无该联赛球队统计</td></tr>';
})()}
</tbody>
</table>
</div>
</div>
<div class="dual-rec-grid">
<div class="panel">
<div style="font-weight:800;font-size:14px;color:var(--primary);margin-bottom:6px;">✅ ${lg} 核心双口径硬策略（按胜率从高到低）</div>
<ul class="hb-list">${h.pros.map(p=>`<li>${p}</li>`).join("")}</ul>
</div>
<div class="panel" style="background:var(--danger-bg);border-color:var(--danger-border);">
<div style="font-weight:800;font-size:14px;color:var(--danger);margin-bottom:6px;">🚫 ${lg} 重点避雷陷阱（大红警告）</div>
<ul class="hb-list" style="color:var(--danger);font-weight:700;">${h.cons.map(c=>`<li>${c}</li>`).join("")}</ul>
</div>
</div>
`;
}
let curLibSubView = "LEAGUES";
window.setLibSubView = function(mode) {
curLibSubView = mode;
const btnL = document.getElementById("libModeLeagues");
const btnT = document.getElementById("libModeTeams");
if (btnL) btnL.classList.toggle("active", mode === "LEAGUES");
if (btnT) btnT.classList.toggle("active", mode === "TEAMS");
if (mode === "TEAMS") {
document.getElementById("hbOverview").classList.add("hidden");
document.getElementById("hbDetail").classList.add("hidden");
document.getElementById("hbTeamsView").classList.remove("hidden");
renderStars();
} else {
curHbLg = null;
document.getElementById("hbTeamsView").classList.add("hidden");
document.getElementById("hbDetail").classList.add("hidden");
document.getElementById("hbOverview").classList.remove("hidden");
if (typeof initHandbook === "function") initHandbook();
}
};
window.handleLibQuickSearch = function(val) {
const q = (val || "").trim();
if (!q) {
if (curLibSubView === "TEAMS") {
document.getElementById("starSearch").value = "";
renderStars();
}
return;
}
const exactLg = APP_DATA.lgOrder.find(l => l.toLowerCase() === q.toLowerCase());
if (exactLg) {
setLibSubView("LEAGUES");
openLeagueDetail(exactLg);
return;
}
setLibSubView("TEAMS");
document.getElementById("starSearch").value = q;
renderStars();
};
const _origOpenLeagueDetail = window.openLeagueDetail;
window.openLeagueDetail = lg => {
curLibSubView = "LEAGUES";
const btnL = document.getElementById("libModeLeagues");
const btnT = document.getElementById("libModeTeams");
if (btnL) btnL.classList.add("active");
if (btnT) btnT.classList.remove("active");
document.getElementById("hbTeamsView")?.classList.add("hidden");
_origOpenLeagueDetail(lg);
};
window.openTeamProfileModal = function(lg, teamEn) {
const t = TEAM_BY_KEY[`${lg}|${teamEn}`];
const hs = (APP_DATA.tmHalfStats || {})[`${lg}|${teamEn}`] || null;
const stRow = ((APP_DATA.standings && APP_DATA.standings[lg]) || []).find(r => r[0] === teamEn);
const relFx = FIXTURES.filter(m => m.lg === lg && (m.home === teamEn || m.away === teamEn))
.sort((a, b) => (`${a.bjDate} ${a.bjClock}`).localeCompare(`${b.bjDate} ${b.bjClock}`));
const relNext = (APP_DATA.next || []).filter(r => r[0] === lg && (r[4] === teamEn || r[5] === teamEn)).slice().sort((a, b) => (`${a[2]} ${a[3]}`).localeCompare(`${b[2]} ${b[3]}`)).slice(0, 4);
const modal = document.getElementById("detailModal");
const box = document.getElementById("detailContent");
box.innerHTML = `
<div class="modal-head">
<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
${crestHtml(teamEn, "lg")}
<div>
<div style="font-size:19px;font-weight:900;">${cn(teamEn)} <span class="lg-badge" style="vertical-align:middle;margin-left:4px;" style="${lgBadgeStyle(lg)}">${lg}</span></div>
<div style="font-size:12px;color:var(--muted);margin-top:3px;">${teamEn} ${t?.tag ? `· ${t.tag}` : ""}</div>
</div>
</div>
<button class="close-btn" onclick="document.getElementById('detailModal').classList.remove('open')">✕</button>
</div>
<div class="kpi-grid" style="margin-top:14px;margin-bottom:12px;">
<div class="kpi-card kpi-rec" style="cursor:default;">
<div class="kpi-label"><span>全季 2.5 大球率</span></div>
<div class="kpi-val num">${t ? t.ov + "%" : "-"}</div>
<div class="kpi-sub num">主 ${t ? t.hOv + "%" : "-"} · 客 ${t ? t.aOv + "%" : "-"}</div>
</div>
<div class="kpi-card kpi-under" style="cursor:default;">
<div class="kpi-label"><span>⚡ 上半场破蛋率</span></div>
<div class="kpi-val num" style="color:#c2410c;">${hs ? hs[0] + "%" : "-"}</div>
<div class="kpi-sub num">${hs ? `主 ${hs[1]}% · 客 ${hs[2]}%` : "暂无半场统计"}</div>
</div>
<div class="kpi-card" style="cursor:default;">
<div class="kpi-label"><span>🚀 下半场进球率</span></div>
<div class="kpi-val num" style="color:#6d28d9;">${hs ? hs[3] + "%" : "-"}</div>
<div class="kpi-sub num">${hs ? `主 ${hs[4]}% · 客 ${hs[5]}%` : "暂无半场统计"}</div>
</div>
<div class="kpi-card" style="cursor:default;">
<div class="kpi-label"><span>本季积分与近5场</span></div>
<div class="kpi-val num">${stRow ? `第${stRow[1]}名` : "-"}</div>
<div class="kpi-sub">${stRow ? `${stRow[8]}分 · ${formBadgesHtml(stRow[26])}` : "暂无积分榜"}</div>
</div>
</div>
<div class="section-title">📅 本期赛程与盘口动态（共 ${relFx.length} 场）</div>
<div style="display:flex;flex-direction:column;gap:8px;">
${relFx.map(m => {
const isH = m.home === teamEn;
const side = isH ? "主" : "客";
const opp = isH ? m.awayCn : m.homeCn;
const stTxt = m.done
? `<span class="star-chip ${m.over25?'chip-red':'chip-green'} num">完赛 ${m.ft}${m.ht?` (半${m.ht})`:''}</span>`
: `<span class="star-chip chip-blue num">大2.5 @ ${fmtDec(m.bO)} · 主盘 ${m.estLine}</span>`;
return `<div class="mini-rec-item" onclick="openDetail(${m.idx})">
<div>
<span class="venue-tag ${isH?'venue-h':'venue-a'}">${side}</span>
<b style="margin-left:4px;">vs ${opp}</b>
<span class="num" style="font-size:11.5px;color:var(--muted);margin-left:8px;">${m.bjDate} ${m.bjTime}</span>
</div>
<div style="display:flex;align-items:center;gap:6px;">
${stTxt}
<span style="font-size:11px;color:var(--primary);font-weight:700;">详情 →</span>
</div>
</div>`;
}).join("") || '<div style="font-size:12px;color:var(--muted);padding:10px;">当前轮次暂无该队赛程</div>'}
</div>
${relNext.length ? `
<div class="section-title">🗓️ 未来赛程预告</div>
<div style="display:flex;flex-wrap:wrap;gap:7px;">
${relNext.map(r => `<span class="hb-tm-chip num">${r[2]} ${r[3]} · ${cn(r[4])} vs ${cn(r[5])}</span>`).join("")}
</div>
` : ""}
`;
modal.classList.add("open");
};
window.switchTab = function(tab) {
if (tab === "stars") {
switchTab("handbook");
setLibSubView("TEAMS");
return;
}
["today","verify","handbook","profile"].forEach(t => {
const el = document.getElementById("tab-" + t);
if (el) el.classList.toggle("hidden", t !== tab);
});
if (tab === "profile" && typeof window.renderProfileTab === "function") window.renderProfileTab();
document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
window.scrollTo({ top: 0, behavior: "smooth" });
};
document.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.getElementById("fxSearch").addEventListener("input", e => { curSearch = e.target.value.trim(); renderFixtures(); });
document.getElementById("tierFilter").addEventListener("change", e => {
curTier = e.target.value;
document.querySelectorAll("#todayQuickStrip .quick-chip").forEach(b => b.classList.toggle("active", b.dataset.qtier === curTier));
renderTodayKpis(); renderFixtures();
});
document.getElementById("fxSort").addEventListener("change", e => { curSort = e.target.value; renderFixtures(); });
document.getElementById("starSearch").addEventListener("input", renderStars);
document.getElementById("starTagFilter").addEventListener("change", renderStars);
document.getElementById("starSort").addEventListener("change", renderStars);
const HB_CACHE_KEY = "zqdg_hb_weekly_cache_v1";
function getLatestWeeklySlotBj() {
const nowBj = new Date(Date.now() + 8 * 3600 * 1000);
const dow = nowBj.getUTCDay(); // 0=周日, 1=周一...
const daysSinceMon = (dow + 6) % 7;
const monSlot = new Date(Date.UTC(nowBj.getUTCFullYear(), nowBj.getUTCMonth(), nowBj.getUTCDate() - daysSinceMon, 6, 0, 0));
if (nowBj.getTime() < monSlot.getTime()) {
monSlot.setUTCDate(monSlot.getUTCDate() - 7);
}
const nextSlot = new Date(monSlot.getTime() + 7 * 86400 * 1000);
const fmt = d => `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`;
return {
slotTs: monSlot.getTime() - 8 * 3600 * 1000,
nextStr: fmt(nextSlot)
};
}
function loadHandbookCache() {
try {
const raw = localStorage.getItem(HB_CACHE_KEY);
if (!raw) return null;
const obj = JSON.parse(raw);
if (obj && obj.standings) {
APP_DATA.standings = APP_DATA.standings || {};
Object.entries(obj.standings).forEach(([lg, rows]) => {
if (Array.isArray(rows) && rows.length) APP_DATA.standings[lg] = rows;
});
}
if (obj && obj.benchLive) {
Object.entries(obj.benchLive).forEach(([lg, info]) => {
if (APP_DATA.bench[lg]) {
APP_DATA.bench[lg].liveRound = info.liveRound;
APP_DATA.bench[lg].liveAvgG = info.liveAvgG;
}
});
}
return obj;
} catch (e) { return null; }
}
function updateHbSyncStatusText(cacheObj, customMsg) {
const el = document.getElementById("hbSyncStatus");
if (!el) return;
const { nextStr } = getLatestWeeklySlotBj();
if (customMsg) {
el.innerHTML = customMsg;
return;
}
if (cacheObj && cacheObj.ts) {
const d = new Date(cacheObj.ts + 8 * 3600 * 1000);
const tStr = `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`;
el.innerHTML = `✅ <b>实时数据已同步</b>（上次更新：京 ${tStr} · 已同步 ${cacheObj.okCount || 0}/28 联赛）｜📅 固定每周更新：下次 <b>${nextStr}</b> 自动刷新`;
} else {
el.innerHTML = `📅 定期更新机制：<b>每周一 06:00（北京时间）自动同步 28 大联赛实时积分榜</b> ｜下次自动更新：<b>${nextStr}</b>`;
}
}
function parseEspnStandingsRow(lg, entry, oldRowsMap) {
const tm = entry.team || {};
const rawName = tm.shortDisplayName || tm.displayName || tm.name || "";
if (!rawName) return null;
const stats = {};
(entry.stats || []).forEach(s => { stats[s.name] = s; });
const getN = (k, fb=0) => {
const v = stats[k]?.value;
return (v != null && !isNaN(v)) ? Number(v) : fb;
};
const rk = Math.round(getN("rank", 99));
const p = Math.round(getN("gamesPlayed", 0));
const w = Math.round(getN("wins", 0));
const d = Math.round(getN("ties", 0));
const l = Math.round(getN("losses", 0));
const gf = Math.round(getN("pointsFor", 0));
const ga = Math.round(getN("pointsAgainst", 0));
const pts = Math.round(getN("points", w * 3 + d));
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
let matchedOld = oldRowsMap[norm(rawName)] || oldRowsMap[norm(tm.displayName)] || oldRowsMap[norm(cn(rawName))];
const teamKey = matchedOld ? matchedOld[0] : rawName;
if (tm.logos && tm.logos[0]?.href && !APP_DATA.logos[teamKey]) {
APP_DATA.logos[teamKey] = tm.logos[0].href;
}
const parseRec = str => {
const m = String(str || "").match(/(\d+)-(\d+)-(\d+)/);
return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};
const hRec = parseRec(stats["home"]?.displayValue || stats["Home"]?.displayValue);
const aRec = parseRec(stats["away"]?.displayValue || stats["Away"]?.displayValue);
const hp = hRec ? (hRec[0] + hRec[1] + hRec[2]) : (matchedOld ? matchedOld[10] : Math.ceil(p / 2));
const hw = hRec ? hRec[0] : (matchedOld ? matchedOld[11] : 0);
const hd = hRec ? hRec[1] : (matchedOld ? matchedOld[12] : 0);
const hl = hRec ? hRec[2] : (matchedOld ? matchedOld[13] : 0);
const hpts = hw * 3 + hd;
const ap = aRec ? (aRec[0] + aRec[1] + aRec[2]) : (matchedOld ? matchedOld[18] : Math.floor(p / 2));
const aw = aRec ? aRec[0] : (matchedOld ? matchedOld[19] : 0);
const ad = aRec ? aRec[1] : (matchedOld ? matchedOld[20] : 0);
const al = aRec ? aRec[2] : (matchedOld ? matchedOld[21] : 0);
const apts = aw * 3 + ad;
const hgf = matchedOld ? matchedOld[14] : Math.round(gf / 2);
const hga = matchedOld ? matchedOld[15] : Math.round(ga / 2);
const agf = matchedOld ? matchedOld[22] : (gf - hgf);
const aga = matchedOld ? matchedOld[23] : (ga - hga);
const ovPct = matchedOld ? matchedOld[9] : (p > 0 ? Math.min(90, Math.max(20, Math.round(((gf + ga) / p) * 19))) : 50);
const hovPct = matchedOld ? matchedOld[17] : ovPct;
const aovPct = matchedOld ? matchedOld[25] : ovPct;
const form5 = matchedOld ? matchedOld[26] : "";
return [teamKey, rk, p, w, d, l, gf, ga, pts, ovPct, hp, hw, hd, hl, hgf, hga, hpts, hovPct, ap, aw, ad, al, agf, aga, apts, aovPct, form5];
}
window.syncHandbookStandingsFromEspn = async function(isManual = false) {
const btn = document.getElementById("hbSyncBtn");
if (btn) { btn.disabled = true; btn.textContent = "⏳ 正在同步 28 大联赛实时数据..."; }
const entries = Object.entries(ESPN_LG_SLUGS);
let okCount = 0;
const newStandings = {};
const benchLive = {};
APP_DATA.standings = APP_DATA.standings || {};
for (let i = 0; i < entries.length; i += 7) {
if (btn) btn.textContent = `⏳ 实时同步中 ${Math.min(i + 7, entries.length)}/${entries.length}...`;
const batch = entries.slice(i, i + 7);
await Promise.allSettled(batch.map(async ([lg, slug]) => {
try {
const res = await fetch(`https://site.web.api.espn.com/apis/v2/sports/soccer/${slug}/standings`);
if (!res.ok) return;
const data = await res.json();
const rawEntries = [];
if (Array.isArray(data.children)) {
data.children.forEach(ch => {
(ch.standings?.entries || []).forEach(e => rawEntries.push(e));
});
} else if (data.standings?.entries) {
data.standings.entries.forEach(e => rawEntries.push(e));
}
if (!rawEntries.length) return;
const oldRows = APP_DATA.standings[lg] || [];
const oldMap = {};
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
oldRows.forEach(r => {
oldMap[norm(r[0])] = r;
oldMap[norm(cn(r[0]))] = r;
});
const parsed = rawEntries.map(e => parseEspnStandingsRow(lg, e, oldMap)).filter(Boolean);
if (!parsed.length) return;
parsed.sort((a, b) => (a[1] - b[1]) || (b[8] - a[8]));
parsed.forEach((r, idx) => { r[1] = idx + 1; });
APP_DATA.standings[lg] = parsed;
newStandings[lg] = parsed;
const totalP = parsed.reduce((s, r) => s + r[2], 0);
const totalG = parsed.reduce((s, r) => s + r[6], 0);
const maxP = Math.max(...parsed.map(r => r[2]));
if (totalP > 0) {
const avgG = Number(((totalG * 2) / totalP).toFixed(2));
benchLive[lg] = { liveRound: maxP, liveAvgG: avgG };
if (APP_DATA.bench[lg]) {
APP_DATA.bench[lg].liveRound = maxP;
APP_DATA.bench[lg].liveAvgG = avgG;
}
}
okCount++;
} catch (e) {}
}));
}
const cacheObj = { ts: Date.now(), okCount, standings: newStandings, benchLive };
if (okCount > 0) {
try { localStorage.setItem(HB_CACHE_KEY, JSON.stringify(cacheObj)); } catch (e) {}
initHandbook();
if (curHbLg) renderLeagueDetail(curHbLg);
updateHbSyncStatusText(cacheObj);
} else {
updateHbSyncStatusText(loadHandbookCache(), isManual ? "⚠️ 联网同步失败（请检查网络环境或稍后重试），当前展示本地基准数据" : null);
}
if (btn) {
btn.disabled = false;
btn.textContent = okCount > 0 ? `✅ 已同步 ${okCount} 联赛 · 再次刷新` : "🔄 重试同步 28 联赛实时数据";
}
};
function checkWeeklyHandbookAutoSync() {
const cacheObj = loadHandbookCache();
updateHbSyncStatusText(cacheObj);
const { slotTs } = getLatestWeeklySlotBj();
if (!cacheObj || !cacheObj.ts || cacheObj.ts < slotTs) {
syncHandbookStandingsFromEspn(false);
}
}