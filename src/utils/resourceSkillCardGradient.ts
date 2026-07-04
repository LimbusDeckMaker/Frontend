/** Identity & E.G.O skill cards — resource tint gradient */
const resourceConfig: { [key: string]: { borderClass: string; hex: string } } =
  {
    분노: { borderClass: "border-b-res-red", hex: "#8A3126" },
    색욕: { borderClass: "border-b-res-orange", hex: "#B3622E" },
    나태: { borderClass: "border-b-res-yellow", hex: "#E48800" },
    탐식: { borderClass: "border-b-res-green", hex: "#618129" },
    우울: { borderClass: "border-b-res-blue", hex: "#316672" },
    오만: { borderClass: "border-b-res-navy", hex: "#175184" },
    질투: { borderClass: "border-b-res-purple", hex: "#653E76" },
  };

/** 왼쪽: 자원색 60% 불투명 → 카드 너비 86% 지점에서 0%까지 감소 (이후 투명) */
export const hexToGradient = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `linear-gradient(to right, rgb(${r} ${g} ${b} / 0.6) 0%, transparent 86%)`;
};
/** Tailwind `amber-600` — 자원이 없거나 매핑에 없을 때 */
export const amber600Gradient = hexToGradient("#d97706");

export const resourceGradientMap = Object.fromEntries(
  Object.entries(resourceConfig).map(([k, v]) => [k, hexToGradient(v.hex)])
);

export const resourceBorderClassMap = Object.fromEntries(
  Object.entries(resourceConfig).map(([k, v]) => [k, v.borderClass])
);
