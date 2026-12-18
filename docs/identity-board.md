> ⚠️ **이 문서는 초기(인격 전용 `identity_board`) 설계 기록입니다.**
> 현재는 인격·에고 통합 구조 **`review_board` / `review_board_report`** 로 마이그레이션되었습니다.
> (좋아요는 별도 테이블 없이 `review_board.like_count` 컬럼으로 관리, 대상 구분은 `target_type`+`identity_id`)
> 최신 스키마는 `docs/migrations/review_board.sql` 을 참고하세요.
> **API(`/api/posts/**`)는 이제 백엔드(Spring)가 처리합니다.** 프론트는 같은 경로로 호출하고 `next.config.ts` rewrites가
> `BACKEND_URL`로 프록시합니다. 로그인도 백엔드 Discord OAuth2 + `accessToken` HttpOnly 쿠키로 바뀌었습니다 → [`Login.md`](../Login.md).
> 아래 §2~3의 Next Route Handler · `src/auth.ts` · `src/lib/db.ts` 관련 서술은 이전 구현 기록이며 해당 파일들은 삭제되었습니다.

# 인격 유저 평가 게시판 (`identity_board`) 설계 문서

`src/components/detail/identity/identityTab/IdentityTabs.tsx` 의 **유저 평가** 탭에서
사용되는 리뷰(게시하기) 기능의 **API 명세 / DB 구조 / 미로그인 동작**을 정리한 문서입니다.

기준 컴포넌트:

| 컴포넌트            | 역할                                                              |
| ------------------- | ----------------------------------------------------------------- |
| `ReviewInput.tsx`   | 리뷰 작성 input + **게시하기** 버튼 (`POST /api/posts`)            |
| `UserReviewCard.tsx`| 리뷰 카드 — 좋아요(`like`), 신고(`report`), 작성일/작성자 표시     |
| `IdentityTabs.tsx`  | 리뷰 목록 조회(`GET /api/posts?identity_id=`), 정렬(인기순/최신순) |

현재 프론트는 위 엔드포인트를 호출하지만 **route handler · DB 테이블이 존재하지 않습니다.**
이 문서는 그 빈 구현을 채우기 위한 스펙입니다.

---

## 1. 데이터 모델 (`Post` 타입과의 매핑)

프론트가 기대하는 응답 형태(`src/types/index.ts`):

```ts
export interface Author {
  id: string;            // discord_id
  username: string;
  avatar_url: string | null;
}

export interface Post {
  id: string;            // identity_board.id (문자열로 직렬화)
  content: string;       // 리뷰 본문
  likes: number;         // 좋아요 수 (집계값)
  isLiked: boolean;      // 현재 로그인 유저의 좋아요 여부
  created_at: string;    // ISO8601
  author: Author;        // 작성자
  isOwner: boolean;      // 현재 로그인 유저가 작성자인지
}
```

> `likes` / `isLiked` / `isOwner` 는 테이블 컬럼이 아니라 **조회 시점에 계산되는 파생 값**입니다.

---

## 2. DB 구조

기존 스키마(`baslimbus`)와 `"user"` 테이블을 전제로 합니다. (사용자 upsert는 현재 백엔드 OAuth2 로그인 시 수행 — [`Login.md`](../Login.md))
`"user"` 테이블은 `discord_id` 를 자연키로 사용합니다.

### 2.1 `identity_board` — 리뷰 본문

```sql
CREATE TABLE baslimbus.identity_board (
    id           BIGSERIAL    PRIMARY KEY,
    identity_id  BIGINT       NOT NULL,                 -- 대상 인격 ID
    discord_id   VARCHAR(32)  NOT NULL,                 -- 작성자 (= "user".discord_id)
    username     VARCHAR(64)  NOT NULL,                 -- 작성 시점 작성자 이름 스냅샷
    avatar_url   TEXT,                                  -- 작성 시점 아바타 URL 스냅샷
    content      VARCHAR(300) NOT NULL,                 -- 본문 (최대 300자, 프론트 MAX_CONTENT_LENGTH)
    report_count INTEGER      NOT NULL DEFAULT 0,       -- 누적 신고 수 (블라인드 임계치 판단용)
    is_blinded   BOOLEAN      NOT NULL DEFAULT FALSE,   -- 신고 누적/관리자 처리로 숨김 처리
    created_dt   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_dt   TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT fk_identity_board_user
        FOREIGN KEY (discord_id) REFERENCES baslimbus."user"(discord_id) ON DELETE CASCADE
);

CREATE INDEX idx_identity_board_identity   ON baslimbus.identity_board (identity_id, created_dt DESC);
CREATE INDEX idx_identity_board_discord    ON baslimbus.identity_board (discord_id);
```

