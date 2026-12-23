#!/usr/bin/env python3
"""서버 로그 폴더를 읽어 사이트용 data.js를 만든다.

사용법: python scripts/build.py "C:/.../logs"

좌표, UUID, 디스코드 계정은 결과에 넣지 않는다.
"""
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from names import ADVANCEMENTS, CAUSES, HOW, LANDMARKS, MOBS, SAME, structure  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "data.js"
UNIT = {"일": 86400, "시간": 3600, "분": 60, "초": 1}
LINE = re.compile(r"^\[(\d{4}-\d\d-\d\d)\] (\d\d:\d\d:\d\d)에 \(\d+일차\) (.*)$")


def dur(s):
    """'1일 2시간 33분' -> 초"""
    return sum(int(n) * UNIT[u] for n, u in re.findall(r"(\d+)(일|시간|분|초)", s))


def find(pat, text, conv=float, default=0):
    m = re.search(pat, text, re.M)
    return conv(m.group(1)) if m else default


def events(path):
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        m = LINE.match(line)
        if m:
            yield datetime.fromisoformat(f"{m[1]} {m[2]}"), m[3]


def sessions(evts):
    """접속~종료 구간. 종료 기록이 없으면 그 접속의 마지막 기록까지만 센다."""
    out, start, last = [], None, None
    for t, msg in evts:
        if re.match(r"접속 \(\d+번째\)", msg):
            if start:
                out.append((start, last))
            start = last = t
        elif start:
            last = t
            if re.match(r"접속 (종료|교전 중 종료|강제 퇴장)", msg):
                out.append((start, t))
                start = None
    if start:
        out.append((start, last))
    return out


def spread(sess):
    """접속 구간을 날짜별, 시각별 초로 나눈다."""
    days, hours = Counter(), [0] * 24
    for a, b in sess:
        while a < b:
            edge = min(b, a.replace(minute=0, second=0) + timedelta(hours=1))
            sec = (edge - a).total_seconds()
            days[a.date()] += sec
            hours[a.hour] += sec
            a = edge
    return days, hours


def streak(dates):
    best = run = 0
    prev = None
    for d in sorted(dates):
        run = run + 1 if prev and d - prev == timedelta(days=1) else 1
        best, prev = max(best, run), d
    return best


def cause(msg, names):
    body = re.search(r"원인 (.*?) · 이번 목숨", msg)[1]
    tags = re.findall(r"\(([^)]+)\)", body)
    if tags and tags[-1] in names:
        return "다른 플레이어"
    if len(tags) > 1:
        return MOBS.get(tags[-1], tags[-1])
    plain = body.split(" (")[0]
    return CAUSES.get(plain, plain)


def kill_log(victim, evts, names):
    """다른 플레이어에게 죽은 기록. 좌표는 빼고 차원 이름만 남긴다."""
    for t, msg in evts:
        m = re.match(r"사망 #\d+ · 원인 (.*?) · 이번 목숨 (.*?) · 레벨 \d+ · (\S+)", msg)
        tags = re.findall(r"\(([^)]+)\)", m[1]) if m else []
        if tags and tags[-1] in names:
            how = HOW.get(tags[0], m[1].split(" (")[0])
            yield {"t": f"{t:%Y-%m-%d %H:%M:%S}", "by": tags[-1], "to": victim,
                   "how": how, "life": dur(m[2]), "world": m[3]}


def stamp(t):
    return f"{t:%Y-%m-%d %H:%M:%S}"


def death_log(evts, names):
    """(시각, 원인, 그 목숨의 길이)"""
    return [(t, cause(m, names), dur(re.search(r"이번 목숨 (.*?) ·", m)[1]))
            for t, m in evts if m.startswith("사망 #")]


