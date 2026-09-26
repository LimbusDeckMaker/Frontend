# -*- coding: utf-8 -*-
# Limbus E.G.O 통합 추출기 (이미지 + 텍스트 + 구조화 수치)
# 사용법:  python extract_ego.py 20610
#   -> output_<ID>\ 에 이미지 전부(webp) + <ID>_전체데이터.txt 저장
#
# E.G.O ID 5자리: 2 + 캐릭터ID(2자리) + 순번(2자리). 20610 = 홍루(06) 10번째 E.G.O
# 스킬/수치는 Lv3·Lv4(동기화 3·4)별로 출력. levelList / skillData 는 '바뀌는 레벨'만 담으므로
# 요청 레벨 이하의 최대 항목을 그 레벨의 실효값으로 쓴다(필드별 fill-down).
# 획득 방법, 출시일은 캐시에 없어 나무위키 HTML/수동 입력 필요. 공격 레벨은 추정값만 출력(나무위키 대조).

import sys, os, json, re, warnings, UnityPy
warnings.filterwarnings("ignore")

# ===== 설정 =====
CACHE = r"C:\Users\Jiho Park\AppData\LocalLow\Unity\ProjectMoon_LimbusCompany"
KR    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\kr"
EN    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\en"
UNITY_VERSION = "6000.3.12f1"
SKILL_LEVELS = (3, 4)
# ================

if len(sys.argv) < 2:
    print("사용법: python extract_ego.py <ID>   예) python extract_ego.py 20610"); sys.exit(1)
ID   = sys.argv[1].strip()
CID  = ID[1:3]                 # 로컬라이즈 파일용 (zero-padded: 06)
CIDN = str(int(CID))           # 캐시 TextAsset용 (unpadded: 6)
BASE = r"C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트"
OUT  = os.path.join(BASE, f"output_{ID}")
os.makedirs(OUT, exist_ok=True)
UnityPy.config.FALLBACK_UNITY_VERSION = UNITY_VERSION

def load_list(dirpath, fn):
    p = os.path.join(dirpath, fn)
    if not os.path.exists(p): return []
    try: return json.load(open(p, encoding="utf-8")).get("dataList", [])
    except: return []
krl = lambda fn: load_list(KR, fn)
enl = lambda fn: load_list(EN, fn.replace("KR_", "EN_", 1))

tagmap = {}
for it in krl("KR_BattleKeywords.json"): tagmap[it["id"]] = it["name"]
for it in krl("KR_SkillTag.json"):       tagmap[it["id"]] = it["name"]   # "[사용시]"처럼 대괄호 포함 그대로
def clean(t):
    if not t: return ""
    t = re.sub(r'</?(style|noparse)[^>]*>', '', t)
    t = re.sub(r'\[([A-Za-z0-9_]+)\]', lambda m: tagmap.get(m.group(1), '['+m.group(1)+']'), t)
    return t

SIN     = {"CRIMSON":"분노", "SCARLET":"색욕", "AMBER":"나태", "SHAMROCK":"탐식", "AZURE":"우울", "INDIGO":"오만", "VIOLET":"질투"}
SIN_ORD = ["CRIMSON", "SCARLET", "AMBER", "SHAMROCK", "AZURE", "INDIGO", "VIOLET"]
ATK     = {"SLASH":"참격", "PENETRATE":"관통", "HIT":"타격"}
RESIST_LABEL = {2.0:"취약", 1.0:"보통", 0.75:"견딤", 0.5:"내성"}   # 관측된 값만. 그 외는 "?<값>"으로 출력

# ---------- 캐시 1회 순회 ----------
files = [os.path.join(dp, f) for dp, dn, fn in os.walk(CACHE) for f in fn]
ego_static = skill_static = passive_static = None
img_saved = 0
def script_text(d):
    raw = d.m_Script if hasattr(d, "m_Script") else d.script
    return raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")

