# -*- coding: utf-8 -*-
# DB identity.health ↔ 인게임 체력(identityHealth.json) 대조 → UPDATE SQL 생성
# 사용법:  python docs/dataRefine/diff_health.py <db_identity.json> [out.sql]
#   identityHealth.json : 업데이트\output_health\identityHealth.json (extract_health.py 결과)
#   sinner_id           : src/constants/sinners.json 순서(1부터). 히스클리프 = 7
#   out.sql 기본값      : 업데이트\output_health\update_identity_health.sql
#
# 매칭: (수감자, 인격명). 인격명은 공백 / ・· / 【】[] 차이만 무시.
# SQL: 각 UPDATE에 AND health = '<기존값>' 가드 → 재실행해도 이미 반영된 행은 건너뜀.

import os, re, sys, json, collections

BASE = r"C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트\output_health"
SINNERS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "constants", "sinners.json")

if len(sys.argv) < 2:
    print("사용법: python diff_health.py <db_identity.json> [out.sql]"); sys.exit(1)
DB = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(BASE, "update_identity_health.sql")
CACHE = os.path.join(BASE, "identityHealth.json")
REVIEW_DIFF = 20  # 이 이상 증가 또는 감소는 확인 필요로 표시

sinner_by_id = {i + 1: s["name"] for i, s in enumerate(json.load(open(SINNERS, encoding="utf-8")))}

def norm(s):
    s = re.sub(r"\s+", "", s or "")
    return s.translate(str.maketrans({"・": "·", "【": "[", "】": "]"}))

cache = collections.defaultdict(list)
for r in json.load(open(CACHE, encoding="utf-8")):
    cache[(r["sinner"], norm(r["name"]))].append(r)
db = json.load(open(DB, encoding="utf-8"))

updates, same, db_only, dup, matched = [], 0, [], [], set()
for r in db:
    sinner = sinner_by_id.get(int(r["sinner_id"]))
    key = (sinner, norm(r["name"]))
    hit = cache.get(key)
    if not hit:
        db_only.append((r["id"], sinner, r["name"], r["health"])); continue
    if len(hit) > 1:
        dup.append((r["id"], sinner, r["name"])); continue
    matched.add(key)
    new = hit[0]["health"]
    if str(r["health"]).strip() == str(new):
        same += 1
    else:
        updates.append((int(r["id"]), int(r["sinner_id"]), sinner, r["name"], str(r["health"]), new))
cache_only = [(k[0], v[0]["name"], v[0]["health"]) for k, v in cache.items() if k not in matched]

def q(s): return s.replace("'", "''")
# 주석은 UPDATE 앞 줄에 둔다 (';' 뒤 주석은 DBeaver가 다음 문장에 붙여 표시)
L = ["-- identity.health sync (인게임 Lv65 = defaultStat + incrementByLevel*65)",
     f"-- {len(updates)} rows. DBeaver: Alt+X (Execute SQL Script) 로 전체 실행, Updated Rows = {len(updates)} 확인",
     "BEGIN;"]
for id_, sid, sinner, name, old, new in sorted(updates):
    L.append(f"-- {sinner} / {name} / {old} -> {new}")
    L.append(f"UPDATE baslimbus.identity SET health = '{new}' "
             f"WHERE id = {id_} AND sinner_id = {sid} AND name = '{q(name)}' AND health = '{q(old)}';")
L.append("COMMIT;")
if updates:
    open(OUT, "w", encoding="utf-8").write("\n".join(L) + "\n")

print(f"DB {len(db)}행 | 일치 {same} | 업데이트 {len(updates)} | DB에만 {len(db_only)} | 캐시에만 {len(cache_only)} | 중복 {len(dup)}")
if updates:
    print(f"SQL -> {OUT}")
    dist = collections.Counter(new - int(old) for *_, old, new in updates)
    print("증감 분포:", sorted(dist.items()))
    review = [u for u in updates if u[5] < int(u[4]) or u[5] - int(u[4]) >= REVIEW_DIFF]
    for u in sorted(review): print("  확인 필요:", u)
else:
    print("업데이트 없음 — DB가 인게임 값과 일치 (SQL 파일 미생성)")
for x in db_only: print("  DB에만:", x)
for x in cache_only: print("  캐시에만:", x)
for x in dup: print("  중복:", x)