> 인격 목록 조회는 항상 `identity_id` 로 필터 + 정렬하므로 복합 인덱스를 둡니다.
> `identity_id` 에 대한 FK 는 인격 테이블 PK 명칭에 맞춰 추가하세요(예: `REFERENCES baslimbus.identity(id)`).
>
> **`username` / `avatar_url` 스냅샷 이유:** 기존 `"user"` 테이블에는 `discord_id`, `avatar`, `role`, `created_dt`
> 만 있고 **`username` 컬럼이 없습니다**(설계 당시 기준 — 이름은 로그인 세션에만 존재).
> 따라서 작성자 표시명은 게시 시점의 로그인 사용자 값(이름 / 아바타)을 행에 스냅샷으로
> 저장합니다. JOIN 없이 목록을 조회할 수 있고, 작성 당시의 닉네임이 보존됩니다.

### 2.2 `identity_board_like` — 좋아요 (유저당 1회)

좋아요는 토글이며 **유저당 게시글 1회**만 허용되어야 하므로 별도 테이블로 분리합니다.
(`identity_board.likes` 컬럼을 두지 않고 이 테이블의 `COUNT` 로 집계 → 정합성 보장)

```sql
CREATE TABLE baslimbus.identity_board_like (
    board_id    BIGINT      NOT NULL,
    discord_id  VARCHAR(32) NOT NULL,
    created_dt  TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (board_id, discord_id),
    CONSTRAINT fk_like_board FOREIGN KEY (board_id)   REFERENCES baslimbus.identity_board(id)      ON DELETE CASCADE,
    CONSTRAINT fk_like_user  FOREIGN KEY (discord_id) REFERENCES baslimbus."user"(discord_id)      ON DELETE CASCADE
);
```

### 2.3 `identity_board_report` — 신고 (유저당 1회)

중복 신고를 막기 위해 동일하게 복합 PK를 사용합니다.

```sql
CREATE TABLE baslimbus.identity_board_report (
    board_id    BIGINT      NOT NULL,
    discord_id  VARCHAR(32) NOT NULL,                  -- 신고자
    reason      VARCHAR(100),                          -- (선택) 신고 사유
    created_dt  TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (board_id, discord_id),
    CONSTRAINT fk_report_board FOREIGN KEY (board_id)   REFERENCES baslimbus.identity_board(id)   ON DELETE CASCADE,
    CONSTRAINT fk_report_user  FOREIGN KEY (discord_id) REFERENCES baslimbus."user"(discord_id)   ON DELETE CASCADE
);
```

신고 시 `identity_board_report` 에 1행 추가 후, 트랜잭션 내에서
`identity_board.report_count` 를 갱신하고 임계치(예: 5회) 도달 시 `is_blinded = TRUE` 로 전환합니다.

### 2.4 ER 다이어그램

```
            "user"
          ┌───────────────┐
          │ discord_id PK │
          │ avatar        │
          │ role          │
          └──────┬────────┘
                 │ 1
                 │
        ┌────────┴───────────────────────────┐
        │ N                                   │ N
  identity_board                       identity_board_like / _report
 ┌────────────────┐                    ┌─────────────────────────┐
 │ id          PK │◄───── board_id ────│ board_id    PK(복합)    │
 │ identity_id    │                    │ discord_id  PK(복합)    │
 │ discord_id  FK │                    │ created_dt              │
 │ content        │                    └─────────────────────────┘
 │ report_count   │
 │ is_blinded     │
 │ created_dt     │
 └────────────────┘
```

---

## 3. API 명세

모든 엔드포인트는 **백엔드(Spring)** 가 구현합니다. 브라우저는 프론트 도메인의 `/api/posts/**` 로 요청하고,
`next.config.ts` rewrites가 `BACKEND_URL`(`src/lib/backendUrl.ts`)로 프록시합니다. 백엔드는 `accessToken`
HttpOnly 쿠키로 사용자를 식별합니다. 프론트 호출부는 `src/api/postsApi.ts` 입니다. 상세는 [`Login.md`](../Login.md).

