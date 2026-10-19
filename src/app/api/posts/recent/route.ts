import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { RECENT_REVIEW_BOARD_TAG } from "@/lib/boardCache";
import {
  parseRecentLimit,
  toRecentPost,
  type RecentReviewRow,
} from "@/lib/recentReviews";

// 전체 대상(인격·E.G.O) 최신 리뷰 — 뷰어와 무관하므로 limit 단위로 캐싱.
// 작성/수정/삭제/신고 시 RECENT_REVIEW_BOARD_TAG 로 무효화된다(시간 기반 60초 폴백 포함).
const getCachedRecent = (limit: number) =>
  unstable_cache(
    async () => {
      const { rows } = await db.query<RecentReviewRow>(
        `SELECT id, target_type, identity_id, content, created_dt
           FROM review_board
          WHERE is_blinded = FALSE
          ORDER BY created_dt DESC
          LIMIT $1`,
        [limit]
      );
      return rows;
    },
    ["review-board-recent", String(limit)],
    { tags: [RECENT_REVIEW_BOARD_TAG], revalidate: 60 }
  )();

// GET /api/posts/recent?limit={n} — 전체 최신 리뷰 본문 (로그인 불필요, 기본 7개·최대 20개)
export async function GET(req: NextRequest) {
  const limit = parseRecentLimit(req.nextUrl.searchParams.get("limit"));

  try {
    const rows = await getCachedRecent(limit);
    return NextResponse.json(rows.map(toRecentPost), { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
