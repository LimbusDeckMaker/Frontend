# -*- coding: utf-8 -*-
# Limbus 인격 통합 추출기 (이미지 + 텍스트)
# 사용법:  python extract_id.py 10816
#   -> output_10816\ 에 이미지 전부 + 10816_전체데이터.txt 저장
#
# 스킬은 Lv3, Lv4만 출력. 이미지는 해당 ID 포함 png 전부.
# 주의: 스킬 levelList 는 '텍스트가 바뀌는 레벨'만 담는다.
#       Lv3 항목이 없으면 Lv2(이하 최대) 항목이 곧 Lv3 실효 데이터.
#
# 구조화 메타(역할/공격유형/코인 수)는 personality-skill-<CID> 캐시에서 가져온다.
# 죄악속성(attributeType 원본값)과 패시브 자원(poss/posstype)은 이 캐시에 없어
# 여전히 나무위키 HTML/수동 입력이 필요 — 아래서 raw 값만 참고용으로 출력한다.

import sys, os, json, re, warnings, UnityPy
warnings.filterwarnings("ignore")

# ===== 설정 =====
CACHE = r"C:\Users\Jiho Park\AppData\LocalLow\Unity\ProjectMoon_LimbusCompany"
KR    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\kr"
EN    = r"C:\Program Files (x86)\Steam\steamapps\common\Limbus Company\LimbusCompany_Data\Assets\Resources_moved\Localize\en"
UNITY_VERSION = "6000.3.12f1"
SKILL_LEVELS = (3, 4)   # 출력할 스킬 레벨
# ================

if len(sys.argv) < 2:
    print("사용법: python extract_id.py <ID>   예) python extract_id.py 10816"); sys.exit(1)
ID  = sys.argv[1].strip()
CID = ID[1:3] if len(ID) >= 3 else ID          # characterId (10816 -> 08)
BASE = r"C:\Users\Jiho Park\OneDrive - pusan.ac.kr\바탕 화면\업데이트"
OUT  = os.path.join(BASE, f"output_{ID}")
os.makedirs(OUT, exist_ok=True)
UnityPy.config.FALLBACK_UNITY_VERSION = UNITY_VERSION

# ---------- 텍스트 소스 (게임 설치폴더) ----------
def krl(fn):
    p = os.path.join(KR, fn)
    if not os.path.exists(p): return []
    try: return json.load(open(p, encoding="utf-8")).get("dataList", [])
    except: return []

def enl(fn):
    p = os.path.join(EN, fn.replace("KR_", "EN_", 1))
    if not os.path.exists(p): return []
    try: return json.load(open(p, encoding="utf-8")).get("dataList", [])
    except: return []

tagmap = {}
for it in krl("KR_BattleKeywords.json"): tagmap[it["id"]] = it["name"]
for it in krl("KR_SkillTag.json"):       tagmap[it["id"]] = it["name"]   # 이미 "[사용시]"처럼 대괄호 포함 (strip 금지 - identityData.json 표기와 일치시켜야 함)
def clean(t):
    if not t: return ""
    t = re.sub(r'</?style[^>]*>', '', t)
    t = re.sub(r'\[([A-Za-z0-9_]+)\]', lambda m: tagmap.get(m.group(1), '['+m.group(1)+']'), t)
    return t

ASSOC = {"LE_ROUGE":"르루주", "SISYPHE":"시지프"}   # 필요시 추가
RESIST = {"SLASH":"참격", "PENETRATE":"관통", "HIT":"타격"}
ROLE   = {"ATTACK":"공격", "COUNTER":"반격", "GUARD":"가드", "EVADE":"회피"}
def rlabel(v): return "취약" if v >= 2 else ("내성" if v <= 0.5 else "보통")

