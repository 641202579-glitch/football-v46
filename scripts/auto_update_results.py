# -*- coding: utf-8 -*-
"""
GitHub Actions 全自动更新脚本（完赛赛果 + 未来7天新赛程与即时赔率）：
1. 从 ESPN Scoreboard API 与 Titan007 Over_YYYYMMDD.htm 拉取近 4 日已完赛场次的
   全场比分 (ftResults) 与半场比分 (htResults)。
2. 从 ESPN Scoreboard API 拉取未来 7 天（含 43 个已接入联赛：匈甲/亚冠/智利甲等）
   的新赛程与 DraftKings 初/即时赔率，写入 APP_DATA.next 与 APP_DATA.live。
"""
import concurrent.futures
import datetime
import json
import os
import re
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML_PATH = os.path.join(ROOT, "index.html")


def norm(s: str) -> str:
    s = (s or "").lower().strip()
    s = re.sub(r"\b(fc|cf|sc|ac|as|us|rc|cd|ud|sd|fk|sk|bk|if|ik|nk|hnk|afc|bfc|sfc|vfl|vfb|tsv|sv|bv|fsv|tsg|rcd|ssc|acf|ogc|osc|aj|ca|cs)\b", " ", s)
    s = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", s)
    return s


def am_to_dec(s):
    if s is None:
        return None
    st = str(s).strip().upper()
    if st in ("EVEN", "PK"):
        return 2.0
    try:
        v = float(st)
    except Exception:
        return None
    if v > 0:
        return round(1 + v / 100, 2)
    if v < 0:
        return round(1 + 100 / abs(v), 2)
    return None


def parse_dk_odds(comp):
    odds_arr = comp.get("odds") or []
    if not odds_arr:
        return None
    o = odds_arr[0]
    dk = {}
    ml = o.get("moneyline") or {}
    if ml:
        hO, dO, aO = am_to_dec((ml.get("home") or {}).get("open", {}).get("odds")), am_to_dec((ml.get("draw") or {}).get("open", {}).get("odds")), am_to_dec((ml.get("away") or {}).get("open", {}).get("odds"))
        hC, dC, aC = am_to_dec((ml.get("home") or {}).get("close", {}).get("odds")), am_to_dec((ml.get("draw") or {}).get("close", {}).get("odds")), am_to_dec((ml.get("away") or {}).get("close", {}).get("odds"))
        if hO and dO and aO:
            dk["euO"] = [hO, dO, aO]
        if hC and dC and aC:
            dk["euC"] = [hC, dC, aC]
    sp = o.get("pointSpread") or {}
    if sp:
        hO, aO = am_to_dec((sp.get("home") or {}).get("open", {}).get("odds")), am_to_dec((sp.get("away") or {}).get("open", {}).get("odds"))
        hC, aC = am_to_dec((sp.get("home") or {}).get("close", {}).get("odds")), am_to_dec((sp.get("away") or {}).get("close", {}).get("odds"))
        try:
            lO = float(str((sp.get("home") or {}).get("open", {}).get("line", "")))
        except Exception:
            lO = None
        try:
            lC = float(str((sp.get("home") or {}).get("close", {}).get("line", "")))
        except Exception:
            lC = None
        if hO and aO and lO is not None:
            dk["ahO"] = [hO, lO, aO]
        if hC and aC and lC is not None:
            dk["ahC"] = [hC, lC, aC]
    tot = o.get("total") or {}
    if tot:
        ovO, unO = am_to_dec((tot.get("over") or {}).get("open", {}).get("odds")), am_to_dec((tot.get("under") or {}).get("open", {}).get("odds"))
        ovC, unC = am_to_dec((tot.get("over") or {}).get("close", {}).get("odds")), am_to_dec((tot.get("under") or {}).get("close", {}).get("odds"))
        def grab_line(s):
            m = re.search(r"[-+]?\d+(?:\.\d+)?", str(s or ""))
            return float(m.group(0)) if m else None
        tlO = grab_line((tot.get("over") or {}).get("open", {}).get("line"))
        tlC = grab_line((tot.get("over") or {}).get("close", {}).get("line"))
        if ovO and unO and tlO is not None:
            dk["ouO"] = [ovO, tlO, unO]
        if ovC and unC and tlC is not None:
            dk["ouC"] = [ovC, tlC, unC]
    return dk if dk else None


HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9",
}