> 이전에는 `src/app/api/posts/**` Next Route Handler에서 `auth()`(`src/auth.ts`)로 세션을 읽고
> `src/lib/db.ts`(`pg.Pool`)로 직접 쿼리했습니다. 백엔드 이전으로 해당 파일들은 삭제되었습니다.
> 아래 SQL은 당시 설계 기록입니다.

공통 사항:

- 인증이 필요한 작업(작성/수정/삭제/좋아요/신고)은 로그인 쿠키가 없으면 **`401 Unauthorized`** 반환.
- `id` 는 응답에서 문자열로 직렬화(`Post.id: string`).
- 본문 길이는 서버에서도 `1..300자` 검증(프론트 `MAX_CONTENT_LENGTH = 300`).

---

### 3.1 `GET /api/posts?identity_id={id}` — 리뷰 목록 조회

특정 인격의 리뷰 목록을 반환합니다. **로그인 불필요**(비로그인 시 `isLiked`/`isOwner` 는 항상 `false`).

| 항목      | 값                                                          |
| --------- | ----------------------------------------------------------- |
| Method    | `GET`                                                       |
| Query     | `identity_id` (required, number), `sort` (`popular`\|`recent`, 기본 `recent`) |
| Auth      | 선택 (로그인 시 `isLiked`/`isOwner` 계산)                   |

> `IdentityTabs.tsx` 의 정렬 버튼(`인기순`/`최신순`)을 `sort` 파라미터로 연결하면 됩니다.
> (현재 프론트는 `sort` 를 보내지 않으므로, 우선 서버 기본값으로 두고 추후 연동)

**Response 200**

```jsonc
[
  {
    "id": "12",
    "content": "표류 인격 좋아요",
    "likes": 5,
    "isLiked": true,
    "created_at": "2026-05-31T08:00:00.000Z",
    "author": { "id": "1234567890", "username": "단테", "avatar_url": "https://cdn.discordapp.com/..." },
    "isOwner": false
  }
]
```

**SQL (예시)**

```sql
SELECT
  b.id,
  b.content,
  b.created_dt,
  b.discord_id                                   AS author_id,
  b.username,
  b.avatar_url,
  COUNT(l.discord_id)                            AS likes,
  COALESCE(BOOL_OR(l.discord_id = $2), FALSE)    AS is_liked,  -- $2 = 현재 로그인 discord_id (없으면 NULL)
  COALESCE(b.discord_id = $2, FALSE)             AS is_owner
FROM baslimbus.identity_board b
LEFT JOIN baslimbus.identity_board_like l ON l.board_id = b.id
WHERE b.identity_id = $1
  AND b.is_blinded = FALSE
GROUP BY b.id
ORDER BY
  CASE WHEN $3 = 'popular' THEN COUNT(l.discord_id) END DESC NULLS LAST,
  b.created_dt DESC;
```

> 작성자 표시값(`username`/`avatar_url`)은 `identity_board` 에 스냅샷되어 있으므로 `"user"` 테이블 JOIN 이
> 필요 없습니다. 비로그인(`$2 = NULL`) 시 `is_liked`/`is_owner` 는 `COALESCE` 로 `false` 처리됩니다.

---

### 3.2 `POST /api/posts` — 리뷰 작성 (게시하기)

`ReviewInput.tsx` 의 **게시하기** 버튼이 호출합니다.

| 항목   | 값                                                       |
| ------ | -------------------------------------------------------- |
| Method | `POST`                                                   |
| Body   | `{ "content": string, "identity_id": number }`           |
| Auth   | **필수** — 미로그인 시 `401`                              |

**Request**

```json
{ "content": "표류 인격 좋아요", "identity_id": 7 }
```

**Response**

| 코드  | 설명                                            |
| ----- | ----------------------------------------------- |
| `201` | 생성된 `Post` 객체 반환                         |
| `400` | `content` 가 비어있거나 300자 초과 / `identity_id` 누락 |
| `401` | 미로그인                                        |

**SQL**

```sql
INSERT INTO baslimbus.identity_board (identity_id, discord_id, username, avatar_url, content)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, content, created_dt;
```

