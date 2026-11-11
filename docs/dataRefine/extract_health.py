# -*- coding: utf-8 -*-
# Limbus 인격 체력(Lv65) 일괄 추출기
# 사용법:  python extract_health.py
#   -> 업데이트\output_health\identityHealth.json  [{sinner, name, health}]
#   -> 업데이트\output_health\identityHealth.txt   "수감자 / 인격명 / 체력"
#
# 소스: Unity 캐시 TextAsset personality-01..12 + 챕터 번들(personality-a1c8p1 등).
#       personality-x1p1c1(400xxx)은 인격이 아니라 제외.
# 체력 = hp.defaultStat + hp.incrementByLevel * 65, 반올림(.5 올림).
#       (DB 기존 값과 반올림 121건 / 내림 7건 일치 → 반올림 채택)

import os, re, json, math, warnings, UnityPy
warnings.filterwarnings("ignore")

# ===== 설정 (extract_id.py와 동일) =====
CACHE = r"C:\Users\Jiho Park\AppData\LocalLow\Unity\ProjectMoon_LimbusCompany"
KR    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\kr"
UNITY_VERSION = "6000.3.12f1"
BASE  = r"C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트"
OUT   = os.path.join(BASE, "output_health")
MAX_LEVEL = 65
NAME_RE = re.compile(r"personality-(\d{2}|a\d+c\d+p\d+)")
# =====================================

UnityPy.config.FALLBACK_UNITY_VERSION = UNITY_VERSION
os.makedirs(OUT, exist_ok=True)

def half_up(v):  # Python round()는 banker's rounding이라 사용 금지
    return math.floor(v + 0.5 + 1e-9)

def fmt_title(t):  # extract_id.py와 동일 규칙
    return t.replace("::\n", "::").replace("\n", " ")

# ---------- 캐시 순회: personality TextAsset 수집 ----------
files = [os.path.join(dp, f) for dp, dn, fn in os.walk(CACHE) for f in fn]
found = {}  # asset name -> list (중복 번들은 항목 많은 쪽 유지)
print(f"캐시 {len(files)}개 스캔중... (personality TextAsset)")
for i, p in enumerate(files, 1):
    if i % 500 == 0: print(f"  {i}/{len(files)}  ({len(found)}개 수집)")
    try: env = UnityPy.load(p)
    except Exception: continue
    for obj in env.objects:
        if obj.type.name != "TextAsset": continue
        try:
            d = obj.read(); nm = getattr(d, "m_Name", "")
        except Exception: continue
        if not NAME_RE.fullmatch(nm): continue
        raw = d.m_Script if hasattr(d, "m_Script") else d.script
        t = raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")
        try: lst = json.loads(t).get("list", [])
        except Exception: continue
        if len(lst) > len(found.get(nm, [])): found[nm] = lst
print(f"  수집: {', '.join(sorted(found))}")

# ---------- 이름 매핑 + 체력 계산 ----------
names = {x["id"]: x for x in json.load(open(os.path.join(KR, "KR_Personalities.json"), encoding="utf-8"))["dataList"]}
rows, missing = [], []
for lst in found.values():
    for x in lst:
        kr = names.get(x["id"])
        if kr is None or "hp" not in x:
            missing.append(x["id"]); continue
        hp = x["hp"]
        rows.append({
            "id": x["id"],
            "sinner": kr["name"],
            "name": fmt_title(kr["title"]),
            "health": half_up(hp["defaultStat"] + hp["incrementByLevel"] * MAX_LEVEL),
        })
rows.sort(key=lambda r: r["id"])

json.dump([{k: r[k] for k in ("sinner", "name", "health")} for r in rows],
          open(os.path.join(OUT, "identityHealth.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
open(os.path.join(OUT, "identityHealth.txt"), "w", encoding="utf-8").write(
    "\n".join(f"{r['sinner']} / {r['name']} / {r['health']}" for r in rows) + "\n")
print(f"인격 {len(rows)}개 -> {OUT}")
if missing: print(f"KR 이름/hp 없음(제외): {missing}")
