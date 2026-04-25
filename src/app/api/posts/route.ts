import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createSupabaseServerClient, getOrCreateUser } from "@/lib/supabase";
import type { NextAuthRequest } from "next-auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const identityId = searchParams.get("identity_id");

  const session = await auth();
  const supabase = createSupabaseServerClient();

  let currentUserId: string | null = null;
  if (session?.user) {
    currentUserId = await getOrCreateUser(session);
  }

  let query = supabase
    .from("posts")
    .select("id, content, likes, author_id, created_at, users(id, username, avatar_url)")
    .order("created_at", { ascending: false });

  if (identityId) {
    query = query.eq("identity_id", Number(identityId));
  }

  const { data: posts, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let likedPostIds = new Set<string>();
  if (currentUserId && posts?.length) {
    const { data: likes } = await supabase
      .from("post_likes")
      .select("post_id")
      .eq("user_id", currentUserId)
      .in("post_id", posts.map((p) => p.id));
    likedPostIds = new Set((likes ?? []).map((l: { post_id: string }) => l.post_id));
  }

  const result = (posts ?? []).map((post) => {
    const u = (Array.isArray(post.users) ? post.users[0] : post.users) as {
      id: string;
      username: string;
      avatar_url: string | null;
    } | null;
    return {
      id: post.id,
      content: post.content,
      likes: post.likes,
      created_at: post.created_at,
      author: { id: u?.id ?? "", username: u?.username ?? "알 수 없음", avatar_url: u?.avatar_url ?? null },
      isLiked: likedPostIds.has(post.id),
      isOwner: currentUserId ? post.author_id === currentUserId : false,
    };
  });

  return NextResponse.json(result);
}

export const POST = auth(async function POST(req: NextAuthRequest) {
  const session = req.auth;
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = await getOrCreateUser(session);
  if (!userId) {
    return Response.json({ error: "Failed to resolve user" }, { status: 500 });
  }

  const body = await req.json();
  const { content, identity_id } = body as { content?: string; identity_id?: number };

  if (!content?.trim() || !identity_id) {
    return Response.json({ error: "content와 identity_id가 필요합니다." }, { status: 400 });
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .insert({ content: content.trim(), identity_id: Number(identity_id), author_id: userId })
    .select("id, content, likes, author_id, created_at, users(id, username, avatar_url)")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });

  const rawU = (data as { users: unknown }).users;
  const u = (Array.isArray(rawU) ? rawU[0] : rawU) as {
    id: string;
    username: string;
    avatar_url: string | null;
  } | null;

  return Response.json(
    {
      id: data.id,
      content: data.content,
      likes: data.likes,
      created_at: data.created_at,
      author: { id: u?.id ?? "", username: u?.username ?? "알 수 없음", avatar_url: u?.avatar_url ?? null },
      isLiked: false,
      isOwner: true,
    },
    { status: 201 }
  );
});
