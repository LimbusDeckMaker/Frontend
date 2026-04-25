import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createSupabaseServerClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const identityId = searchParams.get("identity_id");

  const supabase = createSupabaseServerClient();
  let query = supabase
    .from("posts")
    .select("*, users(id, discord_id, username, avatar)")
    .order("created_at", { ascending: false });

  if (identityId) {
    query = query.eq("identity_id", Number(identityId));
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.supabaseId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { content, identity_id } = body as { content?: string; identity_id?: number };

  if (!content?.trim() || !identity_id) {
    return NextResponse.json({ error: "content와 identity_id가 필요합니다." }, { status: 400 });
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .insert({
      title: content.trim().slice(0, 100),
      content: content.trim(),
      identity_id: Number(identity_id),
      author_id: session.user.supabaseId,
    })
    .select("*, users(id, discord_id, username, avatar)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
