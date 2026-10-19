import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { MAIN_REVIEW_BOARD_TAG, reviewBoardTag } from "@/lib/boardCache";

type Params = { params: Promise<{ id: string }> };

// POST /api/posts/{id}/like — 좋아요 카운트 증감 (로그인 필수)
// 좋아요 여부는 서버에 저장하지 않으므로(카운터 컬럼만 사용), 클라이언트가
// "변경하려는 상태"를 body.like(boolean) 로 보내면 그에 맞춰 like_count 를 ±1 한다.
//  - like=true  → +1 (좋아요)
//  - like=false → -1 (좋아요 취소, 0 미만 방지)
export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const boardId = Number(id);
  if (!Number.isFinite(boardId)) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  let like = true;
  try {
    const body = (await req.json()) as { like?: unknown };
    if (typeof body?.like === "boolean") like = body.like;
  } catch {
    // 본문 없이 호출되면 좋아요(+1) 로 간주
  }

  const delta = like ? 1 : -1;

  try {
    const { rows } = await db.query<{
      like_count: number;
      identity_id: string;
      target_type: string;
    }>(
      `UPDATE review_board
          SET like_count = GREATEST(like_count + $2, 0)
        WHERE id = $1
      RETURNING like_count, identity_id, target_type`,
      [boardId, delta]
    );

    if (rows.length === 0) {
      return NextResponse.json({ message: "리뷰를 찾을 수 없습니다." }, { status: 404 });
    }

    // 좋아요 수가 바뀌었으므로 목록(대상별 + 메인 추천 많은 리뷰) 캐시 무효화
    revalidateTag(reviewBoardTag(rows[0].target_type, rows[0].identity_id), "max");
    revalidateTag(MAIN_REVIEW_BOARD_TAG, "max");

    return NextResponse.json(
      { likes: Number(rows[0].like_count), isLiked: like },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
