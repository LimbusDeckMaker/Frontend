import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, unstable_cache } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { identityBoardTag } from "@/lib/board-cache";
import type { Post } from "@/types/index";

const MAX_CONTENT_LENGTH = 300;

// 뷰어와 무관한 공통 데이터(본문 + 좋아요 집계). isLiked/isOwner 는 캐시 밖에서 계산한다.
interface BaseRow {
  id: string;
  content: string;
  created_dt: string;
  author_id: string;
  username: string;
  avatar_url: string | null;
  likes: string; // COUNT(*) → pg returns bigint as string
}

type Sort = "popular" | "recent";

// 인격 단위로 캐싱되는 공통 목록. 작성/수정/삭제/좋아요/신고 시
// revalidateTag(identityBoardTag(id)) 로 무효화된다(시간 기반 60초 폴백 포함).
const getCachedBoard = (identityId: number, sort: Sort) =>
  unstable_cache(
    async () => {
      const { rows } = await db.query<BaseRow>(
        `SELECT
           b.id,
           b.content,
           b.created_dt,
           b.discord_id        AS author_id,
           b.username,
           b.avatar_url,
           COUNT(l.discord_id) AS likes
         FROM identity_board b
         LEFT JOIN identity_board_like l ON l.board_id = b.id
         WHERE b.identity_id = $1
           AND b.is_blinded = FALSE
         GROUP BY b.id
         ORDER BY
           CASE WHEN $2 = 'popular' THEN COUNT(l.discord_id) END DESC NULLS LAST,
           b.created_dt DESC`,
        [identityId, sort]
      );
      return rows;
    },
    ["identity-board-list", String(identityId), sort],
    { tags: [identityBoardTag(identityId)], revalidate: 60 }
  )();

// GET /api/posts?identity_id={id}&sort=popular|recent — 리뷰 목록 (로그인 불필요)
export async function GET(req: NextRequest) {
  const identityIdRaw = req.nextUrl.searchParams.get("identity_id");
  const identityId = Number(identityIdRaw);
  if (!identityIdRaw || !Number.isFinite(identityId)) {
    return NextResponse.json(
      { message: "identity_id 가 필요합니다." },
      { status: 400 }
    );
  }

  const sort: Sort =
    req.nextUrl.searchParams.get("sort") === "popular" ? "popular" : "recent";

  // 로그인 상태면 isLiked / isOwner 계산용 discord_id, 아니면 null
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  try {
    const baseRows = await getCachedBoard(identityId, sort);

    // 뷰어가 좋아요한 글 id 집합 (캐시 대상 아님 — 유저별 값)
    let likedIds = new Set<string>();
    if (viewerId && baseRows.length > 0) {
      const { rows } = await db.query<{ board_id: string }>(
        `SELECT board_id
           FROM identity_board_like
          WHERE discord_id = $1
            AND board_id = ANY($2::bigint[])`,
        [viewerId, baseRows.map((r) => r.id)]
      );
      likedIds = new Set(rows.map((r) => String(r.board_id)));
    }

    const posts: Post[] = baseRows.map((row) => ({
      id: String(row.id),
      content: row.content,
      likes: Number(row.likes),
      isLiked: likedIds.has(String(row.id)),
      created_at: new Date(row.created_dt).toISOString(),
      author: {
        id: row.author_id,
        username: row.username,
        avatar_url: row.avatar_url,
      },
      isOwner: viewerId !== null && row.author_id === viewerId,
    }));

    return NextResponse.json(posts, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST /api/posts — 리뷰 작성 (로그인 필수)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: { content?: unknown; identity_id?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  const identityId = Number(body.identity_id);

  if (
    !content ||
    content.length > MAX_CONTENT_LENGTH ||
    !Number.isFinite(identityId)
  ) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  try {
    const { rows } = await db.query(
      `INSERT INTO identity_board (identity_id, discord_id, username, avatar_url, content)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, content, created_dt`,
      [
        identityId,
        session.user.id,
        session.user.name ?? "익명",
        session.user.image,
        content,
      ]
    );

    // 새 글이 목록에 즉시 반영되도록 해당 인격 캐시 무효화
    revalidateTag(identityBoardTag(identityId), "max");

    const row = rows[0];
    const post: Post = {
      id: String(row.id),
      content: row.content,
      likes: 0,
      isLiked: false,
      created_at: new Date(row.created_dt).toISOString(),
      author: {
        id: session.user.id,
        username: session.user.name ?? "익명",
        avatar_url: session.user.image,
      },
      isOwner: true,
    };

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