# ---------- 캐시 1회 순회: 이미지 저장 + static 데이터 수집 ----------
files = [os.path.join(dp, f) for dp, dn, fn in os.walk(CACHE) for f in fn]
static = None
skill_static = None    # personality-skill-<CID> -> {id: skill entry}
passive_static = None  # personality-passive-<CID> -> {personalityID: entry}
img_saved = 0
print(f"[{ID}] 캐시 {len(files)}개 스캔중... (이미지 추출 + 스탯 데이터)")
for i, p in enumerate(files, 1):
    if i % 500 == 0: print(f"  {i}/{len(files)}  (이미지 {img_saved}장)")
    try: env = UnityPy.load(p)
    except: continue
    for obj in env.objects:
        tn = obj.type.name
        if tn == "TextAsset":
            try:
                d = obj.read(); nm = getattr(d, "m_Name", "")
            except: continue
            if nm == f"personality-{CID}" and static is None:
                raw = d.m_Script if hasattr(d, "m_Script") else d.script
                t = raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")
                try:
                    lst = json.loads(t).get("list", [])
                    hit = [x for x in lst if str(x.get("id","")) == ID]
                    if hit: static = hit[0]
                except: pass
            elif nm == f"personality-skill-{CID}" and skill_static is None:
                raw = d.m_Script if hasattr(d, "m_Script") else d.script
                t = raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")
                try:
                    lst = json.loads(t).get("list", [])
                    skill_static = {x["id"]: x for x in lst if str(x.get("id","")).startswith(ID)}
                except: pass
            elif nm == f"personality-passive-{CID}" and passive_static is None:
                raw = d.m_Script if hasattr(d, "m_Script") else d.script
                t = raw if isinstance(raw, str) else bytes(raw).decode("utf-8", "replace")
                try:
                    lst = json.loads(t).get("list", [])
                    hit = [x for x in lst if str(x.get("personalityID","")) == ID]
                    if hit: passive_static = hit[0]
                except: pass
    # images via container paths
    # 스킬/패시브 아이콘(파일명이 숫자 전용, 예: 1081601.png, 1081605_4.png)은 png 그대로 저장
    # (getSkillImagePath.ts가 .png 고정 조회). 그 외 초상화류(_normal/_gacksung 등)는 webp로 저장
    # (identityCdnImage.ts가 CDN에서 .webp 고정 조회).
    try:
        for path, obj in env.container.items():
            low = path.lower()
            if ID in low and low.endswith(".png"):
                try:
                    base = os.path.basename(path)
                    stem = os.path.splitext(base)[0]
                    if re.fullmatch(r"\d+(_\d+)?", stem):
                        out_name = base
                    else:
                        out_name = stem + ".webp"
                    obj.read().image.save(os.path.join(OUT, out_name))
                    img_saved += 1
                except: pass
    except: pass
print(f"  이미지 {img_saved}장 저장 -> {OUT}")

# ---------- 텍스트 조립 ----------
def find_id(lst): return [x for x in lst if ID in json.dumps(x, ensure_ascii=False)]
pers = find_id(krl("KR_Personalities.json"))
per  = pers[0] if pers else {}
pers_en = find_id(enl("KR_Personalities.json"))
per_en  = pers_en[0] if pers_en else {}
getc = [x["content"] for x in krl("KR_Personality_Get_Condition.json") if ID in str(x.get("id",""))]
passives = [x for x in krl("KR_Passives.json") if str(x.get("id","")).startswith(ID)]
skills   = [x for x in krl("KR_Skills_personality-"+CID+".json") if str(x.get("id","")).startswith(ID)]
intro = [x for x in krl("KR_IntroductionPreset.json") if "열광하도록" in x.get("content","")]
_a0 = static["associationList"][0] if static and static.get("associationList") else ""
ticket = intro[0]["content"].replace("{0}", ASSOC.get(_a0, _a0)) if intro else ""

L = []
L.append("="*60)
def fmt_title(t): return t.replace("::\n", "::").replace("\n", " ")
title    = fmt_title(per.get("title",""))
title_en = fmt_title(per_en.get("title",""))
L.append(f"# {title} {per.get('name','')} (ID {ID})")
if title_en: L.append(f"# {title_en} {per_en.get('name','')}")
L.append("="*60)
L.append("\n## 기본 정보")
if per:
    L.append(f"- 수감자: {per.get('name','')}" + (f" / {per_en.get('name','')}" if per_en.get('name') else ""))
    L.append(f"- 인격명(KR): {title}")
    if title_en: L.append(f"- 인격명(EN): {title_en}")
    L.append(f"- 설명: {per.get('desc','')}")
if static:
    L.append(f"- 시즌: {static.get('season','?')}   |   등급: {static.get('rank','?')}성   |   출시: {str(static.get('updatedDate',''))}")
    L.append(f"- 특성 키워드: {', '.join(ASSOC.get(a,a) for a in static.get('associationList',[]))}")
    L.append(f"- 스킬 키워드: {', '.join(static.get('skillKeywordList',[]))}")
if ticket: L.append(f"- 티켓 인사말: \"{ticket}\"")
if getc:
    L.append("- 획득 방법:")
    for v in getc: L.append(f"    · {v}")

if static:
    L.append("\n## 스테이터스 (최대 레벨 65 기준)")
    hp = static.get("hp", {})
    if hp: L.append(f"- 체력: {round(hp.get('defaultStat',0)+hp.get('incrementByLevel',0)*65)}")
    if static.get("minSpeedList"): L.append(f"- 속도: {static['minSpeedList'][-1]} - {static['maxSpeedList'][-1]}")
    L.append(f"- 방어 레벨: 65 (+{static.get('defCorrection',0)})")
    ri = static.get("resistInfo",{}).get("atkResistList",[])
    if ri:
        L.append("- 내성(저항):")
        for r in ri: L.append(f"    · {RESIST.get(r['type'],r['type'])}: {rlabel(r['value'])} [x{r['value']}]")

