# -*- coding: utf-8 -*-
# Limbus 키워드(버프/디버프) 설명 + 아이콘 추출기
# 사용법:  python extract_keyword.py 맥동
#   -> output_keyword_맥동\ 에 설명 텍스트 + 아이콘 이미지 저장
#
# 원리:
#   1) KR_BattleKeywords.json (=KR_Bufs.json) 에서 한글 name으로 id(예: ChargeRougeAlly) 역매칭
#   2) staticdata/static-data/buff/*.json 캐시에서 그 id의 iconId(예: ChargeRouge) 조회
#   3) 캐시에서 Assets/Resources_moved/Buf/<iconId>.png 를 찾아 저장

import sys, os, json, warnings, UnityPy
warnings.filterwarnings("ignore")

CACHE = r"C:\Users\Jiho Park\AppData\LocalLow\Unity\ProjectMoon_LimbusCompany"
KR    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\kr"
UNITY_VERSION = "6000.3.12f1"

if len(sys.argv) < 2:
    print("사용법: python extract_keyword.py <키워드 한글명>   예) python extract_keyword.py 맥동"); sys.exit(1)
WORD = sys.argv[1].strip()
BASE = os.path.dirname(os.path.abspath(__file__))
OUT  = os.path.join(BASE, f"output_keyword_{WORD}")
os.makedirs(OUT, exist_ok=True)
UnityPy.config.FALLBACK_UNITY_VERSION = UNITY_VERSION

# 1) 한글명 -> id, desc
kw = json.load(open(os.path.join(KR, "KR_BattleKeywords.json"), encoding="utf-8")).get("dataList", [])
matches = [x for x in kw if x.get("name","") == WORD]
if not matches:
    matches = [x for x in kw if WORD in x.get("name","")]   # 부분일치 fallback
if not matches:
    print(f"'{WORD}' 키워드를 KR_BattleKeywords.json 에서 찾지 못함."); sys.exit(1)

print(f"[{WORD}] {len(matches)}건 매칭:")
for m in matches:
    print(f"  id={m['id']}  name={m['name']}")

# 2) 텍스트 저장
L = []
for m in matches:
    L.append(f"[{m['id']}] {m['name']}")
    for ln in m.get("desc","").split("\n"):
        if ln.strip(): L.append(f"  {ln}")
    L.append("")
open(os.path.join(OUT, f"{WORD}_설명.txt"), "w", encoding="utf-8").write("\n".join(L))
print(f"텍스트 저장 -> {os.path.join(OUT, WORD+'_설명.txt')}")

# 3) 캐시 스캔: iconId 조회 + 아이콘 이미지 저장
target_ids = {m["id"] for m in matches}
files = [os.path.join(dp, f) for dp, dn, fn in os.walk(CACHE) for f in fn]
print(f"캐시 {len(files)}개 스캔중... (iconId 조회 + 이미지 추출)")

icon_ids = {}   # buffId -> iconId
saved = set()   # 저장된 iconId(lower)
png_index = {}  # png basename(lower) -> cache file path. iconId 매핑 전에 스캔된 번들을 스캔 후 재방문하기 위함

def save_png(obj, icid):
    try:
        obj.read().image.save(os.path.join(OUT, f"{icid}.png"))
        saved.add(icid.lower())
    except: pass

for i, p in enumerate(files, 1):
    if i % 500 == 0: print(f"  {i}/{len(files)}  (아이콘 {len(saved)}개)")
    try: env = UnityPy.load(p)
    except: continue

    # static-data/buff/*.json 에서 iconId 조회 (아직 못 찾은 것만)
    if len(icon_ids) < len(target_ids):
        for path, obj in env.container.items():
            if "staticdata/static-data/buff" not in path.lower() and "staticdata/static-data/panic-buff" not in path.lower():
                continue
            try:
                d = obj.read()
                raw = d.m_Script if hasattr(d, "m_Script") else d.script
                t = raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")
                data = json.loads(t)
            except: continue
            if isinstance(data, dict) and isinstance(data.get("list"), list):
                data = data["list"]   # 버프 static-data는 {"list": [...]} 래퍼
            lst = data if isinstance(data, list) else [data]
            for item in lst:
                bid = item.get("id")
                if bid in target_ids and bid not in icon_ids:
                    icon_ids[bid] = item.get("iconId", bid)

    # 이미지: iconId 로 png 찾기
    for path, obj in env.container.items():
        low = path.lower()
        if not low.endswith(".png"): continue
        base = os.path.splitext(os.path.basename(low))[0]
        png_index.setdefault(base, p)
        for bid, icid in icon_ids.items():
            if base == icid.lower():
                save_png(obj, icid)

# 2차: iconId 매핑보다 먼저 스캔돼 놓친 png 번들 재방문
for icid in set(icon_ids.values()):
    p = png_index.get(icid.lower())
    if icid.lower() in saved or p is None: continue
    try: env = UnityPy.load(p)
    except: continue
    for path, obj in env.container.items():
        low = path.lower()
        if low.endswith(".png") and os.path.splitext(os.path.basename(low))[0] == icid.lower():
            save_png(obj, icid)
            break

print(f"iconId 매핑: {icon_ids}")
print(f"아이콘 {len(saved)}개 저장 -> {OUT}")
print("완료.")