> 실제 구현은 백엔드(`Limbus-BackRepo`)의 게시판 API를 참고하세요.
> `username`/`avatar_url` 은 게시 시점의 로그인 사용자 값을 스냅샷으로 저장합니다.

---

### 3.3 `PATCH /api/posts/{id}` — 리뷰 수정

> 현재 프론트 UI에는 수정 버튼이 없습니다. CRUD 완성을 위한 명세이며, 추후 `UserReviewCard` 에 작성자(`isOwner`)에게만 노출되는 수정 버튼을 추가해 연결합니다.

| 항목   | 값                                       |
| ------ | ---------------------------------------- |
| Method | `PATCH`                                  |
| Body   | `{ "content": string }`                  |
| Auth   | **필수** — 작성자 본인만                 |

**Response**: `200` 수정된 `Post` / `401` 미로그인 / `403` 작성자 아님 / `404` 없음

```sql
UPDATE baslimbus.identity_board
   SET content = $1, updated_dt = now()
 WHERE id = $2 AND discord_id = $3       -- 본인 글만 (작성자 검증)
RETURNING id;
```

---

### 3.4 `DELETE /api/posts/{id}` — 리뷰 삭제

| 항목   | 값                        |
| ------ | ------------------------- |
| Method | `DELETE`                  |
| Auth   | **필수** — 작성자 본인만  |

**Response**: `204` / `401` 미로그인 / `403` 작성자 아님 / `404` 없음

```sql
DELETE FROM baslimbus.identity_board
 WHERE id = $1 AND discord_id = $2;       -- 좋아요/신고는 ON DELETE CASCADE로 함께 삭제
```

---

### 3.5 `POST /api/posts/{id}/like` — 좋아요 토글

`UserReviewCard.tsx` 의 `handleLike` 가 호출합니다.

| 항목   | 값                                            |
| ------ | --------------------------------------------- |
| Method | `POST`                                        |
| Auth   | **필수** — 미로그인 시 `401`                  |

**Response 200**

```json
{ "likes": 6, "isLiked": true }
```

> 프론트는 응답의 `{ likes, isLiked }` 로 카드 상태를 갱신합니다(`onLikeToggle`).

**처리 로직 (트랜잭션)**

```sql
-- 이미 좋아요 했으면 DELETE, 아니면 INSERT (토글)
INSERT INTO baslimbus.identity_board_like (board_id, discord_id)
VALUES ($1, $2)
ON CONFLICT (board_id, discord_id) DO NOTHING;
-- 위 INSERT가 0행이면(이미 존재) DELETE로 취소

-- 최종 집계
SELECT COUNT(*) AS likes,
       BOOL_OR(discord_id = $2) AS is_liked
FROM baslimbus.identity_board_like
WHERE board_id = $1;
```

---

### 3.6 `POST /api/posts/{id}/report` — 신고

`UserReviewCard.tsx` 의 `confirmReport` 가 호출합니다.

| 항목   | 값                                                |
| ------ | ------------------------------------------------- |
| Method | `POST`                                            |
| Body   | `{ "reason"?: string }` (선택)                    |
| Auth   | **필수** — 미로그인 시 `401`                      |

**Response**

| 코드  | 설명                                                   |
| ----- | ------------------------------------------------------ |
| `200` | 신고 접수 성공 → 프론트 `toast.success("신고 되었습니다")` |
| `409` | 이미 신고한 글(중복) — 정책에 따라 `200` 처리 가능     |
| `401` | 미로그인                                               |

**처리 로직 (트랜잭션)**

```sql
INSERT INTO baslimbus.identity_board_report (board_id, discord_id, reason)
VALUES ($1, $2, $3)
ON CONFLICT (board_id, discord_id) DO NOTHING;

UPDATE baslimbus.identity_board
   SET report_count = (SELECT COUNT(*) FROM baslimbus.identity_board_report WHERE board_id = $1),
       is_blinded   = (SELECT COUNT(*) FROM baslimbus.identity_board_report WHERE board_id = $1) >= 5
 WHERE id = $1;
```

> 임계치(`5`)는 운영 정책에 맞게 조정하세요. 도달 시 자동 블라인드 → 목록 쿼리의 `is_blinded = FALSE` 필터로 제외됩니다.

---

## 4. 미로그인 시 "게시하기" 동작