def milestones(evts):
    """최초 기록과 연대기에 쓰는 사건: (시각, 종류, 이름)"""
    seen = set()
    for t, m in evts:
        hit = None
        if x := re.match(r"처음 얻음: (.*?) \(", m):
            hit = ("item", x[1])
        elif x := re.match(r"처음 (네더|엔드) 입장", m):
            hit = ("item", x[1] + " 입장")
        elif x := re.match(r"도전과제 달성: (\S+)", m):
            if x[1] not in SAME:
                hit = ("adv", ADVANCEMENTS.get(x[1], x[1]))
        elif x := re.match(r"구조물 처음 들어감: (.*?) (?:오버월드|네더|엔드) ", m):
            hit = ("struct", structure(x[1]))
        elif m.startswith("사망 #1 "):
            hit = ("item", "사망")
        elif m.startswith("처음으로 플레이어 처치"):
            hit = ("item", "플레이어 처치")
        elif m.startswith("불사의 토템 발동"):
            hit = ("item", "불사의 토템 발동")
        if hit and hit not in seen:
            seen.add(hit)
            yield (t, *hit)


def upgrades(evts):
    for t, m in evts:
        if x := re.match(r"강화: (\S+) \d+→(\d+)", m):
            yield {"t": stamp(t), "k": x[1], "n": int(x[2])}


def firsts(marks):
    """marks: {닉네임: [(시각, 종류, 이름)]} -> 종류별 서버 최초 달성자"""
    best = {}
    for who, rows in marks.items():
        for t, kind, what in rows:
            cur = best.get((kind, what))
            if not cur or t < cur[0]:
                best[kind, what] = (t, [who])
            elif t == cur[0]:
                cur[1].append(who)
    out = {"item": [], "adv": [], "struct": []}
    for (kind, what), (t, who) in sorted(best.items(), key=lambda x: x[1][0]):
        out[kind].append({"what": what, "t": stamp(t), "by": who})
    return out


def silly(deaths):
    """허무한 죽음. deaths: {닉네임: [(시각, 원인, 목숨 길이)]}"""
    quick, burst, chain, lost = [], [], [], []
    for who, rows in deaths.items():
        n = sum(life < 10 for _, _, life in rows)
        if n:
            quick.append({"name": who, "v": n})
        best = (0, 0)
        for i, (t, _, _) in enumerate(rows):
            j = i
            while j < len(rows) and (rows[j][0] - t).total_seconds() <= 60:
                j += 1
            best = max(best, (j - i, -i))
        if best[0] > 1:
            part = rows[-best[1]:-best[1] + best[0]]
            burst.append({"name": who, "v": best[0], "t": stamp(part[0][0]),
                          "cause": Counter(c for _, c, _ in part).most_common(1)[0][0]})
        run, top = 0, (0, 0)
        for i, (_, c, _) in enumerate(rows):
            run = run + 1 if i and rows[i - 1][1] == c else 1
            top = max(top, (run, -i))
        if top[0] > 1:
            chain.append({"name": who, "v": top[0], "cause": rows[-top[1]][1]})
        lost += [{"name": who, "v": life, "cause": c, "t": stamp(t)} for t, c, life in rows]
    key = lambda x: -x["v"]
    return {"quick": sorted(quick, key=key), "burst": sorted(burst, key=key),
            "chain": sorted(chain, key=key), "lost": sorted(lost, key=key)[:8]}


def online(all_sess):
    """동시 접속: 날짜별 최고 인원과 전체 최고 기록"""
    pts = sorted([(a, 1, n) for n, ss in all_sess.items() for a, b in ss if b > a]
                 + [(b, 0, n) for n, ss in all_sess.items() for a, b in ss if b > a])
    here, days, peak, total = set(), {}, None, 0
    for i, (t, on, n) in enumerate(pts):
        here.add(n) if on else here.discard(n)
        nxt = pts[i + 1][0] if i + 1 < len(pts) else t
        if nxt == t:
            continue
        d = t.date()
        while d <= nxt.date():
            if len(here) > days.get(str(d), {"n": 0})["n"]:
                days[str(d)] = {"n": len(here), "t": stamp(max(t, datetime.combine(d, datetime.min.time()))),
                                "who": sorted(here, key=str.lower)}
            d += timedelta(days=1)
        if not peak or len(here) > peak["n"]:
            peak, total = {"n": len(here), "t": stamp(t), "who": sorted(here, key=str.lower)}, 0
        if len(here) == peak["n"]:
            total += (nxt - t).total_seconds()
    return {"peak": {**peak, "sec": round(total)}, "days": days}


