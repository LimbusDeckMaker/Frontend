export const RESOURCE_ITEMS = [
  { name: "분노", icon: "/assets/resource/Wrath.webp" },
  { name: "색욕", icon: "/assets/resource/Lust.webp" },
  { name: "나태", icon: "/assets/resource/Sloth.webp" },
  { name: "탐식", icon: "/assets/resource/Gluttony.webp" },
  { name: "우울", icon: "/assets/resource/Gloom.webp" },
  { name: "오만", icon: "/assets/resource/Pride.webp" },
  { name: "질투", icon: "/assets/resource/Envy.webp" },
] as const;

export const ATTACK_ITEMS = [
  { name: "참격", icon: "/assets/attackType/infoAttackType/slash_small.webp" },
  { name: "관통", icon: "/assets/attackType/infoAttackType/pierce_small.webp" },
  { name: "타격", icon: "/assets/attackType/infoAttackType/blunt_small.webp" },
] as const;

export const SINNER_FALLBACKS = [
  "/assets/profile/이상.webp",
  "/assets/profile/파우스트.webp",
  "/assets/profile/돈키호테.webp",
  "/assets/profile/료슈.webp",
  "/assets/profile/뫼르소.webp",
  "/assets/profile/홍루.webp",
  "/assets/profile/히스클리프.webp",
  "/assets/profile/이스마엘.webp",
  "/assets/profile/로쟈.webp",
  "/assets/profile/싱클레어.webp",
  "/assets/profile/오티스.webp",
  "/assets/profile/그레고르.webp",
];

export const KEYWORD_ICONS = [
  "/assets/keyword/화상.webp",
  "/assets/keyword/출혈.webp",
  "/assets/keyword/진동.webp",
  "/assets/keyword/파열.webp",
  "/assets/keyword/침잠.webp",
  "/assets/keyword/호흡.webp",
  "/assets/keyword/충전.webp",
  "/assets/attackType/infoAttackType/slash_small.webp",
  "/assets/attackType/infoAttackType/pierce_small.webp",
  "/assets/attackType/infoAttackType/blunt_small.webp",
];

export const START_GIFT_KEYWORD_NAMES = [
  "화상",
  "출혈",
  "진동",
  "파열",
  "침잠",
  "호흡",
  "충전",
  "참격",
  "관통",
  "타격",
] as const;

export const START_GIFT_NAMES_BY_KEYWORD = [
  ["지옥나비의 꿈", "작열우모", "울화통"],
  ["상처붙이", "작고 나쁠 인형", "경외심"],
  ["진동형 팔찌", "잔향", "시큼한 주향"],
  ["가시 올가미", "형광색 램프", "유연 화약"],
  ["적색 지령", "녹아내린 시계태엽", "장엄"],
  ["물부리", "돌무덤", "낡은 목각 인형"],
  ["사원증", "휴대용 전지 소켓", "순찰용 손전등"],
  ["꿈을 꾸는 전기양", "재단용 가위", "결의"],
  ["수집하는 해골", "축복이었던", "찢어진 밴돌리어"],
  ["오늘의 표정", "압박 붕대", "시간 굴레"],
] as const;

export const START_GIFT_METADATA_BY_NAME = Object.fromEntries(
  START_GIFT_NAMES_BY_KEYWORD.flatMap((giftNames, keywordIndex) =>
    giftNames.map((giftName) => [
      giftName,
      {
        grade: "Ⅱ",
        keyword: START_GIFT_KEYWORD_NAMES[keywordIndex],
        starlight: 200,
      },
    ])
  )
) as Record<
  string,
  {
    grade: "Ⅱ";
    keyword: (typeof START_GIFT_KEYWORD_NAMES)[number];
    starlight: number;
  }
>;

export const GIFT_ICON = "/assets/keyword/가호.webp";

export const CARD_KEYWORD_ICONS = [
  "/assets/keyword/출혈.webp",
  "/assets/keyword/출혈.webp",
  "/assets/keyword/출혈.webp",
];

export const THEME_PACK_DRAG_STEP = 118;
export const THEME_PACK_DRAG_THRESHOLD = 62;