def fetch_espn_scores(slug: str, date_range: str):
    out = []
    seen_eids = set()
    if "-" in date_range:
        s_str, e_str = date_range.split("-", 1)
        d_cur = datetime.datetime.strptime(s_str, "%Y%m%d").date()
        d_end = datetime.datetime.strptime(e_str, "%Y%m%d").date()
        days = []
        while d_cur <= d_end:
            days.append(d_cur.strftime("%Y%m%d"))
            d_cur += datetime.timedelta(days=1)
    else:
        days = [date_range]

    for day in days:
        url = f"https://site.api.espn.com/apis/site/v2/sports/soccer/{slug}/scoreboard?dates={day}&limit=100"
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            j = json.loads(urllib.request.urlopen(req, timeout=12).read().decode("utf-8"))
            for ev in j.get("events", []):
                eid = str(ev.get("id") or "")
                if eid and eid in seen_eids:
                    continue
                if eid:
                    seen_eids.add(eid)
                comp = (ev.get("competitions") or [{}])[0]
                st = (comp.get("status") or {}).get("type") or {}
                completed = bool(st.get("completed"))
                dt_utc = ev.get("date", "")
                try:
                    dt_obj = datetime.datetime.fromisoformat(dt_utc.replace("Z", "+00:00")) + datetime.timedelta(hours=8)
                    bj_date = dt_obj.strftime("%Y-%m-%d")
                    bj_time = dt_obj.strftime("%H:%M")
                except Exception:
                    bj_date, bj_time = dt_utc[:10], "00:00"

                comps = comp.get("competitors") or []
                if len(comps) != 2:
                    continue
                home_c = next((c for c in comps if c.get("homeAway") == "home"), comps[0])
                away_c = next((c for c in comps if c.get("homeAway") == "away"), comps[1])
                h_disp = home_c.get("team", {}).get("shortDisplayName") or home_c.get("team", {}).get("displayName", "")
                a_disp = away_c.get("team", {}).get("shortDisplayName") or away_c.get("team", {}).get("displayName", "")
                h_names = [home_c.get("team", {}).get("displayName", ""), home_c.get("team", {}).get("shortDisplayName", ""), home_c.get("team", {}).get("name", "")]
                a_names = [away_c.get("team", {}).get("displayName", ""), away_c.get("team", {}).get("shortDisplayName", ""), away_c.get("team", {}).get("name", "")]

                ft_str, ht_str, timeline = None, None, []
                if completed:
                    ft_str = f"{home_c.get('score')}-{away_c.get('score')}"
                    dets = comp.get("details") or []
                    h_id, a_id = home_c.get("id"), away_c.get("id")
                    hh, ha, has_det = 0, 0, False
                    for d in dets:
                        if d.get("scoringPlay"):
                            has_det = True
                            clk = (d.get("clock") or {}).get("value", 9999)
                            disp = str((d.get("clock") or {}).get("displayValue", "")).strip()
                            tid = (d.get("team") or {}).get("id")
                            side = "h" if tid == h_id else ("a" if tid == a_id else "")
                            ath = (d.get("athletesInvolved") or [{}])[0]
                            pname = ath.get("shortName") or ath.get("displayName") or ""
                            gtype = ""
                            if d.get("penaltyKick"):
                                gtype = "pen"
                            elif d.get("ownGoal"):
                                gtype = "og"
                            if side:
                                item = {"m": disp or f"{int(clk // 60)}'", "s": side}
                                if pname:
                                    item["p"] = pname
                                if gtype:
                                    item["t"] = gtype
                                timeline.append((clk, item))
                            if clk <= 2700 or disp.startswith("45'"):
                                if tid == h_id:
                                    hh += 1
                                elif tid == a_id:
                                    ha += 1
                    timeline.sort(key=lambda x: x[0])
                    timeline = [x[1] for x in timeline]
                    hls = home_c.get("linescores") or []
                    als = away_c.get("linescores") or []
                    if hls and als and hls[0].get("value") is not None and als[0].get("value") is not None:
                        ht_str = f"{int(hls[0]['value'])}-{int(als[0]['value'])}"
                    elif has_det or ft_str == "0-0":
                        ht_str = f"{hh}-{ha}"

                try:
                    dk = parse_dk_odds(comp)
                except Exception:
                    dk = None
                out.append({
                    "eid": eid, "slug": slug, "completed": completed,
                    "bj_date": bj_date, "bj_time": bj_time,
                    "h_disp": h_disp, "a_disp": a_disp,
                    "h_names": h_names, "a_names": a_names,
                    "ft": ft_str, "ht": ht_str, "timeline": timeline, "dk": dk,
                })
        except Exception:
            pass
    return out


def fetch_titan_over(ymd: str):
    out = []
    url = f"https://bf.titan007.com/football/Over_{ymd}.htm"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        raw = urllib.request.urlopen(req, timeout=12).read()
        html = raw.decode("gbk", "ignore")
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, flags=re.S | re.I):
            tds = [re.sub(r"<[^>]+>", "", td).strip() for td in re.findall(r"<td[^>]*>(.*?)</td>", tr, flags=re.S | re.I)]
            if len(tds) >= 8:
                ft_m, ht_m = None, None
                for cell in tds:
                    if re.fullmatch(r"\d+\s*-\s*\d+", cell):
                        if ft_m is None:
                            ft_m = cell.replace(" ", "")
                        elif ht_m is None:
                            ht_m = cell.replace(" ", "")
                if ft_m:
                    out.append((ymd, tds, ft_m, ht_m))
    except Exception:
        pass
    return out


