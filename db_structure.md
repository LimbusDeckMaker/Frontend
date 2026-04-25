# DB 설계 및 구현 계획

## 개요

- 로그인: Discord OAuth (아바타 이미지만 사용)
- 게시글: 본문 + 좋아요 기능이 있는 리뷰 카드 형태

---

## 1. Supabase 테이블 설계

### users 테이블

```sql
CREATE TABLE users (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_id   TEXT UNIQUE NOT NULL,
  username     TEXT NOT NULL,
  avatar_url   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### posts 테이블

```sql
CREATE TABLE posts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content      TEXT NOT NULL,
  likes        INTEGER DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### post_likes 테이블 (좋아요 중복 방지)

```sql
CREATE TABLE post_likes (
  post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);
```

---

## 2. 테이블 관계

```
users
  └── posts (1:N)
        └── post_likes (N:M → users)
```

---

## 3. API Routes 수정 사항

기존 posts API에 좋아요 기능을 추가한다.

### 추가할 엔드포인트

| Method | Endpoint               | 설명        | 인증 |
| ------ | ---------------------- | ----------- | ---- |
| POST   | `/api/posts/[id]/like` | 좋아요 토글 | 필요 |

### 좋아요 토글 로직

- `post_likes`에 해당 (post_id, user_id) 쌍이 없으면 INSERT + posts.likes +1
- 이미 있으면 DELETE + posts.likes -1
- 결과로 현재 likes 수와 isLiked 상태 반환

---

## 4. 타입 정의 수정

`src/types/index.ts` (없으면 새로 생성)

```ts
export interface Author {
  id: string;
  username: string;
  avatar_url: string;
}

export interface Post {
  id: string;
  content: string;
  likes: number;
  isLiked: boolean; // 현재 로그인 유저의 좋아요 여부
  created_at: string;
  author: Author;
  isOwner: boolean; // 현재 로그인 유저가 작성자인지 여부
}
```

---

## 5. UserReviewCard.tsx 수정 사항

경로: `src/components/detail/identity/identityTab/UserReviewCard.tsx`

### UI 구성 (이미지 기준)

```
[아바타 이미지] [username]          [좋아요 수] [좋아요 버튼]
[본문 content]
                                    [yyyy.MM.dd 날짜]
```

### 추가할 기능

- props로 Post 타입 수신
- Discord 아바타 이미지 표시 (next/image 사용)
- 좋아요 버튼 클릭 시 POST /api/posts/[id]/like 호출
- isLiked 상태에 따라 좋아요 버튼 활성/비활성 스타일 분기
- isOwner가 true일 때만 수정/삭제 버튼 표시
- 날짜는 yyyy.MM.dd 형식으로 포맷

### 날짜 포맷 유틸

```ts
const formatDate = (date: string) =>
  new Date(date)
    .toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/\. /g, ".")
    .replace(/\.$/, "");
```

---

## 6. IdentityTabs.tsx 수정 사항

경로: `src/components/detail/identity/identityTab/IdentityTabs.tsx`

### 수정할 기능

- GET /api/posts 응답에 `isLiked`, `isOwner` 포함되도록 반영
- 좋아요 토글 후 해당 카드의 likes 수와 isLiked 상태만 로컬에서 업데이트 (목록 전체 재fetch 하지 않음)
- UserReviewCard에 onLikeToggle, onEdit, onDelete 콜백 전달

---

## 7. supabase-schema.sql 전체 재작성

위 3개 테이블(users, posts, post_likes)을 포함한 SQL 파일을 새로 작성하고
기존 supabase-schema.sql을 교체한다.

---

## 8. 작업 순서

1. `supabase-schema.sql` 재작성 (3개 테이블)
2. Supabase SQL Editor에서 실행
3. `src/types/index.ts` 타입 정의
4. `src/app/api/posts/[id]/like/route.ts` 좋아요 API 작성
5. `src/app/api/posts/route.ts` 수정 — 응답에 isLiked, isOwner 포함
6. `UserReviewCard.tsx` UI 및 좋아요 기능 연동
7. `IdentityTabs.tsx` 좋아요 상태 로컬 업데이트 처리
