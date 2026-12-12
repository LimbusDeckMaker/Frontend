type QueryValue = string | number | boolean | string[] | undefined | null;

function isValidQueryValue(value: QueryValue) {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  // 불리언 필터는 true일 때만 보낸다 (false = 필터 없음)
  if (typeof value === "boolean") return value;
  return true;
}

export function buildDictionaryQuery(
  options: Record<string, QueryValue>
): string {
  return Object.entries(options)
    .filter(([_, value]) => isValidQueryValue(value))
    .map(([key, value]) => {
      const queryKey = key === "etcKeyword" ? "keyword" : key;

      if (Array.isArray(value)) {
        return `${queryKey}=${value
          .map((v) => encodeURIComponent(v))
          .join(",")}`;
      }

      return `${queryKey}=${encodeURIComponent(String(value))}`;
    })
    .join("&");
}
