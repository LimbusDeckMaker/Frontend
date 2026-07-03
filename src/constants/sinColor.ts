/** 죄악 속성별 Tailwind 색상 토큰 (분노~질투, passive는 primary-400) */
export const SIN_COLOR_MAP = {
  anger: "res-red", // 분노
  lust: "res-orange", // 색욕
  sloth: "res-yellow", // 나태
  gluttony: "res-green", // 탐식
  gloom: "res-blue", // 우울
  pride: "res-navy", // 오만
  envy: "res-purple", // 질투
  passive: "primary-400", // 패시브
} as const;

export type SinType = keyof typeof SIN_COLOR_MAP;

/** CSS 변수로 색상을 동적으로 주입하기 위한 매핑 */
export const SIN_HEX_MAP: Record<SinType, string> = {
  anger: "#8A3126",
  lust: "#B3622E",
  sloth: "#E48800",
  gluttony: "#618129",
  gloom: "#316672",
  pride: "#175184",
  envy: "#653E76",
  passive: "#3A2716",
};
