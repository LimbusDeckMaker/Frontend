import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { reviewBoardTag } from "@/lib/board-cache";
import { isAdmin } from "@/constants/adminIds";

const MAX_CONTENT_LENGTH = 300;

type Params = { params: Promise<{ id: string }> };

// PATCH /api/posts/{id} — 리뷰 수정 (작성자 본인만)
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const boardId = Number(id);
  if (!Number.isFinite(boardId)) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  let body: { content?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content || content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  try {
    // 본인 글만 수정 — 매칭 행이 없으면 존재하지 않거나 권한 없음
    const { rows } = await db.query(
      `UPDATE review_board
          SET content = $1, updated_dt = now()
        WHERE id = $2 AND discord_id = $3
      RETURNING id, content, identity_id, target_type`,
      [content, boardId, session.user.id]
    );

    if (rows.length === 0) {
      // 글 존재 여부로 404/403 구분
      const exists = await db.query(
        `SELECT 1 FROM review_board WHERE id = $1`,
        [boardId]
      );
      return NextResponse.json(
        { message: exists.rows.length ? "권한이 없습니다." : "리뷰를 찾을 수 없습니다." },
        { status: exists.rows.length ? 403 : 404 }
      );
    }

    // 수정된 본문이 목록에 반영되도록 캐시 무효화
    revalidateTag(reviewBoardTag(rows[0].target_type, rows[0].identity_id), "max");

    return NextResponse.json(
      { id: String(rows[0].id), content: rows[0].content },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

// DELETE /api/posts/{id} — 리뷰 삭제 (작성자 본인 또는 관리자)
// 실제 행을 지우지 않고 is_blinded = TRUE 로 숨김 처리(soft delete)한다.
// 숨김된 리뷰는 목록 조회(GET)의 is_blinded = FALSE 필터로 노출되지 않는다.
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const boardId = Number(id);
  if (!Number.isFinite(boardId)) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  try {
    // 관리자는 모든 리뷰를, 일반 사용자는 본인 리뷰만 숨길 수 있다.
    // 이미 숨김된 리뷰는 다시 매칭되지 않도록 is_blinded = FALSE 조건을 둔다.
    const admin = isAdmin(session.user.id);
    const { rows } = admin
      ? await db.query<{ identity_id: string; target_type: string }>(
          `UPDATE review_board
              SET is_blinded = TRUE, updated_dt = now()
            WHERE id = $1 AND is_blinded = FALSE
          RETURNING identity_id, target_type`,
          [boardId]
        )
      : await db.query<{ identity_id: string; target_type: string }>(
          `UPDATE review_board
              SET is_blinded = TRUE, updated_dt = now()
            WHERE id = $1 AND discord_id = $2 AND is_blinded = FALSE
          RETURNING identity_id, target_type`,
          [boardId, session.user.id]
        );

    if (rows.length === 0) {
      // is_blinded = FALSE 인 행만 조회해 404/403 을 구분한다.
      const exists = await db.query(
        `SELECT 1 FROM review_board WHERE id = $1 AND is_blinded = FALSE`,
        [boardId]
      );
      return NextResponse.json(
        { message: exists.rows.length ? "권한이 없습니다." : "리뷰를 찾을 수 없습니다." },
        { status: exists.rows.length ? 403 : 404 }
      );
    }

    // 숨김된 글이 목록에서 빠지도록 캐시 무효화
    revalidateTag(reviewBoardTag(rows[0].target_type, rows[0].identity_id), "max");

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
