import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { MAIN_REVIEW_BOARD_TAG } from "@/lib/boardCache";
import {
  DEFAULT_POPULAR_LIMIT,
  parseRecentLimit,
  toPopularPost,
  type PopularReviewRow,
} from "@/lib/recentReviews";

// 전체 대상(인격·E.G.O) 추천 많은 리뷰 — 좋아요 1개 이상, 동점이면 최신순. limit 단위로 캐싱.
// 작성/수정/삭제/신고/좋아요 시 MAIN_REVIEW_BOARD_TAG 로 무효화된다(시간 기반 60초 폴백 포함).
const getCachedPopular = (limit: number) =>
  unstable_cache(
    async () => {
      const { rows } = await db.query<PopularReviewRow>(
        `SELECT id, target_type, identity_id, content, like_count
           FROM review_board
          WHERE is_blinded = FALSE
            AND like_count > 0
          ORDER BY like_count DESC, created_dt DESC
          LIMIT $1`,
        [limit]
      );
      return rows;
    },
    ["review-board-popular", String(limit)],
    { tags: [MAIN_REVIEW_BOARD_TAG], revalidate: 60 }
  )();

// GET /api/posts/popular?limit={n} — 전체 추천 많은 리뷰 (로그인 불필요, 기본 6개·최대 20개)
export async function GET(req: NextRequest) {
  const limit = parseRecentLimit(
    req.nextUrl.searchParams.get("limit"),
    DEFAULT_POPULAR_LIMIT
  );

  try {
    const rows = await getCachedPopular(limit);
    return NextResponse.json(rows.map(toPopularPost), { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
