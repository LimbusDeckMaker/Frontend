import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { db } from "@/lib/db";

type DiscordProfile = {
  id: string;
  username: string;
  avatar: string | null;
  avatar_decoration_data?: { asset: string } | null;
};

function buildAvatarUrl(id: string, avatar: string | null): string {
  if (avatar) {
    const ext = avatar.startsWith("a_") ? ".gif" : ".png";
    return `https://cdn.discordapp.com/avatars/${id}/${avatar}${ext}`;
  }
  const defaultIndex = Number((BigInt(id) >> 22n) % 6n);
  return `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
}

function buildDecorationUrl(
  data: DiscordProfile["avatar_decoration_data"]
): string | null {
  if (!data?.asset) return null;
  return `https://cdn.discordapp.com/avatar-decoration-presets/${data.asset}.png`;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Discord({
      issuer: "https://discord.com",
      authorization: { params: { scope: "identify" } },
      profile(profile: DiscordProfile) {
        return {
          id: profile.id,
          name: profile.username,
          image: buildAvatarUrl(profile.id, profile.avatar),
          decorationUrl: buildDecorationUrl(profile.avatar_decoration_data),
        };
      },
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async signIn({ profile }) {
      const discord = profile as DiscordProfile | undefined;
      if (!discord?.id) return false;

      const avatarUrl = buildAvatarUrl(discord.id, discord.avatar);

      await db.query(
        `INSERT INTO "user" (discord_id, avatar, role, created_dt)
              VALUES ($1, $2, 'ROLE_USER', CURRENT_DATE)
         ON CONFLICT (discord_id)
         DO UPDATE SET avatar = EXCLUDED.avatar
         WHERE "user".avatar IS DISTINCT FROM EXCLUDED.avatar`,
        [discord.id, avatarUrl]
      );

      return true;
    },

    async jwt({ token, profile }) {
      if (profile) {
        const discord = profile as DiscordProfile;
        token.discordId = discord.id;
        token.username = discord.username;
        token.avatar = buildAvatarUrl(discord.id, discord.avatar);
        token.decorationUrl = buildDecorationUrl(
          discord.avatar_decoration_data
        );
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id = token.discordId as string;
      session.user.name = (token.username as string) ?? null;
      session.user.image = (token.avatar as string) ?? null;
      session.user.decorationUrl =
        (token.decorationUrl as string | null) ?? null;
      return session;
    },
  },
});
