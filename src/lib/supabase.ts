import { createClient } from "@supabase/supabase-js";
import type { Session } from "next-auth";

export function createSupabaseServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

/**
 * 세션 기반으로 Supabase users row를 조회하고, 없으면 자동 생성.
 * - schema 미적용 또는 이전 로그인 세션으로 인해 row가 없을 때 복구
 */
export async function getOrCreateUser(session: Session): Promise<string | null> {
  const supabase = createSupabaseServerClient();
  const discordId = session.user.discordId || session.user.id;
  if (!discordId) {
    console.error("[getOrCreateUser] discordId가 세션에 없음:", session.user);
    return null;
  }

  const { data: existing, error: selectError } = await supabase
    .from("users")
    .select("id")
    .eq("discord_id", discordId)
    .single();

  if (selectError && selectError.code !== "PGRST116") {
    // PGRST116 = row not found (정상) / 그 외는 진짜 에러
    console.error("[getOrCreateUser] SELECT 에러:", selectError);
  }

  if (existing) return existing.id;

  // row가 없으면 세션 정보로 upsert
  const { data: created, error: upsertError } = await supabase
    .from("users")
    .upsert(
      {
        discord_id: discordId,
        username: session.user.username || session.user.name || "Unknown",
        avatar_url: session.user.avatar || session.user.image || null,
      },
      { onConflict: "discord_id" }
    )
    .select("id")
    .single();

  if (upsertError) {
    console.error("[getOrCreateUser] UPSERT 에러:", upsertError);
  }

  return created?.id ?? null;
}
