# -*- coding: utf-8 -*-
# Limbus 키워드(버프/디버프) 아이콘 일괄 추출기 -> public/assets/keyword/<키워드명>.webp
# 사용법:  python extract_keyword_batch.py 키워드1 키워드2 ...
#
# 원리 (extract_keyword.py와 동일, 다수 키워드를 캐시 1회 스캔으로 처리):
#   1) KR_BattleKeywords.json (=KR_Bufs.json) 에서 한글 name으로 id 역매칭
#   2) staticdata/static-data/buff|panic-buff/*.json 캐시에서 그 id의 iconId 조회
#   3) 캐시에서 Assets/Resources_moved/Buf/<iconId>.png 를 찾아 public/assets/keyword/<키워드명>.webp 로 저장

import sys, os, json, warnings, UnityPy
warnings.filterwarnings("ignore")

CACHE = r"C:\Users\Jiho Park\AppData\LocalLow\Unity\ProjectMoon_LimbusCompany"
KR    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\kr"
UNITY_VERSION = "6000.3.12f1"

BASE = os.path.dirname(os.path.abspath(__file__))
OUT  = os.path.normpath(os.path.join(BASE, "..", "..", "public", "assets", "keyword"))
os.makedirs(OUT, exist_ok=True)

if len(sys.argv) < 2:
    print("사용법: python extract_keyword_batch.py <키워드1> <키워드2> ..."); sys.exit(1)
WORDS = [w.strip() for w in sys.argv[1:]]
UnityPy.config.FALLBACK_UNITY_VERSION = UNITY_VERSION

# 1) 한글명 -> id (단어당 첫 정확 일치, 없으면 부분일치 1건)
kw = json.load(open(os.path.join(KR, "KR_BattleKeywords.json"), encoding="utf-8")).get("dataList", [])
id_to_word = {}
not_found = []
for w in WORDS:
    matches = [x for x in kw if x.get("name", "") == w]
    if not matches:
        matches = [x for x in kw if w in x.get("name", "")]
    if not matches:
        not_found.append(w)
        continue
    id_to_word[matches[0]["id"]] = w
    print(f"[{w}] id={matches[0]['id']}")

if not_found:
    print(f"매칭 실패(스킵): {not_found}")
if not id_to_word:
    print("매칭된 키워드 없음."); sys.exit(1)

target_ids = set(id_to_word.keys())

# 2+3) 캐시 1회 스캔: iconId 조회 + 이미지 저장
files = [os.path.join(dp, f) for dp, dn, fn in os.walk(CACHE) for f in fn]
print(f"캐시 {len(files)}개 스캔중...")

icon_ids = {}   # buffId -> iconId
saved = {}      # word -> True
png_index = {}  # png basename(lower) -> cache file path. iconId 매핑 전에 스캔된 번들을 스캔 후 재방문하기 위함

def save_png(obj, word):
    try:
        img = obj.read().image
        img.save(os.path.join(OUT, f"{word}.webp"), "WEBP")
        saved[word] = True
    except Exception:
        pass

for i, p in enumerate(files, 1):
    if i % 500 == 0:
        print(f"  {i}/{len(files)}  (저장 {len(saved)}/{len(target_ids)})")
    if len(saved) >= len(target_ids):
        break
    try:
        env = UnityPy.load(p)
    except Exception:
        continue

    if len(icon_ids) < len(target_ids):
        for path, obj in env.container.items():
            low = path.lower()
            if "staticdata/static-data/buff" not in low and "staticdata/static-data/panic-buff" not in low:
                continue
            try:
                d = obj.read()
                raw = d.m_Script if hasattr(d, "m_Script") else d.script
                t = raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")
                data = json.loads(t)
            except Exception:
                continue
            if isinstance(data, dict) and isinstance(data.get("list"), list):
                data = data["list"]
            lst = data if isinstance(data, list) else [data]
            for item in lst:
                bid = item.get("id")
                if bid in target_ids and bid not in icon_ids:
                    icon_ids[bid] = item.get("iconId", bid)

    for path, obj in env.container.items():
        low = path.lower()
        if not low.endswith(".png"):
            continue
        base = os.path.splitext(os.path.basename(low))[0]
        png_index.setdefault(base, p)
        for bid, icid in icon_ids.items():
            word = id_to_word.get(bid)
            if word is None or word in saved:
                continue
            if base == icid.lower():
                save_png(obj, word)

# 2차: iconId 매핑보다 먼저 스캔돼 놓친 png 번들 재방문
for bid, icid in icon_ids.items():
    word = id_to_word.get(bid)
    p = png_index.get(icid.lower())
    if word is None or word in saved or p is None:
        continue
    try:
        env = UnityPy.load(p)
    except Exception:
        continue
    for path, obj in env.container.items():
        low = path.lower()
        if low.endswith(".png") and os.path.splitext(os.path.basename(low))[0] == icid.lower():
            save_png(obj, word)
            break

print(f"iconId 매핑: {icon_ids}")
print(f"저장됨({len(saved)}/{len(target_ids)}): {sorted(saved.keys())}")
missing = sorted(set(id_to_word.values()) - set(saved.keys()))
if missing:
    print(f"이미지 저장 실패: {missing}")
print(f"완료. -> {OUT}")
