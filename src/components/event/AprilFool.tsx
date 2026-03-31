"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";

const AprilFool = () => {
  const [showImage, setShowImage] = useState(false);

  useEffect(() => {
    // 1초 뒤에 이미지가 "짜잔" 하고 나타남
    const timer = setTimeout(() => {
      setShowImage(true);
      fireConfetti();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const fireConfetti = () => {
    const duration = 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#a855f7", "#ffffff", "#e9d5ff"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#a855f7", "#ffffff", "#e9d5ff"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  return (
    <div className="relative w-full min-h-screen bg-primary-450 overflow-hidden flex items-center justify-center">
      <AnimatePresence>
        {!showImage ? (
          <motion.div
            key="overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 z-50 bg-black"
          />
        ) : (
          <motion.div
            key="image"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.1
            }}
            className="relative w-full h-[80vh]"
          >
            <Image
              src="/assets/event/aprilFool.webp"
              alt="April Fool Event"
              fill
              className="object-contain"
              priority
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 배경 장식용 효과 (선택사항) */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,_#ffffff_0%,_transparent_70%)]" />
    </div>
  );
};

export default AprilFool;
