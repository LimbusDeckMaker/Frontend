import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { MAIN_REVIEW_BOARD_TAG } from "@/lib/boardCache";
import {
  DEFAULT_POPULAR_LIMIT,
  parseRecentLimit,
  parseRecentOffset,
  toPopularPost,
  type PopularReviewRow,
} from "@/lib/recentReviews";

// 전체 대상(인격·E.G.O) 추천 많은 리뷰 — 좋아요 1개 이상, 동점이면 최신순. limit·offset 단위로 캐싱.
// 작성/수정/삭제/신고/좋아요 시 MAIN_REVIEW_BOARD_TAG 로 무효화된다(시간 기반 60초 폴백 포함).
const getCachedPopular = (limit: number, offset: number) =>
  unstable_cache(
    async () => {
      const { rows } = await db.query<PopularReviewRow>(
        // image: 대상 대표 이미지 — identity → before_image, ego → image (id 공간이 겹치므로 target_type 으로 분기)
        `SELECT b.id, b.target_type, b.identity_id, b.content, b.like_count,
                CASE b.target_type WHEN 'identity' THEN i.before_image ELSE e.image END AS image
           FROM review_board b
           LEFT JOIN identity i ON b.target_type = 'identity' AND i.id = b.identity_id
           LEFT JOIN ego e ON b.target_type = 'ego' AND e.id = b.identity_id
          WHERE b.is_blinded = FALSE
            AND b.like_count > 0
          ORDER BY b.like_count DESC, b.created_dt DESC, b.id DESC
          LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      return rows;
    },
    ["review-board-popular", String(limit), String(offset)],
    { tags: [MAIN_REVIEW_BOARD_TAG], revalidate: 60 }
  )();

// GET /api/posts/popular?limit={n}&offset={m} — 전체 추천 많은 리뷰 (로그인 불필요, 기본 6개·최대 20개, offset 기본 0)
export async function GET(req: NextRequest) {
  const limit = parseRecentLimit(
    req.nextUrl.searchParams.get("limit"),
    DEFAULT_POPULAR_LIMIT
  );
  const offset = parseRecentOffset(req.nextUrl.searchParams.get("offset"));

  try {
    const rows = await getCachedPopular(limit, offset);
    return NextResponse.json(rows.map(toPopularPost), { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
