"use client";

import { motion, useAnimation } from "framer-motion";
import Image from "next/image";
import { useCallback, useRef } from "react";

const ASSET_BASE = "/assets/extraction";
const TOOTH_INITIAL_SCALE = 1.7;

const ExtractionStage = () => {
  const stageControls = useAnimation();
  const upControls = useAnimation();
  const downControls = useAnimation();
  const bgControls = useAnimation();
  const oldBgControls = useAnimation();
  const newBgControls = useAnimation();
  const wallControls = useAnimation();
  const whiteControls = useAnimation();
  const playedRef = useRef(false);

  const play = useCallback(async () => {
    if (playedRef.current) return;
    playedRef.current = true;

    await Promise.all([
      upControls.start({
        scaleY: 1,
        transition: { duration: 0.5, ease: "easeOut" },
      }),
      downControls.start({
        scaleY: 1,
        transition: { duration: 0.5, ease: "easeOut" },
      }),
    ]);

    await stageControls.start({
      x: [0, -10, 10, -8, 8, -4, 4, 0],
      y: [0, -4, 4, -3, 3, -2, 2, 0],
      transition: { duration: 0.4, ease: "linear" },
    });

    const whiteInPromise = whiteControls.start({
      opacity: 1,
      transition: { duration: 2.6, ease: "easeInOut" },
    });

    await Promise.all([
      upControls.start({
        y: "-100%",
        transition: { duration: 0.6, ease: "easeIn" },
      }),
      downControls.start({
        y: "100%",
        transition: { duration: 0.6, ease: "easeIn" },
      }),
    ]);

    await stageControls.start({
      x: [0, -12, 12, -8, 8, 0],
      y: [0, -5, 5, -3, 3, 0],
      transition: { duration: 0.35, ease: "linear" },
    });

    await Promise.all([
      stageControls.start({
        x: [0, -16, 16, -12, 12, -6, 6, 0],
        y: [0, -7, 7, -4, 4, -2, 2, 0],
        transition: { duration: 0.6, ease: "linear" },
      }),
      bgControls.start({
        scale: 1.5,
        transition: { duration: 0.6, ease: "easeOut" },
      }),
    ]);

    await whiteInPromise;

    await Promise.all([
      oldBgControls.start({
        opacity: 0,
        transition: { duration: 0.01 },
      }),
      newBgControls.start({
        opacity: 1,
        transition: { duration: 0.01 },
      }),
      wallControls.start({
        opacity: 0,
        transition: { duration: 0.01 },
      }),
      bgControls.start({
        scale: 1,
        transition: { duration: 0.01 },
      }),
    ]);

    await whiteControls.start({
      opacity: 0,
      transition: { duration: 1, ease: "easeOut" },
    });
  }, [
    stageControls,
    upControls,
    downControls,
    bgControls,
    oldBgControls,
    newBgControls,
    wallControls,
    whiteControls,
  ]);

  return (
    <motion.div
      animate={stageControls}
      onClick={play}
      className="relative aspect-video w-full cursor-pointer overflow-hidden rounded-lg bg-black"
    >
      <motion.div className="absolute inset-0" animate={bgControls}>
        <motion.div
          className="absolute inset-0 z-0"
          initial={{ opacity: 1 }}
          animate={oldBgControls}
        >
          <Image
            src={`${ASSET_BASE}/background_sphere.webp`}
            alt="배경"
            fill
            priority
            sizes="100vw"
            className="pointer-events-none select-none object-cover"
          />
        </motion.div>

        <motion.div
          className="absolute inset-0 z-[1]"
          initial={{ opacity: 0 }}
          animate={newBgControls}
        >
          <Image
            src={`${ASSET_BASE}/FX_Tex_UI_Gacha_BGSpace_Normal.png`}
            alt="공간 배경"
            fill
            priority
            sizes="100vw"
            className="pointer-events-none select-none object-cover"
          />
        </motion.div>

        <motion.div
          className="absolute inset-0 z-10"
          initial={{ opacity: 1 }}
          animate={wallControls}
        >
          <Image
            src={`${ASSET_BASE}/wall.png`}
            alt="벽"
            fill
            priority
            sizes="100vw"
            className="pointer-events-none select-none object-cover"
          />
        </motion.div>
      </motion.div>

      <motion.img
        src={`${ASSET_BASE}/tooth_up_bld.png`}
        alt="상단 이빨"
        className="pointer-events-none absolute left-0 top-0 z-20 w-full origin-top select-none"
        initial={{ scaleY: TOOTH_INITIAL_SCALE, y: 0 }}
        animate={upControls}
      />

      <motion.img
        src={`${ASSET_BASE}/tooth_down_bld.png`}
        alt="하단 이빨"
        className="pointer-events-none absolute bottom-0 left-0 z-20 w-full origin-bottom select-none"
        initial={{ scaleY: TOOTH_INITIAL_SCALE, y: 0 }}
        animate={downControls}
      />

      <motion.div
        className="pointer-events-none absolute inset-0 z-[25] bg-white"
        initial={{ opacity: 0 }}
        animate={whiteControls}
      />
    </motion.div>
  );
};

export default ExtractionStage;
