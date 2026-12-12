interface IdentityCardImages {
  /** "3동기화 일러스트" 토글 */
  isSync3Illust: boolean;
  afterZoom?: string | null;
  beforeZoom?: string | null;
  before?: string | null;
  after?: string | null;
}

/**
 * 인격 카드 이미지 선택 — 토글 ON이면 afterZoomImage를 먼저 쓰고,
 * 없는 항목은 beforeZoomImage → beforeImage → afterImage 순으로 대체한다.
 */
export const getIdentityCardImage = ({
  isSync3Illust,
  afterZoom,
  beforeZoom,
  before,
  after,
}: IdentityCardImages): string | undefined =>
  (isSync3Illust ? afterZoom : undefined) ||
  beforeZoom ||
  before ||
  after ||
  undefined;
