/** 메인 페이지 메뉴 — 메뉴 카드(page.tsx)와 메인 배너 sub nav(MainSubNav)가 공유 */
export const MAIN_MENU = [
  {
    name: "인격 도감",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/돈키호테/Identity/LCB 수감자/10301_normal.webp",
    link: "/identity",
    isNew: true,
  },
  {
    name: "에고 도감",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/오티스/EGO/마탄/21108_cg.webp",
    link: "/ego",
    isNew: true,
  },
  {
    name: "내 인격 분류",
    link: "/deck",
    isNew: true,
  },
  {
    name: "빵칭코",
    isNew: true,
    link: "/extraction",
  },
  {
    name: "리세마라 티어표",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/로쟈/Identity/남부 리우 협회 4과 부장/10908_normal.webp",
    link: "/tier",
  },
  {
    name: "키워드별 인격 분류표",
    image:
      "https://d33wpd0jv6m86d.cloudfront.net/이스마엘/Identity/흑운회 부조장/10811_gaksung.webp",
    link: "/keyword",
  },
  {
    name: "림북스 바로가기",
    /** 메인 배너 sub nav hover 라벨 */
    shortName: "림북스",
    subTitle: "인게임에서의 감동을 다시 한 번",
    image:
      "https://image.baslimbus.info/Heathcliff/Identities/The_Middle_Big_Brother/10715_gacksung.webp",
    link: "https://noita0130.github.io/LimBooks/",
    isLimBooks: true,
  },
];
