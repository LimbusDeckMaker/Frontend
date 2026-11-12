---
description: 인격 게임 ID 목록(1xxxx)으로 메인 배너(MainCarousel MAIN_BANNERS) 갱신 — 인자 순서 = 배너 순서, 영상 구간은 /main/youtube videoTime 자동 배정. E.G.O는 배너에 넣지 않음
argument-hint: <인격ID1> <인격ID2> ... (예: 11017 10316 11116)
allowed-tools: Read, Edit, Grep, Glob, Bash
---

# Main Banner Workflow

메인 배너 데이터(`src/components/main/banner/MainCarousel.tsx`의 `MAIN_BANNERS`)를 인격 게임 ID 기준으로 통째 교체한다.

## 규칙

- **인격만 배너에 넣는다. E.G.O(`2xxxx`)는 추가하지 않는다** — 인자에 섞여 오면 제외하고 리포트에 "E.G.O 제외"로 적는다.
- 대상 인격이 **운영 DB에 이미 동기화**되어 있어야 한다(`/data:identity-data` 후 백엔드 반영 완료). DB에 없으면 링크 id를 알 수 없으므로 중단 — id 추측 금지.
- 배너 이미지(`<ID>_gacksung.webp`)가 CDN(R2)에 업로드되어 있어야 한다.
- 영상은 배너 데이터에 쓰지 않는다. `MainCarousel`이 `/main/youtube`의 `videoTime`으로 배너 순서대로 구간을 자동 배정한다(`src/lib/bannerVideo.ts`: 배너 i = `videoTime[i]` ~ `videoTime[i+1]`, 마지막은 영상 끝까지, 구간 없는 배너는 이미지만).

## 실행 순서

1. **입력 확인**
   - `$ARGUMENTS`: 공백 구분 5자리 인격 게임 ID(`1` + 수감자 2자리 + 순번 2자리), 배너 순서 그대로.
   - `2xxxx`(E.G.O)는 제외. 남는 인격 ID가 없거나 5자리 숫자가 아니면 `AskUserQuestion`.

