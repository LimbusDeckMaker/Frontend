// 좋아요는 서버에 별도 테이블 없이 review_board.like_count 컬럼(카운터)으로만
// 관리한다. 따라서 "내가 이 리뷰를 좋아요 했는지"는 서버가 알 수 없으므로
// 브라우저 localStorage 에 좋아요한 리뷰 id 집합을 저장해 클라이언트에서 판단한다.
const KEY = "review-liked-ids";

const read = (): Set<string> => {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
};

const write = (set: Set<string>) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch {
    // 저장 실패(용량/프라이빗 모드 등)는 무시 — 좋아요 표시만 영향
  }
};

export const isReviewLiked = (id: string): boolean => read().has(String(id));

export const setReviewLiked = (id: string, liked: boolean): void => {
  const set = read();
  if (liked) set.add(String(id));
  else set.delete(String(id));
  write(set);
};
