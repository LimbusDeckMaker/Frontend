import { auth } from "@/auth";
import { createSupabaseServerClient, getOrCreateUser } from "@/lib/supabase";
import type { NextAuthRequest } from "next-auth";
type RouteContext = { params: Promise<Record<string, string>> };

export const POST = auth(async function POST(req: NextAuthRequest, ctx: RouteContext) {
  const session = req.auth;
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = await getOrCreateUser(session);
  if (!userId) {
    return Response.json({ error: "Failed to resolve user" }, { status: 500 });
  }

  const { id: postId } = await (ctx.params as Promise<{ id: string }>);
  const supabase = createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("post_likes")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  let isLiked: boolean;

  if (existing) {
    await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId);
    await supabase.rpc("decrement_likes", { post_id: postId });
    isLiked = false;
  } else {
    await supabase.from("post_likes").insert({ post_id: postId, user_id: userId });
    await supabase.rpc("increment_likes", { post_id: postId });
    isLiked = true;
  }

  const { data: post } = await supabase
    .from("posts")
    .select("likes")
    .eq("id", postId)
    .single();

  return Response.json({ likes: post?.likes ?? 0, isLiked });
});
