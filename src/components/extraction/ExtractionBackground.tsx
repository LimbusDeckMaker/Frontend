"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { EXTRACTION_ASSET_BASE } from "@/constants/extractionAssets";
import type { ExtractionControls } from "@/hooks/useExtractionSequence";

interface ExtractionBackgroundProps {
  /** 전체 배경 줌(scale) 래퍼 */
  bgControls: ExtractionControls;
  /** 초기 구체 배경 (페이드아웃) */
  oldBgControls: ExtractionControls;
  /** 최종 공간 배경 (페이드인) */
  newBgControls: ExtractionControls;
  /** 벽 오버레이 (페이드아웃) */
  wallControls: ExtractionControls;
}

/** 추출 스테이지 배경 3레이어 — 구체 → 공간 전환 + 벽 */
export const ExtractionBackground = ({
  bgControls,
  oldBgControls,
  newBgControls,
  wallControls,
}: ExtractionBackgroundProps) => (
  <motion.div className="absolute inset-0" animate={bgControls}>
    <motion.div
      className="absolute inset-[-25%] z-0 md:inset-0"
      initial={{ opacity: 1 }}
      animate={oldBgControls}
    >
      <Image
        src={`${EXTRACTION_ASSET_BASE}/stage/background_sphere.webp`}
        alt="배경"
        fill
        priority
        sizes="100vw"
        className="pointer-events-none select-none object-contain md:object-cover"
      />
    </motion.div>

    <motion.div
      className="absolute inset-0 z-[1]"
      initial={{ opacity: 0 }}
      animate={newBgControls}
    >
      <Image
        src={`${EXTRACTION_ASSET_BASE}/stage/FX_Tex_UI_Gacha_BGSpace_Normal.webp`}
        alt="공간 배경"
        fill
        priority
        sizes="100vw"
        className="pointer-events-none select-none object-cover object-center"
      />
    </motion.div>

    <motion.div
      className="absolute inset-0 z-10"
      initial={{ opacity: 1 }}
      animate={wallControls}
    >
      <Image
        src={`${EXTRACTION_ASSET_BASE}/stage/wall.webp`}
        alt="벽"
        fill
        priority
        sizes="100vw"
        className="pointer-events-none select-none object-cover"
      />
    </motion.div>
  </motion.div>
);