print(f"[{ID}] 캐시 {len(files)}개 스캔중... (이미지 + E.G.O 데이터)")
for i, p in enumerate(files, 1):
    if i % 500 == 0: print(f"  {i}/{len(files)}  (이미지 {img_saved}장)")
    try: env = UnityPy.load(p)
    except: continue
    for obj in env.objects:
        if obj.type.name != "TextAsset": continue
        try: d = obj.read(); nm = getattr(d, "m_Name", "")
        except: continue
        try:
            if nm == f"ego-{CIDN}" and ego_static is None:
                hit = [x for x in json.loads(script_text(d)).get("list", []) if str(x.get("id")) == ID]
                if hit: ego_static = hit[0]
            elif nm == f"ego-skill-{CIDN}" and skill_static is None:
                lst = json.loads(script_text(d)).get("list", [])
                skill_static = {x["id"]: x for x in lst if str(x.get("id","")).startswith(ID)} or None
            elif nm == "passive-ego" and passive_static is None:
                lst = json.loads(script_text(d)).get("list", [])
                passive_static = {x["id"]: x for x in lst if str(x.get("id","")).startswith(ID)} or None
        except: pass
    # E.G.O 이미지(_cg, _e_cg, _awaken_profile, _erosion_profile, _profile_summary)는 전부 CDN용 webp
    # (egoCdnImage.ts가 .webp 고정 조회). 숫자 전용 파일명이 나오면 png 유지.
    try:
        for path, obj in env.container.items():
            low = path.lower()
            if ID in low and low.endswith(".png"):
                try:
                    stem = os.path.splitext(os.path.basename(path))[0]
                    out_name = stem + (".png" if re.fullmatch(r"\d+(_\d+)?", stem) else ".webp")
                    obj.read().image.save(os.path.join(OUT, out_name))
                    img_saved += 1
                except: pass
    except: pass
print(f"  이미지 {img_saved}장 저장 -> {OUT}")

# ---------- 텍스트 소스 ----------
ego    = next((x for x in krl("KR_Egos.json") if str(x.get("id")) == ID), {})
ego_en = next((x for x in enl("KR_Egos.json") if str(x.get("id")) == ID), {})
getc   = [x["content"] for x in krl("KR_EGO_Get_Condition.json") if str(x.get("id","")).startswith(ID)]
skills_txt = {x["id"]: x for x in krl(f"KR_Skills_Ego_Personality-{CID}.json") if str(x.get("id","")).startswith(ID)}
passives   = [x for x in krl("KR_Passive_Ego.json") if str(x.get("id","")).startswith(ID)]

def eff(entries, want, key):
    """gaksungLevel/level <= want 중 key를 가진 가장 높은 항목의 값 (필드별 fill-down)."""
    cand = [e for e in entries if isinstance(e.get(key[0]), int) and e[key[0]] <= want and key[1] in e]
    return max(cand, key=lambda e: e[key[0]])[key[1]] if cand else None

def skill_nums(sid, want):
    if not skill_static or sid not in skill_static: return None
    sd = skill_static[sid].get("skillData", [])
    g = lambda k: eff(sd, want, ("gaksungLevel", k))
    coins = g("coinList") or []
    sign = lambda c: c.get("scale", 0) * (-1 if c.get("operatorType") == "SUB" else 1)
    unbreak = [ci for ci, c in enumerate(coins, 1)
               if any(s.get("scriptName") == "SuperCoin" for s in c.get("abilityScriptList", []))]
    cps = sorted({sign(c) for c in coins})
    if len(cps) > 1: print(f"  [경고] {sid} Lv{want}: 코인별 코인위력 불일치 {cps} — coinpower는 첫 코인 값")
    return {
        "prop": SIN.get(g("attributeType"), g("attributeType")),
        "type": ATK.get(g("atkType"), g("atkType")),
        "power": g("defaultValue"),
        "coinpower": sign(coins[0]) if coins else 0,
        "coinpowers": cps,
        "coin": len(coins),
        "weight": g("targetNum"),
        "mental": g("mpUsage"),
        "levelCorrection": g("skillLevelCorrection"),
        "unbreakable": unbreak,
    }

L = []
L.append("="*60)
L.append(f"# {ego.get('name','')} (ID {ID})" + (f" / {ego_en.get('name','')}" if ego_en.get('name') else ""))
L.append("="*60)
L.append("\n## 기본 정보")
L.append(f"- E.G.O명(KR): {ego.get('name','')}")
if ego_en.get("name"): L.append(f"- E.G.O명(EN): {ego_en['name']}")
L.append(f"- 설명: {ego.get('desc','')}")
if ego_static:
    L.append(f"- 등급(egorank): {ego_static.get('egoType','?')}   |   시즌: {ego_static.get('season','?')}   |   updatedDate: {ego_static.get('updatedDate','')} (패치 데이터 날짜 — 출시일 아님, birth는 나무위키 출시시기 사용)")
