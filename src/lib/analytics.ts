/**
 * GA4 커스텀 이벤트 전송. 이벤트·파라미터 이름은 GA 맞춤 정의와 같아야 한다.
 * 바꾸면 docs/analytics/ga-event-guide.md도 함께 갱신.
 */

export type SectionName = "review_recent" | "review_popular" | "donation" | "notice_list";
export type ReviewListName = "recent" | "popular";
export type ContentType = "identity" | "ego";
export type MenuName = "identity" | "ego" | "deck" | "extraction" | "limbooks";
export type HasResult = "yes" | "no" | "unknown";
export type ActionName = "collection_image_save" | "deck_code_create" | "review_submit";
export type ReviewActionName = "review_submit" | "review_like" | "review_report";
export type ListState = "none" | "search" | "filter" | "search_filter";
export type TabName = "skill" | "passive" | "keyword" | "review";
export type SyncLevel = "3" | "4" | "5";
export type ImageState = "sync_3" | "sync_4" | "awakening" | "corrosion";
export type SortType = "latest" | "popular";
/** 키워드를 고른 곳 */
export type FilterSource = "icon" | "dropdown";
/** store 키. 범위 필터(min·max 두 키)만 season·speed·weight로 묶는다 */
export type FilterName =
  | "sinner"
  | "resources"
  | "types"
  | "clashableTypes"
  | "grade"
  | "keyword"
  | "affiliation"
  | "etcKeyword"
  | "activeConds"
  | "resourceBy"
  | "hasSync5"
  | "unclashable"
  | "isClashable"
  | "season"
  | "speed"
  | "weight";

export interface AnalyticsEvents {
  section_view: { section_name: SectionName };
  notice_popup_view: { notice_id: string };
  notice_popup_close: { notice_id: string; dont_show_again: "yes" | "no" };
  notice_open: { notice_id: string };
  main_banner_click: { banner_link: string };
  review_click: { list_name: ReviewListName; content_type: ContentType; content_id: string };
  main_menu_click: { menu_name: MenuName };
  /** page_location(GA 표준 필드): 화면을 떠난 뒤 보낼 때 검색한 화면의 주소 */
  search: { search_term: string; has_result: HasResult; page_location?: string };
  /** filter_source는 filter_name이 keyword일 때만 */
  filter_apply: { filter_name: FilterName; filter_value: string; filter_source?: FilterSource };
  collection_save: { identity_count: number };
  collection_image_save: { identity_count: number };
  deck_edit_start: undefined;
  deck_code_create: { member_count: number };
  deck_code_copy: undefined;
  action_error: { action_name: ActionName };
  /** list_state는 /identity, /ego에서만 */
  select_content: { content_type: ContentType; content_id: string; list_state?: ListState };
  detail_tab_select: { tab_name: TabName };
  detail_sync_change: { sync_level: SyncLevel; tab_name: TabName };
  detail_image_open: undefined;
  detail_image_switch: { image_state: ImageState };
  review_sort_change: { sort_type: SortType };
  review_submit: undefined;
  review_like: undefined;
  review_login_required: { action_name: ReviewActionName };
}

export type AnalyticsEventName = keyof AnalyticsEvents;

type EventArgs<N extends AnalyticsEventName> = AnalyticsEvents[N] extends undefined
  ? []
  : [params: AnalyticsEvents[N]];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** gtag가 없으면 아무것도 하지 않고, 전송 오류는 화면 동작에 전파하지 않는다 */
export const trackEvent = <N extends AnalyticsEventName>(name: N, ...args: EventArgs<N>): void => {
  try {
    if (typeof window === "undefined") return;
    window.gtag?.("event", name, ...args);
  } catch {
    // 분석 실패는 무시
  }
};

/**
 * HTML에 인라인으로 넣는 GA 초기화 코드. hydration 전에 큐가 생겨 초기 이벤트가 유실되지 않고,
 * config(초기 page_view)가 어떤 이벤트보다 먼저 한 번만 들어간다. hostname이 다르면 아무것도 하지 않는다.
 */
export const buildGaBootstrapScript = (measurementId: string, hostname: string): string => `
(function () {
  if (location.hostname !== ${JSON.stringify(hostname)}) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", ${JSON.stringify(measurementId)});
  var script = document.createElement("script");
  script.async = true;
  script.src = ${JSON.stringify(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`)};
  document.head.appendChild(script);
})();
`;
