import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { identityBoardTag } from "@/lib/board-cache";

type Params = { params: Promise<{ id: string }> };

const BLIND_THRESHOLD = 5; // 신고 누적 시 자동 블라인드 임계치

// POST /api/posts/{id}/report — 신고 (로그인 필수, 유저당 1회)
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

  // reason 은 선택값
  let reason: string | null = null;
  try {
    const body = (await req.json()) as { reason?: unknown };
    if (typeof body?.reason === "string" && body.reason.trim()) {
      reason = body.reason.trim().slice(0, 100);
    }
  } catch {
    // 본문 없이 호출 가능 — 무시
  }

  const userId = session.user.id;
  const client = await db.connect();
  try {
    await client.query("BEGIN");

    const exists = await client.query<{ identity_id: string }>(
      `SELECT identity_id FROM identity_board WHERE id = $1`,
      [boardId]
    );
    if (exists.rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "리뷰를 찾을 수 없습니다." }, { status: 404 });
    }
    const identityId = exists.rows[0].identity_id;

    // 중복 신고 방지 (유저당 1회) — 이미 신고했으면 무시(멱등)
    await client.query(
      `INSERT INTO identity_board_report (board_id, discord_id, reason)
       VALUES ($1, $2, $3)
       ON CONFLICT (board_id, discord_id) DO NOTHING`,
      [boardId, userId, reason]
    );

    // 누적 신고 수 재계산 + 임계치 도달 시 블라인드
    await client.query(
      `UPDATE identity_board
          SET report_count = sub.cnt,
              is_blinded   = (sub.cnt >= $2)
         FROM (SELECT COUNT(*) AS cnt FROM identity_board_report WHERE board_id = $1) sub
        WHERE id = $1`,
      [boardId, BLIND_THRESHOLD]
    );

    await client.query("COMMIT");

    // 신고 누적으로 블라인드 처리될 수 있으므로 목록 캐시 무효화
    revalidateTag(identityBoardTag(identityId), "max");

    return NextResponse.json({ message: "신고가 접수되었습니다." }, { status: 200 });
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
