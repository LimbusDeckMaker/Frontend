import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { createSupabaseServerClient } from "@/lib/supabase";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Discord({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "discord" || !profile) return true;

      const supabase = createSupabaseServerClient();
      const p = profile as { id: string; username: string; avatar?: string };
      const avatar_url = p.avatar
        ? `https://cdn.discordapp.com/avatars/${p.id}/${p.avatar}.webp`
        : null;

      await supabase
        .from("users")
        .upsert(
          { discord_id: p.id, username: p.username, avatar_url },
          { onConflict: "discord_id" }
        );

      return true;
    },

    async jwt({ token, account, profile }) {
      if (account?.provider === "discord" && profile) {
        const p = profile as { id: string; username: string; avatar?: string };
        const avatar_url = p.avatar
          ? `https://cdn.discordapp.com/avatars/${p.id}/${p.avatar}.webp`
          : null;

        token.discordId = p.id;
        token.username = p.username;
        token.avatar = avatar_url;

        const supabase = createSupabaseServerClient();
        const { data } = await supabase
          .from("users")
          .select("id")
          .eq("discord_id", p.id)
          .single();
        if (data) token.supabaseId = data.id as string;
      }
      return token;
    },

    async session({ session, token }) {
      // token.sub는 Auth.js가 Discord ID를 sub으로 저장하는 기본값
      session.user.id = token.sub ?? "";
      session.user.supabaseId = (token.supabaseId as string) ?? "";
      // discordId: jwt 콜백에서 명시적으로 저장, 없으면 sub으로 폴백
      session.user.discordId = (token.discordId as string) ?? token.sub ?? "";
      session.user.username = (token.username as string) ?? session.user.name ?? "";
      session.user.avatar = (token.avatar as string | null) ?? null;
      return session;
    },
  },
});