def main():
    with open(HTML_PATH, encoding="utf-8") as f:
        html = f.read()

    m = re.search(r"(const APP_DATA = )(\{.*?\})(;)", html)
    app = json.loads(m.group(2))
    m_espn = re.search(r"const ESPN_LG_SLUGS = (\{.*?\});", html, flags=re.S)
    espn_slugs = json.loads(m_espn.group(1))

    bj_now = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)
    bj_today = bj_now.strftime("%Y-%m-%d")
    bj_min_keep = (bj_now - datetime.timedelta(days=10)).strftime("%Y-%m-%d")
    bj_max_next = (bj_now + datetime.timedelta(days=7)).strftime("%Y-%m-%d")
    date_range = f"{(bj_now - datetime.timedelta(days=6)).strftime('%Y%m%d')}-{(bj_now + datetime.timedelta(days=7)).strftime('%Y%m%d')}"
    ymds = [(bj_now - datetime.timedelta(days=i)).strftime("%Y%m%d") for i in range(4)]

    ft_res = app.get("ftResults", {})
    ht_res = app.get("htResults", {})
    gt_res = app.get("goalTimeline", {})
    cn_map = app.get("cn", {})
    live_map = app.get("live", {})
    nxt = app.get("next", [])

    # Fetch ESPN window (-4d ~ +7d) for ALL 43 ESPN leagues
    espn_by_lg = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        futs = {ex.submit(fetch_espn_scores, slug, date_range): lg for lg, slug in espn_slugs.items()}
        for fut in concurrent.futures.as_completed(futs):
            espn_by_lg[futs[fut]] = fut.result()

    # 1. Sync upcoming fixtures (bj_today ~ +7d) into next & live
    existing_next_keys = {(r[0], r[2], norm(r[4]), norm(r[5])) for r in nxt}
    existing_fx_keys = {(r[0], r[1], norm(r[5]), norm(r[6])) for r in app.get("fx", [])}
    added_next = 0
    updated_live = 0

    for lg, events in espn_by_lg.items():
        for ev in events:
            if ev["bj_date"] < bj_today or ev["bj_date"] > bj_max_next:
                continue
            if not ev["h_disp"] or not ev["a_disp"]:
                continue
            bk_key = f"{lg}|{ev['bj_date']}|{ev['h_disp']}|{ev['a_disp']}"
            n_key = (lg, ev["bj_date"], norm(ev["h_disp"]), norm(ev["a_disp"]))
            if n_key not in existing_next_keys and n_key not in existing_fx_keys:
                nxt.append([lg, 0, ev["bj_date"], ev["bj_time"], ev["h_disp"], ev["a_disp"], ev["bj_date"]])
                existing_next_keys.add(n_key)
                added_next += 1
            if ev["eid"] and (ev["dk"] or bk_key not in live_map):
                cur = live_map.get(bk_key) or {"slug": ev["slug"], "eid": ev["eid"], "b365": None}
                if ev["dk"]:
                    cur["dk"] = ev["dk"]
                live_map[bk_key] = cur
                updated_live += 1

    cn_to_en = {}
    for en_k, cn_v in cn_map.items():
        if cn_v:
            cn_to_en.setdefault(cn_v, set()).add(norm(en_k))

    # 1.5 Bind ESPN eid & dk odds to existing fx/next rows (including Chinese-named fixtures)
    all_sched = []
    for row in app.get("fx", []):
        all_sched.append((row[0], row[1], row[5], row[6]))
    for row in nxt:
        all_sched.append((row[0], row[2], row[4], row[5]))
    for lg, dt, h, a in all_sched:
        if dt < bj_today:
            continue
        bk_key = f"{lg}|{dt}|{h}|{a}"
        if (live_map.get(bk_key) or {}).get("eid") and (live_map.get(bk_key) or {}).get("dk"):
            continue
        h_cn, a_cn = cn_map.get(h, h), cn_map.get(a, a)
        nh, na = norm(h), norm(a)
        nh_cands = {nh} | cn_to_en.get(h, set()) | cn_to_en.get(h_cn, set())
        na_cands = {na} | cn_to_en.get(a, set()) | cn_to_en.get(a_cn, set())
        nh_cands.discard("")
        na_cands.discard("")
        for ev in espn_by_lg.get(lg, []):
            if not ev.get("eid"):
                continue
            if abs((datetime.date.fromisoformat(ev["bj_date"]) - datetime.date.fromisoformat(dt)).days) > 1:
                continue
            hn_set = {norm(x) for x in ev["h_names"] if x}
            an_set = {norm(x) for x in ev["a_names"] if x}
            h_ok = any(c in hn_set or any(c in x or x in c for x in hn_set if len(x) >= 4 and len(c) >= 4) for c in nh_cands)
            a_ok = any(c in an_set or any(c in x or x in c for x in an_set if len(x) >= 4 and len(c) >= 4) for c in na_cands)
            if h_ok and a_ok:
                cur = live_map.get(bk_key) or {"slug": ev["slug"], "eid": ev["eid"], "b365": None}
                if not cur.get("eid"):
                    cur["eid"] = ev["eid"]
                if not cur.get("slug"):
                    cur["slug"] = ev["slug"]
                if ev.get("dk"):
                    cur["dk"] = ev["dk"]
                live_map[bk_key] = cur
                updated_live += 1
                break

    # Trim stale next older than 10 days
    nxt = [r for r in nxt if r[2] >= bj_min_keep]

    # 2. Settle finished FT, HT scores & goal timelines
    pending = []
    seen = set()
    for row in app.get("fx", []):
        lg, dt, tm, h, a = row[0], row[1], row[2], row[5], row[6]
        if dt <= bj_today:
            k = f"{lg}|{dt}|{h}|{a}"
            if (k not in ft_res or k not in gt_res) and k not in seen:
                seen.add(k)
                pending.append((lg, dt, h, a, k))
    for row in nxt:
        lg, dt, tm, h, a = row[0], row[2], row[3], row[4], row[5]
        if dt <= bj_today:
            k = f"{lg}|{dt}|{h}|{a}"
            if (k not in ft_res or k not in gt_res) and k not in seen:
                seen.add(k)
                pending.append((lg, dt, h, a, k))

    titan_rows = []
    if pending:
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
            for res in ex.map(fetch_titan_over, ymds):
                titan_rows.extend(res)

    updated_scores = 0
    for lg, dt, h, a, k in pending:
        h_cn, a_cn = cn_map.get(h, h), cn_map.get(a, a)
        nh, na, nh_cn, na_cn = norm(h), norm(a), norm(h_cn), norm(a_cn)
        nh_cands = {nh} | cn_to_en.get(h, set()) | cn_to_en.get(h_cn, set())
        na_cands = {na} | cn_to_en.get(a, set()) | cn_to_en.get(a_cn, set())
        nh_cands.discard("")
        na_cands.discard("")
        matched_ft, matched_ht, matched_tl = None, None, None

        for ev in espn_by_lg.get(lg, []):
            if not ev["completed"]:
                continue
            if abs((datetime.date.fromisoformat(ev["bj_date"]) - datetime.date.fromisoformat(dt)).days) > 1:
                continue
            hn_set = {norm(x) for x in ev["h_names"] if x}
            an_set = {norm(x) for x in ev["a_names"] if x}
            h_ok = any(c in hn_set or any(c in x or x in c for x in hn_set if len(x) >= 4 and len(c) >= 4) for c in nh_cands)
            a_ok = any(c in an_set or any(c in x or x in c for x in an_set if len(x) >= 4 and len(c) >= 4) for c in na_cands)
            if h_ok and a_ok:
                matched_ft, matched_ht, matched_tl = ev["ft"], ev["ht"], ev.get("timeline")
                break

        if not matched_ft and k not in ft_res:
            for _, tds, ft_s, ht_s in titan_rows:
                row_norm = norm(" ".join(tds))
                if (nh_cn and nh_cn in row_norm and na_cn and na_cn in row_norm) or (nh in row_norm and na in row_norm):
                    matched_ft, matched_ht = ft_s, ht_s
                    break

        if matched_ft:
            if k not in ft_res:
                ft_res[k] = matched_ft
                updated_scores += 1
            if matched_ht and k not in ht_res:
                ht_res[k] = matched_ht
            if matched_tl is not None and k not in gt_res:
                gt_res[k] = matched_tl
                updated_scores += 1

    if updated_scores > 0 or added_next > 0 or updated_live > 0:
        app["ftResults"] = ft_res
        app["htResults"] = ht_res
        app["goalTimeline"] = gt_res
        app["next"] = nxt
        app["live"] = live_map
        app["gen"] = bj_now.strftime("%Y-%m-%d %H:%M")
        new_json = json.dumps(app, ensure_ascii=False, separators=(",", ":"))
        html = html[:m.start(2)] + new_json + html[m.end(2):]
        with open(HTML_PATH, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"Updated! scores={updated_scores}, added_next={added_next}, updated_live={updated_live}, total_next={len(nxt)}")
    else:
        print("No changes needed.")


if __name__ == "__main__":
    main()
