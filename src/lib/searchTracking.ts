import type { HasResult } from "./analytics";

const SEARCH_DEBOUNCE_MS = 1000;
const SEARCH_TERM_MAX_CHARS = 100;

export const normalizeSearchTerm = (term: string): string =>
  Array.from(term.trim()).slice(0, SEARCH_TERM_MAX_CHARS).join("");

interface SearchResultInput {
  /** 검색어까지 적용한 결과 수 */
  resultCount: number;
  /** 검색어 적용 전 불러온 수 */
  loadedCount: number;
  isSuccess: boolean;
  hasNextPage: boolean;
  errorStatus: number | undefined;
  /** 404가 '결과 없음'을 뜻하는 API(패시브) */
  isNotFoundEmpty: boolean;
}

/** 아직 확정할 수 없으면 null */
export const getSearchResult = ({
  resultCount,
  loadedCount,
  isSuccess,
  hasNextPage,
  errorStatus,
  isNotFoundEmpty,
}: SearchResultInput): Exclude<HasResult, "unknown"> | null => {
  if (resultCount > 0) return "yes";
  if (isNotFoundEmpty && errorStatus === 404 && loadedCount === 0) return "no";
  return isSuccess && !hasNextPage ? "no" : null;
};

/**
 * 검색어 1건의 전송 시점을 관리한다.
 * 입력을 멈추고 1초 → (한글 조합이 끝나면) 확정 → 결과가 판정되면 전송.
 * 판정 전에 검색어가 바뀌거나 화면을 떠나면 unknown.
 */
export const createSearchTracker = (
  send: (term: string, result: HasResult, pageUrl?: string) => void,
  getPageUrl: () => string | undefined = () => undefined
) => {
  let result: HasResult | null = null;
  let isComposing = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** 입력됐지만 아직 확정 전인 검색어 */
  let typed: { term: string; pageUrl?: string; isDue: boolean } | null = null;
  /** 확정됐고 결과 판정을 기다리는 검색어 */
  let pending: { term: string; pageUrl?: string } | null = null;
  let lastTerm = "";

  const emit = (value: HasResult) => {
    if (!pending) return;
    const { term, pageUrl } = pending;
    pending = null;
    if (pageUrl === undefined) send(term, value);
    else send(term, value, pageUrl);
  };

  /** 입력된 검색어를 판정 대기로 옮긴다 */
  const confirm = () => {
    if (!typed) return;
    const { term, pageUrl } = typed;
    typed = null;
    if (term === lastTerm) return;
    lastTerm = term;
    pending = { term, pageUrl };
  };

  const commit = () => {
    confirm();
    if (result) emit(result);
  };

  const clearTyped = () => {
    clearTimeout(timer);
    typed = null;
  };

  return {
    input(rawTerm: string) {
      const term = normalizeSearchTerm(rawTerm);
      if (pending?.term === term) return;
      clearTyped();
      emit("unknown");
      if (!term) return;
      typed = { term, pageUrl: getPageUrl(), isDue: false };
      timer = setTimeout(() => {
        if (!typed) return;
        if (isComposing) typed.isDue = true;
        else commit();
      }, SEARCH_DEBOUNCE_MS);
    },
    compositionStart() {
      isComposing = true;
    },
    compositionEnd() {
      isComposing = false;
      if (typed?.isDue) commit();
    },
    /** 현재 검색어의 판정값 */
    setResult(next: HasResult | null) {
      result = next;
      if (result) emit(result);
    },
    /** 결과 카드를 누름. 아직 보내지 않은 검색어는 결과가 있었으므로 yes */
    select() {
      clearTimeout(timer);
      confirm();
      emit("yes");
    },
    /** 화면을 떠남. 1초가 안 된 입력은 버린다 */
    leave() {
      if (typed?.isDue) commit();
      clearTyped();
      emit("unknown");
    },
  };
};
