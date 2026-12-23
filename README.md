# GS5 서버 기록실

GS5 마인크래프트 서버의 순위 사이트입니다. 빌드 과정 없이 GitHub Pages에서 바로 열립니다.

## 기록 갱신

```bash
python scripts/build.py "로그 폴더 경로"
```

로그 폴더 안의 `플레이어/<닉네임>/통계.txt`와 `타임라인.log`를 읽어 `data.js`를 새로 만듭니다. 영문 이름의 한국어 표기는 `scripts/names.py`에 있습니다. Python 3.9 이상이면 되고 추가 설치는 없습니다. 바뀐 `data.js`를 커밋하면 사이트에 반영됩니다.

원본 로그에는 좌표, UUID, 디스코드 계정이 있으므로 이 리포지토리에 올리지 마세요. `data.js`에는 들어가지 않습니다.

## 얼굴 갱신

```bash
python scripts/faces.py
```

`data.js`의 닉네임으로 Mojang에서 스킨을 받아 얼굴 8×8 픽셀만 `faces.js`에 저장합니다. 새 플레이어가 생기거나 누군가 스킨을 바꿨을 때 실행하세요. `pip install pillow`가 필요합니다.

## 글꼴

제목 글꼴은 [Galmuri](https://github.com/quiple/galmuri)이며 SIL Open Font License 1.1을 따릅니다.
