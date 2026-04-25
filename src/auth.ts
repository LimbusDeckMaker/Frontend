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
      const avatar = p.avatar
        ? `https://cdn.discordapp.com/avatars/${p.id}/${p.avatar}.webp`
        : null;

      await supabase
        .from("users")
        .upsert({ discord_id: p.id, username: p.username, avatar }, { onConflict: "discord_id" });

      return true;
    },

    async jwt({ token, account, profile }) {
      if (account?.provider === "discord" && profile) {
        const p = profile as { id: string; username: string; avatar?: string };
        const avatar = p.avatar
          ? `https://cdn.discordapp.com/avatars/${p.id}/${p.avatar}.webp`
          : null;

        token.discordId = p.id;
        token.username = p.username;
        token.avatar = avatar;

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
      session.user.id = token.sub ?? "";
      session.user.supabaseId = (token.supabaseId as string) ?? "";
      session.user.discordId = (token.discordId as string) ?? "";
      session.user.username = (token.username as string) ?? session.user.name ?? "";
      session.user.avatar = (token.avatar as string | null) ?? null;
      return session;
    },
  },
});
