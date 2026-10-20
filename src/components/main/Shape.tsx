import { cn } from "@/lib/utils";

interface ShapeProps {
  className?: string;
}

const SHAPE_WIDTH = 1257;
const SHAPE_HEIGHT = 815;
const SHAPE_CENTER = { x: 407.5, y: 407.5 };

/** 중심 동심원 반지름 (바깥 → 안쪽) */
const RING_RADII = [407, 361, 143, 131, 21, 8];

/** 바깥 링 위의 작은 원 */
const BOLT_RADIUS = 14;
const BOLT_CENTERS = [
  { x: 150.5, y: 693.5 },
  { x: 337.5, y: 783.5 },
  { x: 524.5, y: 774.5 },
  { x: 664.5, y: 693.5 },
  { x: 775.5, y: 524.5 },
  { x: 786.5, y: 345.5 },
];

/**
 * 메인 배경 장식 — 기어형 동심원 라인.
 * 선 색은 `currentColor` (기본 `text-primary-200` = #996633).
 */
const Shape = ({ className }: ShapeProps) => {
  return (
    <svg
      width={SHAPE_WIDTH}
      height={SHAPE_HEIGHT}
      viewBox={`0 0 ${SHAPE_WIDTH} ${SHAPE_HEIGHT}`}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cn("text-primary-200", className)}
    >
      {RING_RADII.map((radius) => (
        <circle key={radius} cx={SHAPE_CENTER.x} cy={SHAPE_CENTER.y} r={radius} />
      ))}
      {BOLT_CENTERS.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={BOLT_RADIUS} />
      ))}
      <path d={`M416 406.5H${SHAPE_WIDTH}`} />
      <path d="M407.5 399V190" />
    </svg>
  );
};

export default Shape;
