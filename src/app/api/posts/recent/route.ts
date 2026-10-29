import { NextRequest, NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { MAIN_REVIEW_BOARD_TAG } from "@/lib/boardCache";
import {
  parseRecentLimit,
  parseRecentOffset,
  toRecentPost,
  type RecentReviewRow,
} from "@/lib/recentReviews";

// 전체 대상(인격·E.G.O) 최신 리뷰 — 뷰어와 무관하므로 limit·offset 단위로 캐싱.
// 작성/수정/삭제/신고/좋아요 시 MAIN_REVIEW_BOARD_TAG 로 무효화된다(시간 기반 60초 폴백 포함).
const getCachedRecent = (limit: number, offset: number) =>
  unstable_cache(
    async () => {
      const { rows } = await db.query<RecentReviewRow>(
        // name/image: 대상 이름·대표 이미지 — identity → name/before_image, ego → name/image (id 공간이 겹치므로 target_type 으로 분기)
        `SELECT b.id, b.target_type, b.identity_id, b.created_dt,
                CASE b.target_type WHEN 'identity' THEN i.name ELSE e.name END AS name,
                CASE b.target_type WHEN 'identity' THEN i.before_image ELSE e.image END AS image
           FROM review_board b
           LEFT JOIN identity i ON b.target_type = 'identity' AND i.id = b.identity_id
           LEFT JOIN ego e ON b.target_type = 'ego' AND e.id = b.identity_id
          WHERE b.is_blinded = FALSE
          ORDER BY b.created_dt DESC
          LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      return rows;
    },
    ["review-board-recent", String(limit), String(offset)],
    { tags: [MAIN_REVIEW_BOARD_TAG], revalidate: 60 }
  )();

// GET /api/posts/recent?limit={n}&offset={m} — 전체 최신 리뷰의 대상 이름 (로그인 불필요, 기본 7개·최대 20개, offset 기본 0)
export async function GET(req: NextRequest) {
  const limit = parseRecentLimit(req.nextUrl.searchParams.get("limit"));
  const offset = parseRecentOffset(req.nextUrl.searchParams.get("offset"));

  try {
    const rows = await getCachedRecent(limit, offset);
    return NextResponse.json(rows.map(toRecentPost), { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
