import type { ReactElement } from "react";
import { AdUnit } from "@/components/main/ad/AdUnit";
import { ADSENSE_SLOT } from "@/constants/siteConfig";

/** 목록 카드 N개마다 광고 1개 */
const LIST_AD_INTERVAL = 6;
/** 모바일 기준 — 이 너비 이하에서만 광고 노출 */
const MOBILE_MAX_WIDTH = 767;

const ListInfeedAd = ({ className }: { className?: string }) => (
  // 데스크톱에서는 grid 아이템 자체가 생기지 않도록 숨김 (빈 아이템이 gap만 차지하는 것 방지)
  <div className={`[@media(min-width:768px)]:hidden ${className ?? ""}`}>
    <AdUnit
      slot={ADSENSE_SLOT.LIST_FEED}
      media={`(max-width: ${MOBILE_MAX_WIDTH}px)`}
    />
  </div>
);

/**
 * 카드 배열의 LIST_AD_INTERVAL개마다 광고를 끼워 넣는다 (모바일 전용).
 * 광고 key는 순번 기준이라 필터·검색으로 목록이 바뀌어도 기존 광고 인스턴스가 유지된다.
 * @param adClassName grid 목록에서 광고가 차지할 칸 지정 (예: "col-span-2")
 */
export const insertListInfeedAds = (
  cards: ReactElement[],
  adClassName?: string
): ReactElement[] =>
  cards.flatMap((card, index) =>
    (index + 1) % LIST_AD_INTERVAL === 0
      ? [
          card,
          <ListInfeedAd
            key={`list-ad-${(index + 1) / LIST_AD_INTERVAL}`}
            className={adClassName}
          />,
        ]
      : [card]
  );
