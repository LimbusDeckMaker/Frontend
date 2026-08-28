"use client";

import { motion } from "framer-motion";
import { EXTRACTION_ASSET_BASE } from "@/constants/extractionAssets";
import type { ExtractionControls } from "@/hooks/useExtractionSequence";

/** 닫힘 상태(scaleY) 초기값 */
const TOOTH_INITIAL_SCALE = 1.7;

interface ExtractionTeethProps {
  upControls: ExtractionControls;
  downControls: ExtractionControls;
}

/** 상·하단 이빨 — 모바일은 중앙 결합, 데스크탑은 상하 가장자리 */
export const ExtractionTeeth = ({ upControls, downControls }: ExtractionTeethProps) => (
  <>
    <div className="pointer-events-none absolute left-1/2 top-[56%] z-20 w-[172%] -translate-x-1/2 -translate-y-full md:left-0 md:top-0 md:w-full md:translate-x-0 md:translate-y-0">
      <motion.img
        src={`${EXTRACTION_ASSET_BASE}/tooth_up_bld.png`}
        alt="상단 이빨"
        className="w-full origin-bottom select-none md:origin-top"
        initial={{ scaleY: TOOTH_INITIAL_SCALE, y: 0 }}
        animate={upControls}
      />
    </div>

    <div className="pointer-events-none absolute bottom-[56%] left-1/2 z-20 w-[184%] -translate-x-1/2 translate-y-full md:bottom-0 md:left-0 md:w-full md:translate-x-0 md:translate-y-0">
      <motion.img
        src={`${EXTRACTION_ASSET_BASE}/tooth_down_bld.png`}
        alt="하단 이빨"
        className="w-full origin-top select-none md:origin-bottom"
        initial={{ scaleY: TOOTH_INITIAL_SCALE, y: 0 }}
        animate={downControls}
      />
    </div>
  </>
);
