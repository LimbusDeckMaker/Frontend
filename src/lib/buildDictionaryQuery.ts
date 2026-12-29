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
      if (Array.isArray(value)) {
        const encoded = value.map((v) => encodeURIComponent(v));
        // keyword·etcKeyword는 같은 keyword 파라미터로 나간다. 백엔드(Spring)는 파라미터가
        // 2개 이상이면 콤마를 나누지 않으므로 값마다 따로 보낸다
        return key === "keyword" || key === "etcKeyword"
          ? encoded.map((v) => `keyword=${v}`).join("&")
          : `${key}=${encoded.join(",")}`;
      }

      return `${key}=${encodeURIComponent(String(value))}`;
    })
    .join("&");
}
