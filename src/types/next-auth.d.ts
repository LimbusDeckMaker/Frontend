import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      supabaseId: string;
      discordId: string;
      username: string;
      avatar: string | null;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    supabaseId?: string;
    discordId?: string;
    username?: string;
    avatar?: string | null;
  }
}