설계 당시 `ReviewInput.tsx` 는 로그인 여부와 무관하게 `POST /api/posts` 를 호출했고,
미로그인이면 서버가 `401` 을 주지만 **사용자에게 아무 피드백이 없었습니다.**

### 동작 정의

1. **클릭 시점에 클라이언트에서 로그인 확인** (`useAuth()` 의 `isAuthenticated` — `src/hooks/useAuth.ts`, `GET /auth/me` 기반)
2. 미로그인 → API 호출하지 않고:
   - `toast` 로 안내(`"로그인 후 이용할 수 있어요."`)
   - 곧바로 `login()` 호출 → `LOGIN_PATH`(`/oauth2/authorization/discord`)로 전체 페이지 이동 — 헤더(`Header.tsx`)와 동일한 방식
3. 로그인 상태 → `POST /api/posts` 호출

> 좋아요/신고(`UserReviewCard.tsx`)도 동일 정책. 미로그인 시 `login()` 유도, 서버 `401` 도 같은 처리.

### `ReviewInput.tsx` (현재 구현 요약)

```tsx
"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Post } from "@/types/index";
import type { ReviewTargetType } from "@/lib/boardCache";
import { createPost } from "@/api/postsApi";
import { ApiError } from "@/api/fetchClient";
import { useAuth } from "@/hooks/useAuth";

interface ReviewInputProps {
  targetType: ReviewTargetType;
  targetId: number;
  onPosted: (post: Post) => void;
}

const ReviewInput = ({ targetType, targetId, onPosted }: ReviewInputProps) => {
  const { isAuthenticated, login } = useAuth();
  const [value, setValue] = useState("");

  const promptLogin = () => {
    toast.info("로그인 후 이용할 수 있어요.");
    login();
  };

  const { mutate: submitPost, isPending: isSubmitting } = useMutation({
    mutationFn: (content: string) =>
      createPost({
        content,
        identity_id: targetId,
        target_type: targetType,
      }),
    onSuccess: (post) => {
      setValue("");
      onPosted(post);
      toast.success("리뷰가 등록되었습니다.");
    },
    onError: (error) => {
      // 세션 만료 등으로 클라 가드를 통과한 경우의 2차 방어
      if (error instanceof ApiError && error.status === 401) {
        promptLogin();
        return;
      }
      toast.error("게시에 실패했습니다.");
    },
  });

  const handleSubmit = () => {
    // 미로그인 가드: API 호출 없이 로그인 유도
    if (!isAuthenticated) {
      promptLogin();
      return;
    }

    const content = value.trim();
    if (!content || isSubmitting) return;

    submitPost(content);
  };

  // ...(JSX 생략 — input + 게시하기 버튼, isSubmitting 동안 disabled)
};
```

> 서버(`401`)와 클라이언트(`isAuthenticated` 가드) **양쪽에서 막는 이중 방어**입니다.
> 쿠키 만료 등으로 클라 가드를 통과해도 서버가 `401` 을 주면 동일하게 로그인을 유도합니다.

---

## 5. 구현 체크리스트

- [ ] `identity_board`, `identity_board_like`, `identity_board_report` 테이블 생성 → **`docs/migrations/identity_board.sql` 을 Supabase SQL Editor 에서 실행** (수동, 1회)
- [x] `GET`/`POST /api/posts` — 목록 / 작성 (현재 백엔드 구현, rewrites 프록시)
- [x] `PATCH`/`DELETE /api/posts/{id}` — 수정 / 삭제 (현재 백엔드 구현)
- [x] `POST /api/posts/{id}/like` — 좋아요 토글 (현재 백엔드 구현)
- [x] `POST /api/posts/{id}/report` — 신고 (현재 백엔드 구현)
- [x] `ReviewInput.tsx` — 미로그인 가드(`useAuth` 의 `isAuthenticated` + `login()`) 추가
- [x] `UserReviewCard.tsx` — 좋아요/신고도 미로그인 가드 적용
- [ ] (선택) 정렬 파라미터(`sort=popular|recent`)를 `IdentityTabs` 의 `sortOrder` 와 연동 (현재 프론트는 `sort` 미전송 → 서버 기본 `recent`)
- [ ] (선택) `isOwner` 기반 수정/삭제 버튼 노출 → `PATCH`/`DELETE` 연결