if getc:
    L.append("- 획득 방법:")
    for v in getc: L.append(f"    · {v}")
else:
    L.append("- 획득 방법: (게임 데이터 없음 — 나무위키 획득방법 사용)")

if ego_static:
    rmap = {r["type"]: r["value"] for r in ego_static.get("attributeResistList", [])}
    labels = [RESIST_LABEL.get(float(rmap.get(t, 1)), f"?{rmap.get(t)}") for t in SIN_ORD]
    L.append("\n## 내성 (분노, 색욕, 나태, 탐식, 우울, 오만, 질투)")
    L.append(f"- resistance: {json.dumps(labels, ensure_ascii=False)}")
    L.append("- raw: " + ", ".join(f"{SIN[t]} x{rmap.get(t)}" for t in SIN_ORD))
    cmap = {r["attributeType"]: r["num"] for r in ego_static.get("requirementList", [])}
    L.append("\n## 코스트 (분노, 색욕, 나태, 탐식, 우울, 오만, 질투)")
    L.append(f"- cost: {json.dumps([cmap.get(t, 0) for t in SIN_ORD])}")

slots = []
if ego_static:
    slots = [("각성", ego_static.get("awakeningSkillId")), ("침식", ego_static.get("corrosionSkillId"))]
else:
    slots = [("각성" if str(sid)[-2] == "1" else "침식", sid) for sid in sorted(skills_txt)]

L.append("\n## 스킬 (" + ", ".join(f"Lv{n}" for n in SKILL_LEVELS) + ")")
L.append("(prop/type/power/coinpower/coin/weight/mental/파괴불가는 게임 데이터 기준 자동 산출. attack(추정)은 60+levelCorrection 공식 — 나무위키 공격레벨과 대조 확인)")
for label, sid in slots:
    if not sid: continue
    sk = skills_txt.get(sid, {})
    L.append(f"\n[{label} {sid}]  -> {'skill1' if label == '각성' else 'skill2'}")
    for want in SKILL_LEVELS:
        n = skill_nums(sid, want)
        lv = [x for x in sk.get("levelList", []) if isinstance(x.get("level"), int) and x["level"] <= want]
        e = max(lv, key=lambda x: x["level"]) if lv else None
        if n:
            lc = n["levelCorrection"]
            atk = f"{60 + lc}({lc - 5:+d})" if isinstance(lc, int) else "?"   # 가설(20610 기준): 레벨 60+보정, 괄호는 65 대비 차이
            L.append(f"  ▶ Lv{want} 수치: prop:{n['prop']} · type:{n['type']} · power:{n['power']} · coinpower:{n['coinpower']:+d} · coin:{n['coin']} · weight:{n['weight']} · mental:{n['mental']} · attack(추정):{atk} [levelCorrection:{lc}]"
                     + (f" · 파괴불가코인:{n['unbreakable']}" if n['unbreakable'] else "")
                     + (f" · ⚠코인별 코인위력:{n['coinpowers']}" if len(n['coinpowers']) > 1 else ""))
        if not e: continue
        note = "" if e["level"] == want else f"   (Lv{e['level']} 데이터 - 이 레벨에서 변경 없음)"
        L.append(f"  ▶ Lv{want} 텍스트 - {e.get('name','')}{note}")
        for ln in clean(e.get("desc","")).split("\n"):
            if ln.strip(): L.append(f"     {ln}")
        for ci, coin in enumerate(e.get("coinlist", []), 1):
            for cd in coin.get("coindescs", []):
                L.append(f"     [코인{ci}] {clean(cd['desc'])}")

if passives:
    L.append("\n## 패시브")
    for pv in passives:
        req = (passive_static or {}).get(pv["id"], {}).get("requireIDList", [])
        L.append(f"\n[{pv['id']}] {pv.get('name','')}" + (f"   (조건:{req})" if req else ""))
        for ln in clean(pv.get("desc","")).split("\n"):
            L.append(f"   {ln}" if ln.strip() else "")

open(os.path.join(OUT, f"{ID}_전체데이터.txt"), "w", encoding="utf-8").write("\n".join(L))
print(f"[{ID}] 텍스트 저장 -> {os.path.join(OUT, ID + '_전체데이터.txt')}")
print("완료.")