2. **배너 객체 생성 (DB 조회 + CDN 확인)** — 아래 스크립트를 프로젝트 루트에서 실행. 인자만 바꾼다.
   - 운영 API(`.env`의 `NEXT_PUBLIC_API_URL`)는 Render라 첫 요청이 30~60초 걸릴 수 있다(cold start).
   - `GET /dictionary/my-identity` → `afterImage` 파일명이 `<ID>_gacksung*.webp`인 항목.
   - `title` = `<인격명> <수감자>` (예: `쐐기 사무소 해결사 싱클레어`).
   - `emblemUrl` = `/assets/profile/logo/<n>.webp`, `n` = `src/constants/sinners.json`에서 수감자(KR) index + 1.
   - 이미지 URL은 HEAD로 200 확인.

   ```bash
   node - 11017 10316 11116 <<'EOF'
   const fs = require("fs");
   const args = process.argv.slice(2);
   const egos = args.filter((i) => /^2\d{4}$/.test(i));
   const ids = args.filter((i) => /^1\d{4}$/.test(i));
   const bad = args.filter((i) => !/^[12]\d{4}$/.test(i));
   if (egos.length) console.log(`EGO_SKIPPED ${egos.join(" ")}`);
   if (bad.length) { console.log(`INVALID_ID ${bad.join(" ")}`); process.exitCode = 1; }
   const env = Object.fromEntries(
     fs.readFileSync(".env", "utf8").split(/\r?\n/)
       .map((l) => l.match(/^(NEXT_PUBLIC_\w+)\s*=\s*"?([^"]*)"?/)).filter(Boolean)
       .map((m) => [m[1], m[2]])
   );
   const API = env.NEXT_PUBLIC_API_URL, CDN = env.NEXT_PUBLIC_CDN_URL;
   const sinners = JSON.parse(fs.readFileSync("src/constants/sinners.json", "utf8"));
   const file = (u) => (u ?? "").split("?")[0].split("/").pop();
   (async () => {
     const r = await fetch(API + "/dictionary/my-identity", { signal: AbortSignal.timeout(90000) });
     if (!r.ok) throw new Error(`/dictionary/my-identity → HTTP ${r.status}`);
     const d = await r.json();
     const identities = Array.isArray(d) ? d : (d.list ?? []);
     const out = [];
     for (const id of ids) {
       const hit = identities.find((x) => file(x.afterImage).startsWith(`${id}_gacksung`));
       if (!hit) { console.log(`NOT_IN_DB ${id}`); process.exitCode = 1; continue; }
       const dir = hit.afterImage.split("?")[0].replace(/\/[^/]+$/, "");
       const imageUrl = `${dir}/${id}_gacksung.webp`;
       const head = await fetch(imageUrl, { method: "HEAD", signal: AbortSignal.timeout(20000) });
       if (!head.ok) { console.log(`IMAGE_MISSING ${id} ${head.status} ${imageUrl}`); process.exitCode = 1; }
       const n = sinners.findIndex((s) => s.name === hit.character) + 1;
       if (!n) { console.log(`SINNER_UNKNOWN ${id} ${hit.character}`); process.exitCode = 1; }
       out.push([
         "  {",
         `    imageUrl: \`\${process.env.NEXT_PUBLIC_CDN_URL}${imageUrl.slice(CDN.length)}\`,`,
         `    title: "${hit.name} ${hit.character}",`,
         `    linkPath: "/identity/${hit.id}",`,
         `    linkText: "도감 바로가기",`,
         `    emblemUrl: "/assets/profile/logo/${n}.webp",`,
         "  },",
       ].join("\n"));
       console.log(`OK ${id} → identity ${hit.id} ${hit.name} ${hit.character}`);
     }
     const yt = await fetch(API + "/main/youtube", { signal: AbortSignal.timeout(90000) }).then((res) => res.json()).catch(() => null);
     const v = Array.isArray(yt) ? yt[0] : yt;
     console.log(`VIDEO ${v?.videoId ?? "-"} videoTime=${JSON.stringify(v?.videoTime ?? null)} banners=${ids.length}`);
     console.log("----- MAIN_BANNERS -----\n" + out.join("\n"));
   })();
   EOF
   ```
   - `NOT_IN_DB` / `IMAGE_MISSING` / `SINNER_UNKNOWN` / `INVALID_ID`가 하나라도 있으면 파일을 고치지 말고 보고.
   - `EGO_SKIPPED`는 정상 — 리포트에 제외 목록으로 적는다.

3. **`MAIN_BANNERS` 교체**
   - `MainCarousel.tsx`를 Read 후, `const MAIN_BANNERS: BannerData[] = [` ~ `];` 사이 원소 전체를 스크립트 출력(`----- MAIN_BANNERS -----` 아래)으로 Edit 교체.
   - `APRIL_FOOL_BANNERS`, 영상 로직은 손대지 않는다. 배너 객체에 `videoId`/`videoStart`/`videoEnd`를 넣지 않는다.

4. **영상 구간 대조**
   - 스크립트 `VIDEO` 줄의 `videoTime` 개수와 배너 수 비교.
     - 같음 → 배너 i = `videoTime[i]` ~ `videoTime[i+1]`(마지막은 끝까지).
     - `videoTime` < 배너 수 → 남는 배너는 이미지만. 경고.
     - `videoTime` > 배너 수 → 마지막 배너도 다음 경계에서 끝나고 남는 구간은 재생되지 않음. 경고.
     - `videoTime` 없음 → 첫 배너만 영상 전체. 경고.
   - 영상 구간 변경은 백엔드(`/main/youtube`) 몫 — 프론트에서 구간을 하드코딩하지 않는다.

5. **검증**
   - `npx eslint src/components/main/banner/MainCarousel.tsx`
   - `npx tsc --noEmit -p .`
   - `npx vitest run --project unit src/lib/bannerVideo.test.ts`

6. **완료 리포트**
   - 배너 순서표: 게임 ID → DB id/title/emblem + 배정된 영상 구간(초).
   - 제외된 E.G.O ID, 경고(영상 개수 불일치, 이미지 누락 등).

인자: $ARGUMENTS
