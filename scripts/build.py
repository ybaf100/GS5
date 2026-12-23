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


MOBS = {
    "skeleton": "스켈레톤", "warden": "워든", "creeper": "크리퍼", "zombie": "좀비",
    "enderman": "엔더맨", "iron_golem": "철 골렘", "spider": "거미", "husk": "허스크",
    "drowned": "드라운드", "blaze": "블레이즈", "hoglin": "호글린", "piglin": "피글린",
    "zombie_villager": "좀비 주민", "ghast": "가스트", "parched": "파치드",
    "zombified_piglin": "좀비화 피글린", "witch": "마녀", "phantom": "팬텀", "shulker": "셜커",
    "piglin_brute": "난폭한 피글린", "wither_skeleton": "위더 스켈레톤",
}


def cause(msg, names):
    body = re.search(r"원인 (.*?) · 이번 목숨", msg)[1]
    tags = re.findall(r"\(([^)]+)\)", body)
    if tags and tags[-1] in names:
        return "다른 플레이어"
    if len(tags) > 1:
        return MOBS.get(tags[-1], tags[-1])
    plain = body.split(" (")[0]
    return {"ender_pearl": "엔더 진주", "불탐": "불"}.get(plain, plain)


HOW = {"player_attack": "직접 공격", "spear": "창", "fall": "낙하", "mob_attack": "몹 공격"}


def kill_log(victim, evts, names):
    """다른 플레이어에게 죽은 기록. 좌표는 빼고 차원 이름만 남긴다."""
    for t, msg in evts:
        m = re.match(r"사망 #\d+ · 원인 (.*?) · 이번 목숨 (.*?) · 레벨 \d+ · (\S+)", msg)
        tags = re.findall(r"\(([^)]+)\)", m[1]) if m else []
        if tags and tags[-1] in names:
            how = HOW.get(tags[0], m[1].split(" (")[0])
            yield {"t": f"{t:%Y-%m-%d %H:%M:%S}", "by": tags[-1], "to": victim,
                   "how": how, "life": dur(m[2]), "world": m[3]}


def player(folder, names):
    text = (folder / "통계.txt").read_text(encoding="utf-8-sig")
    evts = list(events(folder / "타임라인.log"))
    sess = sessions(evts)
    days, hours = spread(sess)
    deaths = Counter(cause(m, names) for _, m in evts if m.startswith("사망 #"))

    pk_log = list(kill_log(folder.name, evts, names))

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
    }, deaths, kills, pk_log, near, sum((b - a).total_seconds() for a, b in sess), (sess[-1][1] if sess else None)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    root = Path(sys.argv[1]) / "플레이어"
    folders = sorted(p for p in root.iterdir() if (p / "통계.txt").exists())
    names = {p.name for p in folders}
    players, causes, pvp, log, pairs, last = [], Counter(), [], [], defaultdict(int), []
    for f in folders:
        p, deaths, kills, pk_log, near, logged, end = player(f, names)
        players.append(p)
        causes += deaths
        log += pk_log
        pvp += [{"by": p["name"], "to": k, "n": n} for k, n in kills.items()]
        for n, sec in near.items():
            key = tuple(sorted((p["name"], n)))
            pairs[key] = max(pairs[key], sec)
        if end:
            last.append(end)
        print(f"{p['name']:14} 통계 {p['s']['play'] / 3600:6.2f}h  접속 기록 합 {logged / 3600:6.2f}h"
              f"  사망 {p['s']['death']}/{sum(deaths.values())}")
    data = {
        "from": min(min(p["days"]) for p in players if p["days"]),
        "to": str(max(last).date()),
        "players": players,
        "causes": causes.most_common(),
        "pvp": sorted(pvp, key=lambda x: -x["n"]),
        "kills": sorted(log, key=lambda x: x["t"]),
        "pairs": [{"a": a, "b": b, "sec": s} for (a, b), s in sorted(pairs.items(), key=lambda x: -x[1])],
    }
    OUT.write_text("window.GS5 = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
                   encoding="utf-8")
    print("저장:", OUT)


if __name__ == "__main__":
    main()
