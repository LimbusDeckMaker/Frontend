# Drive 에셋 브라우저 다운로드 방식 (Claude in Chrome)

구글 드라이브의 인격 에셋(PNG)을 **브라우저 자동화(Claude in Chrome)** 로 내려받는 방법.
Drive 커넥터/CLI 직접 접근이 막혔을 때의 우회 경로다.

---

## 접근 수단 비교

| 수단 | 가능 여부 | 비고 |
|---|---|---|
| Google Drive 커넥터 | △ | `search_files`/`read_file_content`/`download_file_content` 제공. 단, 세션에서 도구 로드가 안 되는 경우가 있었음 |
| Claude in Chrome | ○ | 로그인된 브라우저로 폴더 열람·다운로드. 실제 동작 확인됨 |
| `web_fetch` | ✕ | 비공개 폴더는 인증 필요 → 불가 |

---

## 사전 준비
- 크롬 확장(Claude in Chrome) 설치 및 연결.
- 대상 드라이브 계정에 로그인된 상태.

---

## 절차

1. **브라우저 선택**: `list_connected_browsers` → 사용자 확인 → `select_browser(deviceId)`.
2. **탭 그룹 생성**: `tabs_context_mcp(createIfEmpty=true)` 로 작업용 탭 확보.
3. **폴더 열기**: `navigate(folderUrl)`. Drive는 SPA라 로드 후 `get_page_text` 로 파일/폴더 목록 확인.
4. **하위 폴더 진입**: 입력 문자열과 같은 이름의 하위 폴더 `data-id` 추출 →
   `https://drive.google.com/drive/folders/<folderId>` 로 `navigate`.
5. **파일 목록 추출**: 폴더 안에서 `id::name` 쌍 추출(아래 스니펫).
6. **파일 다운로드**: 각 파일을 직접 다운로드 URL로 받는다.
   `https://drive.google.com/uc?export=download&id=<FILE_ID>` 로 `navigate`.
   → 첨부(attachment) 응답이라 탭은 폴더 페이지에 머무른 채 파일만 다운로드된다.
   `browser_batch` 로 여러 navigate를 한 번에 묶어 처리.

### 폴더 안 `id::name` 추출 JS
```js
const rows = Array.from(document.querySelectorAll('[data-id]'));
const seen = {}, out = [];
for (const r of rows) {
  const id = r.getAttribute('data-id');
  if (!id || id.length < 20 || seen[id]) continue;
  const lbl = r.getAttribute('aria-label') || r.innerText || '';
  const m = lbl.match(/[\w .\-]+\.png/i);
  if (m) { seen[id] = 1; out.push(id + '::' + m[0]); }
}
out.join('\n');
```

### 하위 폴더 ID 찾기 JS
```js
const target = '<문자열>';
const el = Array.from(document.querySelectorAll('[data-id]'))
  .find(e => ((e.getAttribute('aria-label') || e.textContent || '')).includes(target));
el && el.getAttribute('data-id');
```

---

## 확인된 폴더 구조 (오티스 예시)
- **폴더 1 "Identities"**: 인격명 폴더가 직접 나열됨. 해당 인격 폴더로 진입.
  - 그 안: `11115_*` 9개 + `middlefinger_father_outis_*` 15개 = PNG 24개.
- **폴더 2 "<Sinner>"**(영문, 예 `Outis`): 동일한 인격명 폴더가 나열됨.
  - 그 안: `1111501`~`1111509` 계열 PNG 20개.

---

## 제약 / 주의

- **다운로드 위치**: 크롬 기본 다운로드 폴더로 떨어진다. 레포 경로로 자동 배치하려면
  크롬 다운로드 위치를 레포 내부로 지정하고 "다운로드 전 위치 확인"을 꺼야 한다.
- **webp 변환**: 브라우저 캔버스 변환은 Drive 이미지 CORS 타이팅 때문에 불안정 → 변환은 CLI(`cwebp`/Pillow) 권장.
- **바이너리 저장**: 파일시스템 MCP `write_file`은 텍스트 기반이라 이미지(바이너리)를 레포에 직접 쓸 수 없다.
- **다운로드 목록 확인 불가**: `navigate`가 `https://` 접두사를 강제로 붙여 `chrome://downloads` 를 열 수 없다.
- **다중 다운로드**: 여러 파일을 연속으로 받으면 크롬의 "여러 파일 다운로드 허용" 권한 칩이 뜰 수 있다 → 허용 필요.
  같은 파일 재다운로드는 `name (1).png` 식 중복을 만드니 한 번씩만 받도록 주의.

---

## 권장
안정성은 **CLI(Drive API / `gdown`)로 일괄 다운로드 → 변환 → 저장**이 가장 높다.
브라우저 방식은 커넥터/CLI가 불가할 때의 우회용으로 사용한다.
저장 위치 규칙은 데이터 워크플로 문서의 §5(에셋)와 동일하다:
`public/assets/drive/sinners/<Sinner>/<문자열>/`.
