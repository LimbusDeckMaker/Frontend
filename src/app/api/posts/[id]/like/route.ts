import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { identityBoardTag } from "@/lib/board-cache";

type Params = { params: Promise<{ id: string }> };

// POST /api/posts/{id}/like — 좋아요 토글 (로그인 필수)
export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const boardId = Number(id);
  if (!Number.isFinite(boardId)) {
    return NextResponse.json({ message: "잘못된 요청입니다." }, { status: 400 });
  }

  const userId = session.user.id;
  const client = await db.connect();
  try {
    await client.query("BEGIN");

    // 대상 글 존재 확인 (FK 위반 메시지 대신 404 반환) + 캐시 무효화용 identity_id 확보
    const exists = await client.query<{ identity_id: string }>(
      `SELECT identity_id FROM identity_board WHERE id = $1`,
      [boardId]
    );
    if (exists.rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "리뷰를 찾을 수 없습니다." }, { status: 404 });
    }
    const identityId = exists.rows[0].identity_id;

    // 토글: 이미 있으면 DELETE(취소), 없으면 INSERT(추가)
    const del = await client.query(
      `DELETE FROM identity_board_like WHERE board_id = $1 AND discord_id = $2`,
      [boardId, userId]
    );
    if (del.rowCount === 0) {
      await client.query(
        `INSERT INTO identity_board_like (board_id, discord_id) VALUES ($1, $2)`,
        [boardId, userId]
      );
    }

    const { rows } = await client.query(
      `SELECT COUNT(*) AS likes,
              COALESCE(BOOL_OR(discord_id = $2), FALSE) AS is_liked
         FROM identity_board_like
        WHERE board_id = $1`,
      [boardId, userId]
    );

    await client.query("COMMIT");

    // 좋아요 수가 바뀌었으므로 목록 캐시 무효화
    revalidateTag(identityBoardTag(identityId), "max");

    return NextResponse.json(
      { likes: Number(rows[0].likes), isLiked: rows[0].is_liked },
      { status: 200 }
    );
  } catch (error) {
    await client.query("ROLLBACK");
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
