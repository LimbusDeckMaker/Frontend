import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, unstable_cache } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  RECENT_REVIEW_BOARD_TAG,
  reviewBoardTag,
  type ReviewTargetType,
} from "@/lib/boardCache";
import type { Post } from "@/types/index";

const MAX_CONTENT_LENGTH = 300;

const isTargetType = (v: unknown): v is ReviewTargetType =>
  v === "identity" || v === "ego";

// 뷰어와 무관한 공통 데이터(본문 + 좋아요 카운트). isOwner 는 캐시 밖에서 계산한다.
// (좋아요 여부 isLiked 는 서버가 알 수 없어 클라이언트 localStorage 에서 판단한다.)
interface BaseRow {
  id: string;
  content: string;
  created_dt: string;
  author_id: string;
  username: string;
  avatar_url: string | null;
  likes: number;
}

type Sort = "popular" | "recent";

// (target_type, identity_id) 단위로 캐싱되는 공통 목록. 작성/수정/삭제/좋아요/신고 시
// revalidateTag(reviewBoardTag(...)) 로 무효화된다(시간 기반 60초 폴백 포함).
const getCachedBoard = (
  targetType: ReviewTargetType,
  identityId: number,
  sort: Sort
) =>
  unstable_cache(
    async () => {
      const { rows } = await db.query<BaseRow>(
        `SELECT
           b.id,
           b.content,
           b.created_dt,
           b.discord_id AS author_id,
           b.username,
           b.avatar_url,
           b.like_count AS likes
         FROM review_board b
         WHERE b.target_type = $1
           AND b.identity_id = $2
           AND b.is_blinded = FALSE
         ORDER BY
           CASE WHEN $3 = 'popular' THEN b.like_count END DESC NULLS LAST,
           b.created_dt DESC`,
        [targetType, identityId, sort]
      );
      return rows;
    },
    ["review-board-list", targetType, String(identityId), sort],
    { tags: [reviewBoardTag(targetType, identityId)], revalidate: 60 }
  )();

// GET /api/posts?target_type=identity|ego&identity_id={id}&sort=popular|recent
// 리뷰 목록 (로그인 불필요). isLiked 는 항상 false 로 내려가고 클라이언트가 보정한다.
export async function GET(req: NextRequest) {
  const targetType = req.nextUrl.searchParams.get("target_type");
  const identityIdRaw = req.nextUrl.searchParams.get("identity_id");
  const identityId = Number(identityIdRaw);

  if (!isTargetType(targetType)) {
    return NextResponse.json(
      { message: "target_type 이 올바르지 않습니다." },
      { status: 400 }
    );
  }
  if (!identityIdRaw || !Number.isFinite(identityId)) {
    return NextResponse.json(
      { message: "identity_id 가 필요합니다." },
      { status: 400 }
    );
  }

  const sort: Sort =
    req.nextUrl.searchParams.get("sort") === "popular" ? "popular" : "recent";

  // 로그인 상태면 isOwner 계산용 discord_id, 아니면 null
  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  try {
    const baseRows = await getCachedBoard(targetType, identityId, sort);

    const posts: Post[] = baseRows.map((row) => ({
      id: String(row.id),
      content: row.content,
      likes: Number(row.likes),
      isLiked: false, // 클라이언트가 localStorage 로 보정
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

  let body: { content?: unknown; identity_id?: unknown; target_type?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  const identityId = Number(body.identity_id);
  const targetType = body.target_type;

  if (
    !content ||
    content.length > MAX_CONTENT_LENGTH ||
    !Number.isFinite(identityId) ||
    !isTargetType(targetType)
  ) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  try {
    const { rows } = await db.query(
      `INSERT INTO review_board
         (identity_id, target_type, discord_id, username, avatar_url, content)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, content, created_dt`,
      [
        identityId,
        targetType,
        session.user.id,
        session.user.name ?? "익명",
        session.user.image,
        content,
      ]
    );

    // 새 글이 목록에 즉시 반영되도록 해당 대상 캐시 + 전체 최신 리뷰 캐시 무효화
    revalidateTag(reviewBoardTag(targetType, identityId), "max");
    revalidateTag(RECENT_REVIEW_BOARD_TAG, "max");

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
