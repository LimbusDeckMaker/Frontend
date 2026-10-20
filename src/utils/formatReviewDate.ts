import moment from "moment-timezone";

/** 리뷰 작성 시각(ISO) → KST 기준 "2026.03.05." (잘못된 값은 빈 문자열) */
export const formatReviewDate = (isoDate: string): string => {
  if (!isoDate) return "";
  const date = moment.tz(isoDate, moment.ISO_8601, true, "Asia/Seoul");
  return date.isValid() ? date.format("YYYY.MM.DD.") : "";
};
