import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createSupabaseServerClient, getOrCreateUser } from "@/lib/supabase";
import type { NextAuthRequest } from "next-auth";
type RouteContext = { params: Promise<Record<string, string>> };

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .select("id, content, likes, author_id, created_at, users(id, username, avatar_url)")
    .eq("id", id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

export const PUT = auth(async function PUT(req: NextAuthRequest, ctx: RouteContext) {
  const session = req.auth;
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentUserId = await getOrCreateUser(session);
  if (!currentUserId) {
    return Response.json({ error: "Failed to resolve user" }, { status: 500 });
  }

  const { id } = await (ctx.params as Promise<{ id: string }>);
  const supabase = createSupabaseServerClient();

  const { data: post } = await supabase
    .from("posts")
    .select("author_id")
    .eq("id", id)
    .single();

  if (!post || post.author_id !== currentUserId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { content } = (await req.json()) as { content?: string };
  if (!content?.trim()) {
    return Response.json({ error: "content가 필요합니다." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("posts")
    .update({ content: content.trim() })
    .eq("id", id)
    .select("id, content, likes, author_id, created_at, users(id, username, avatar_url)")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
});

export const DELETE = auth(async function DELETE(req: NextAuthRequest, ctx: RouteContext) {
  const session = req.auth;
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentUserId = await getOrCreateUser(session);
  if (!currentUserId) {
    return Response.json({ error: "Failed to resolve user" }, { status: 500 });
  }

  const { id } = await (ctx.params as Promise<{ id: string }>);
  const supabase = createSupabaseServerClient();

  const { data: post } = await supabase
    .from("posts")
    .select("author_id")
    .eq("id", id)
    .single();

  if (!post || post.author_id !== currentUserId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return new Response(null, { status: 204 });
});
