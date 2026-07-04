import { ADMIN_IDS } from "@/constants/adminIds";

export const isAdmin = (discordId?: string | null): boolean =>
  !!discordId && ADMIN_IDS.includes(discordId);
