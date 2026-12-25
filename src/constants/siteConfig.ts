/** 서비스 자체(canonical/OG)용 사이트 정보 — 백엔드 API URL과 무관 */
export const SITE_URL = "https://baslimbus.info";
export const SITE_NAME = "단빵숲";

/** GA4 측정 ID. GA는 SITE_URL의 호스트에서만 로드한다 */
export const GA_MEASUREMENT_ID = "G-SZT3Y0FH40";

export const ADSENSE_CLIENT_ID = "ca-pub-8452935038479537";
/** 160px 사이드 광고가 콘텐츠(max-w-7xl=1280px) 바깥 여백에 들어가는 최소 화면 너비 */
export const SIDE_AD_MIN_WIDTH = 1700;
/** 광고 단위(slot) ID — AdSense 대시보드 > 광고 단위별 */
export const ADSENSE_SLOT = {
  LAYOUT_SIDE: "3333251018",
  LAYOUT_WIDTH: "3595909230",
  DETAIL_MULTIPLEX: "7245536323",
  /** 목록 인피드 — 인피드 전용 광고 단위 발급 전까지 가로형(LAYOUT_WIDTH) 슬롯 임시 사용 */
  LIST_FEED: "3595909230",
} as const;
