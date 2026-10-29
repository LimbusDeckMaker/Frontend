export const MAIN_KEYS = {
  youtube: ["youtube"] as const,
  notice: ["notice"] as const,
} as const;

export const TIER_KEYS = {
  reroll: ["rerollTier"] as const,
  keyword: ["keywordTier"] as const,
} as const;

export const POST_KEYS = {
  list: (targetType: string, targetId: number) =>
    ["posts", targetType, targetId] as const,
  recent: (limit: number, offset = 0) =>
    ["posts", "recent", limit, offset] as const,
  popular: (limit: number) => ["posts", "popular", limit] as const,
} as const;
