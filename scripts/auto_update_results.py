# -*- coding: utf-8 -*-
"""
GitHub Actions 定时自动更新脚本：
从 ESPN Scoreboard API 与 Titan007 Over_YYYYMMDD.htm 拉取近 4 日已完赛场次的
全场比分 (ftResults) 与半场比分 (htResults)，写回 index.html。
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


def fetch_espn_scores(slug: str, date_range: str):
    out = []
    url = f"https://site.api.espn.com/apis/site/v2/sports/soccer/{slug}/scoreboard?dates={date_range}&limit=100"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        j = json.loads(urllib.request.urlopen(req, timeout=12).read().decode("utf-8"))
        for ev in j.get("events", []):
            comp = (ev.get("competitions") or [{}])[0]
            st = (comp.get("status") or {}).get("type") or {}
            if not st.get("completed"):
                continue
            dt_utc = ev.get("date", "")
            try:
                dt_obj = datetime.datetime.fromisoformat(dt_utc.replace("Z", "+00:00")) + datetime.timedelta(hours=8)
                bj_date = dt_obj.strftime("%Y-%m-%d")
            except Exception:
                bj_date = dt_utc[:10]

            comps = comp.get("competitors") or []
            if len(comps) != 2:
                continue
            home_c = next((c for c in comps if c.get("homeAway") == "home"), comps[0])
            away_c = next((c for c in comps if c.get("homeAway") == "away"), comps[1])
            h_names = [home_c.get("team", {}).get("displayName", ""), home_c.get("team", {}).get("shortDisplayName", ""), home_c.get("team", {}).get("name", "")]
            a_names = [away_c.get("team", {}).get("displayName", ""), away_c.get("team", {}).get("shortDisplayName", ""), away_c.get("team", {}).get("name", "")]
            ft_str = f"{home_c.get('score')}-{away_c.get('score')}"

            ht_str = None
            hls = home_c.get("linescores") or []
            als = away_c.get("linescores") or []
            if hls and als and hls[0].get("value") is not None and als[0].get("value") is not None:
                ht_str = f"{int(hls[0]['value'])}-{int(als[0]['value'])}"
            else:
                dets = comp.get("details") or []
                h_id, a_id = home_c.get("id"), away_c.get("id")
                hh, ha, has_det = 0, 0, False
                for d in dets:
                    if d.get("scoringPlay"):
                        has_det = True
                        clk = (d.get("clock") or {}).get("value", 9999)
                        disp = str((d.get("clock") or {}).get("displayValue", ""))
                        if clk <= 2700 or disp.startswith("45'"):
                            tid = (d.get("team") or {}).get("id")
                            if tid == h_id:
                                hh += 1
                            elif tid == a_id:
                                ha += 1
                if has_det or ft_str == "0-0":
                    ht_str = f"{hh}-{ha}"

            out.append((bj_date, h_names, a_names, ft_str, ht_str))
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
    date_range = f"{(bj_now - datetime.timedelta(days=4)).strftime('%Y%m%d')}-{bj_now.strftime('%Y%m%d')}"
    ymds = [(bj_now - datetime.timedelta(days=i)).strftime("%Y%m%d") for i in range(4)]

    ft_res = app.get("ftResults", {})
    ht_res = app.get("htResults", {})
    cn_map = app.get("cn", {})

    pending = []
    seen = set()
    for row in app.get("fx", []):
        lg, dt, tm, h, a = row[0], row[1], row[2], row[5], row[6]
        if dt <= bj_today:
            k = f"{lg}|{dt}|{h}|{a}"
            if k not in ft_res and k not in seen:
                seen.add(k)
                pending.append((lg, dt, h, a, k))
    for row in app.get("next", []):
        lg, dt, tm, h, a = row[0], row[2], row[3], row[4], row[5]
        if dt <= bj_today:
            k = f"{lg}|{dt}|{h}|{a}"
            if k not in ft_res and k not in seen:
                seen.add(k)
                pending.append((lg, dt, h, a, k))

    if not pending:
        print("No pending matches <= today.")
        return

    needed_lgs = {p[0] for p in pending if p[0] in espn_slugs}
    espn_by_lg = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(fetch_espn_scores, espn_slugs[lg], date_range): lg for lg in needed_lgs}
        for fut in concurrent.futures.as_completed(futs):
            espn_by_lg[futs[fut]] = fut.result()

    titan_rows = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        for res in ex.map(fetch_titan_over, ymds):
            titan_rows.extend(res)

    updated = 0
    for lg, dt, h, a, k in pending:
        h_cn, a_cn = cn_map.get(h, h), cn_map.get(a, a)
        nh, na, nh_cn, na_cn = norm(h), norm(a), norm(h_cn), norm(a_cn)
        matched_ft, matched_ht = None, None

        for bj_d, h_names, a_names, ft_s, ht_s in espn_by_lg.get(lg, []):
            if abs((datetime.date.fromisoformat(bj_d) - datetime.date.fromisoformat(dt)).days) > 1:
                continue
            hn_set = {norm(x) for x in h_names if x}
            an_set = {norm(x) for x in a_names if x}
            if (nh in hn_set or any(nh in x or x in nh for x in hn_set if len(x) >= 4)) and (na in an_set or any(na in x or x in na for x in an_set if len(x) >= 4)):
                matched_ft, matched_ht = ft_s, ht_s
                break

        if not matched_ft:
            for _, tds, ft_s, ht_s in titan_rows:
                row_norm = norm(" ".join(tds))
                if (nh_cn and nh_cn in row_norm and na_cn and na_cn in row_norm) or (nh in row_norm and na in row_norm):
                    matched_ft, matched_ht = ft_s, ht_s
                    break

        if matched_ft:
            ft_res[k] = matched_ft
            if matched_ht:
                ht_res[k] = matched_ht
            updated += 1
            print(f"Settled: {k} -> FT {matched_ft} (HT {matched_ht})")

    if updated > 0:
        app["ftResults"] = ft_res
        app["htResults"] = ht_res
        app["gen"] = bj_now.strftime("%Y-%m-%d %H:%M")
        new_json = json.dumps(app, ensure_ascii=False, separators=(",", ":"))
        html = html[:m.start(2)] + new_json + html[m.end(2):]
        with open(HTML_PATH, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"Saved {updated} updated results to index.html")
    else:
        print("No new finished results found.")


if __name__ == "__main__":
    main()
