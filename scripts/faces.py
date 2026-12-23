"""플레이어 닉네임으로 마인크래프트 스킨을 받아 얼굴 8x8 픽셀만 faces.js에 저장한다.

사용법: python3 scripts/faces.py      (Pillow 필요)
data.js에 있는 닉네임을 Mojang에 조회한다. 스킨을 바꾼 사람이 있으면 다시 실행한다.
계정 UUID는 저장하지 않는다. 조회에 실패한 사람은 이전 얼굴을 그대로 둔다.
"""
import base64
import io
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "faces.js"


def get(url):
    for wait in (2, 5, 0):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                return r.read()
        except OSError:
            if not wait:
                raise
            time.sleep(wait)


def skin(name):
    who = json.loads(get(f"https://api.mojang.com/users/profiles/minecraft/{name}"))
    prof = json.loads(get(f"https://sessionserver.mojang.com/session/minecraft/profile/{who['id']}"))
    tex = json.loads(base64.b64decode(prof["properties"][0]["value"]))["textures"]
    return get(tex["SKIN"]["url"].replace("http://", "https://"))


def face(png):
    """얼굴 위에 모자(겉옷) 층을 겹친 64칸의 색을 왼쪽 위부터 이어 붙인다."""
    img = Image.open(io.BytesIO(png)).convert("RGBA")
    base, hat = img.crop((8, 8, 16, 16)), img.crop((40, 8, 48, 16))
    base.putalpha(255)
    # 옛 형식(64x32) 스킨은 모자 층이 불투명하게 칠해져 있으면 쓰지 않는 층이다
    if img.height == 64 or hat.getchannel("A").getextrema()[0] == 0:
        base = Image.alpha_composite(base, hat)
    return base.convert("RGB").tobytes().hex()


def main():
    data = json.loads(re.search(r"\{.*\}", (ROOT / "data.js").read_text(), re.S)[0])
    old = json.loads(re.search(r"\{.*\}", OUT.read_text(), re.S)[0]) if OUT.exists() else {}
    faces = {}
    for name in sorted(p["name"] for p in data["players"]):
        try:
            faces[name] = face(skin(name))
        except (OSError, ValueError, KeyError) as e:
            print(f"{name}: 스킨을 못 받음 ({e})", file=sys.stderr)
            if name in old:
                faces[name] = old[name]
    OUT.write_text(f"window.GS5_FACES = {json.dumps(faces, indent=0)};\n")
    print(f"얼굴 {len(faces)}개 저장")


if __name__ == "__main__":
    main()