def story(evts, marks, deaths, ups, first_set, who):
    """개인 연대기: [시각, 문장, 서버 최초 여부]"""
    rows = [[stamp(evts[0][0]), "서버에 처음 접속", 0]] if evts else []
    for t, kind, what in marks:
        if kind == "adv" or kind == "struct" and what not in LANDMARKS:
            continue
        text = {"사망": f"첫 사망 ({deaths[0][1]})" if deaths else "", "플레이어 처치": ""}.get(
            what, what if what.endswith(("입장", "발동")) else f"{what} {'발견' if kind == 'struct' else '획득'}")
        if text:
            rows.append([stamp(t), text if text.startswith("첫") else "첫 " + text, int((kind, what, who) in first_set)])
    rows += [[u["t"], f"{u['k']} {u['n']} 달성", 0] for u in ups]
    return sorted(rows)


def player(folder, names):
    text = (folder / "통계.txt").read_text(encoding="utf-8-sig")
    evts = list(events(folder / "타임라인.log"))
    sess = sessions(evts)
    days, hours = spread(sess)
    deaths = Counter(cause(m, names) for _, m in evts if m.startswith("사망 #"))

    extra = {"evts": evts, "sess": sess, "marks": list(milestones(evts)), "deaths": death_log(evts, names),
             "ups": list(upgrades(evts)), "kills": list(kill_log(folder.name, evts, names))}

    num = lambda pat: find(pat, text)
    time = lambda pat: find(pat, text, dur)
    pair = lambda a, b: re.search(rf"^  {a} / {b}: ([\d.]+) / ([\d.]+)", text, re.M).groups()

    def km(label):
        m = re.search(rf"^      {label} ([\d.]+) (km|m)$", text, re.M)
        return 0 if not m else round(float(m[1]) / (1 if m[2] == "km" else 1000), 3)

    def ore(label):
        return find(rf"캔 광석:.*?{label} (\d+)", text)

    def first(label):
        return find(rf"^  처음 {label}: .*\(플레이 (.*?) 만에\)", text, dur, None)

    dug, placed = pair("캔 블록", "놓은 블록")
    ench, trade = pair("마법 부여", "주민 거래")
    fish, breed = pair("낚시", "동물 번식")
    jump, sleep = pair("점프", "잠")
    dealt, taken = pair("준 피해", "받은 피해")
    play = time(r"총 플레이타임: (.*)")
    dead = num(r"^  사망: (\d+)번")
    s = {
        "play": play,
        "joins": num(r"접속 횟수: (\d+)번"),
        "longest": time(r"가장 긴 연속 접속: (.*)"),
        "bestday": max(days.values(), default=0),
        "dawn": sum(hours[:6]),
        "days": len(days),
        "streak": streak(days),
        "afk": time(r"잠수 시간: (.*?) \("),
        "safe": time(r"안전지대에 있던 시간: (.*?) \("),
        "blink": sum((b - a).total_seconds() < 60 for a, b in sess),
        "dist": num(r"이동 거리: ([\d.]+) km"),
        "foot": round(km("걷기") + km("달리기"), 2),
        "elytra": km("겉날개 비행"), "boat": km("보트"), "horse": km("말"),
        "ghast": km("행복한 가스트"), "swim": km("수영"), "sneak": km("웅크려 걷기"),
        "biome": num(r"가 본 바이옴: (\d+)"),
        "struct": num(r"들어가 본 구조물: (\d+)"),
        "far": num(r"중심에서 가장 먼 곳: (\d+)칸"),
        "death": dead,
        "deathrate": round(dead / (play / 3600), 2) if play else 0,
        "life": time(r"가장 오래 산 목숨: (.*)"),
        "pk": num(r"^  플레이어 처치: (\d+)번"),
        "pkd": num(r"플레이어에게 죽음: (\d+)번"),
        "mob": num(r"몹 처치: (\d+)마리"),
        "dealt": float(dealt), "taken": float(taken),
        "totem": num(r"불사의 토템 발동: (\d+)번"),
        "fall": num(r"살아남은 가장 높은 낙하: (\d+)칸"),
        "warden": deaths["워든"], "falldeath": deaths["낙하"], "creeper": deaths["크리퍼"],
        "dug": float(dug), "placed": float(placed),
        "diamond": ore("다이아몬드"), "debris": ore("고대 잔해"), "iron": ore("철"),
        "gold": ore("금"), "coal": ore("석탄"), "quartz": ore("네더 석영"),
        "craft": num(r"만든 아이템: (\d+)개"), "food": num(r"먹은 음식: (\d+)개"),
        "trade": float(trade), "ench": float(ench), "fish": float(fish),
        "breed": float(breed), "jump": float(jump), "sleep": float(sleep),
        "adv": num(r"도전과제: (\d+)개"), "level": num(r"최고 레벨: (\d+)"),
        "r_iron": first("철"), "r_diamond": first("다이아몬드"), "r_nether": first("네더"),
        "r_pearl": first("엔더 진주"), "r_blaze": first("블레이즈 막대기"),
        "r_end": first("엔드"), "r_elytra": first("겉날개"),
        "r_totem": first("불사의 토템"), "r_debris": first("고대 잔해"),
        "r_netherite": first("네더라이트 주괴"),
    }
    s = {k: int(v) if isinstance(v, float) and v.is_integer() else v for k, v in s.items()}
    kills = re.search(r"플레이어 처치: \d+번 · \{(.*?)\}", text)
    kills = {k: int(v) for k, v in re.findall(r"(\w+)=(\d+)", kills[1])} if kills else {}
    near = text.split("있었던 사람:")[-1]
    near = {n: dur(d) for n, d in re.findall(r"^      (\w+) (.+)$", near, re.M) if n in names}
    return {
        "name": folder.name, "s": s, "hours": [round(h) for h in hours],
        "days": {str(d): round(v) for d, v in sorted(days.items())},
        "deaths": dict(deaths.most_common()),
    }, deaths, kills, extra, near, sum((b - a).total_seconds() for a, b in sess), (sess[-1][1] if sess else None)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    root = Path(sys.argv[1]) / "플레이어"
    folders = sorted(p for p in root.iterdir() if (p / "통계.txt").exists())
    names = {p.name for p in folders}
    players, causes, pvp, log, pairs, last, more = [], Counter(), [], [], defaultdict(int), [], {}
    for f in folders:
        p, deaths, kills, extra, near, logged, end = player(f, names)
        players.append(p)
        causes += deaths
        log += extra["kills"]
        more[p["name"]] = extra
        pvp += [{"by": p["name"], "to": k, "n": n} for k, n in kills.items()]
        for n, sec in near.items():
            key = tuple(sorted((p["name"], n)))
            pairs[key] = max(pairs[key], sec)
        if end:
            last.append(end)
        print(f"{p['name']:14} 통계 {p['s']['play'] / 3600:6.2f}h  접속 기록 합 {logged / 3600:6.2f}h"
              f"  사망 {p['s']['death']}/{sum(deaths.values())}")
    first = firsts({n: x["marks"] for n, x in more.items()})
    first_set = {(k, r["what"], w) for k, rows in first.items() for r in rows for w in r["by"]}
    for p in players:
        x = more[p["name"]]
        p["ups"] = x["ups"]
        p["story"] = story(x["evts"], x["marks"], x["deaths"], x["ups"], first_set, p["name"])
        p["last"] = stamp(x["sess"][-1][1]) if x["sess"] else None
    data = {
        "from": min(min(p["days"]) for p in players if p["days"]),
        "to": str(max(last).date()),
        "players": players,
        "causes": causes.most_common(),
        "pvp": sorted(pvp, key=lambda x: -x["n"]),
        "first": first,
        "silly": silly({n: x["deaths"] for n, x in more.items()}),
        "online": online({n: x["sess"] for n, x in more.items()}),
        "kills": sorted(log, key=lambda x: x["t"]),
        "pairs": [{"a": a, "b": b, "sec": s} for (a, b), s in sorted(pairs.items(), key=lambda x: -x[1])],
    }
    OUT.write_text("window.GS5 = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
                   encoding="utf-8")
    print("저장:", OUT)


if __name__ == "__main__":
    main()