# levelList 는 변경점만 기록 -> 요청 레벨 이하의 최대 항목이 그 레벨의 실효 데이터
def eff_level(levels, want):
    cand = [lv for lv in levels if isinstance(lv.get("level"), int) and lv["level"] <= want]
    return max(cand, key=lambda x: x["level"]) if cand else None

# 구조화 메타: gaksungLevel=1(기본) 항목에서 역할/공격유형/속성 원본값을 읽고,
# 코인 수는 요청 레벨 이하에서 coinList가 있는 가장 높은 gaksungLevel 항목을 따른다(텍스트와 동일한 '이하 최대' 규칙).
def skill_meta(sid, want):
    if not skill_static or sid not in skill_static: return None
    sd = skill_static[sid].get("skillData", [])
    if not sd: return None
    base = next((e for e in sd if e.get("gaksungLevel") == 1), sd[0])
    coin_cand = [e for e in sd if isinstance(e.get("gaksungLevel"), int) and e["gaksungLevel"] <= want and e.get("coinList")]
    ncoin = len(max(coin_cand, key=lambda e: e["gaksungLevel"])["coinList"]) if coin_cand else len(base.get("coinList", []))
    return {
        "role": ROLE.get(base.get("defType"), base.get("defType","?")),
        "atktype": RESIST.get(base.get("atkType"), base.get("atkType","?")),
        "attr_raw": base.get("attributeType","?"),
        "coin": ncoin,
        "require": skill_static[sid].get("requireIDList", []),
    }

if skills:
    L.append("\n## 스킬 (" + ", ".join(f"Lv{n}" for n in sorted(SKILL_LEVELS)) + ")")
    if skill_static:
        L.append("(역할/유형/코인 수는 게임 데이터 기준 자동 산출. 속성raw는 미해독 원본값 — 죄악속성은 나무위키/수동 확인 필요)")
    for sk in skills:
        groups = []                       # [(요청레벨 목록, 실효 항목)]
        for want in sorted(SKILL_LEVELS):
            e = eff_level(sk.get("levelList", []), want)
            if e is None: continue        # 이 레벨엔 아직 스킬이 없음
            if groups and groups[-1][1] is e: groups[-1][0].append(want)
            else: groups.append(([want], e))
        if not groups: continue
        L.append(f"\n[스킬 {str(sk['id'])[-2:]}]")
        meta = skill_meta(sk["id"], max(SKILL_LEVELS))
        if meta:
            req = f" · 조건:{meta['require']}" if meta["require"] else ""
            L.append(f"  (역할:{meta['role']} · 유형:{meta['atktype']} · 속성raw:{meta['attr_raw']} · 코인:{meta['coin']}개{req})")
        for labels, e in groups:
            tag  = "·".join(f"Lv{n}" for n in labels)
            note = "" if e["level"] in labels else f"   (Lv{e['level']} 데이터 - 이 레벨에서 변경 없음)"
            L.append(f"  ▶ {tag} - {e.get('name','')}{note}")
            for ln in clean(e.get("desc","")).split("\n"):
                if ln.strip(): L.append(f"     {ln}")
            for ci, coin in enumerate(e.get("coinlist",[]), 1):
                for cd in coin.get("coindescs",[]):
                    L.append(f"     [코인{ci}] {clean(cd['desc'])}")

# 패시브 ID 끝 2자리: 0x/1x = 패시브, 2x/3x = 서포트 패시브 슬롯
def is_support(pid): return str(pid)[-2] in "23"

def dump_passives(items, head):
    if not items: return
    L.append(f"\n## {head}")
    for pv in items:
        L.append(f"\n[{pv['id']}] {pv.get('name','')}")
        for ln in clean(pv.get("desc","")).split("\n"):
            if ln.strip(): L.append(f"   {ln}")
        if pv.get("flavor"): L.append(f"   (플레이버: {pv['flavor'].replace(chr(10),' ')})")

dump_passives([x for x in passives if not is_support(x["id"])], "패시브")
dump_passives([x for x in passives if is_support(x["id"])], "서포트 패시브")

if passive_static:
    L.append("\n## 패시브 슬롯 (게임 데이터 기준, 참고용)")
    for row in passive_static.get("battlePassiveList", []):
        L.append(f"  · 각성Lv{row.get('level')}: {row.get('passiveIDList')}")
    for row in passive_static.get("supporterPassiveList", []):
        L.append(f"  · 서포트 각성Lv{row.get('level')}: {row.get('passiveIDList')}")

out = "\n".join(L)
open(os.path.join(OUT, f"{ID}_전체데이터.txt"), "w", encoding="utf-8").write(out)
print(f"[{ID}] 텍스트 저장 -> {os.path.join(OUT, ID+'_전체데이터.txt')}")
print("완료.")
