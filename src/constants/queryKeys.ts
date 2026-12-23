export const MAIN_KEYS = {
  notice: ["notice"] as const,
} as const;

export const TIER_KEYS = {
  reroll: ["rerollTier"] as const,
  keyword: ["keywordTier"] as const,
} as const;

export const AUTH_KEYS = {
  me: ["auth", "me"] as const,
} as const;

export const POST_KEYS = {
  all: ["posts"] as const,
  list: (targetType: string, targetId: number) =>
    ["posts", targetType, targetId] as const,
  recent: (limit: number) => ["posts", "recent", limit] as const,
  popular: (limit: number) => ["posts", "popular", limit] as const,
} as const;
