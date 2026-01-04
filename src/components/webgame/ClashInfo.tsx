"use client";

import { useEffect, useRef, useCallback } from "react";
import useStore from "@/zustand/store";

export default function ClashInfo({ char1Count = 3 }: { char1Count?: number }) {
  const {
    gameStatusState: { mind: char1Sanity },
    clashState: { triggerClash },
    setClashState,
  } = useStore();

  const char1HeadsProbability = (2 / 225) * char1Sanity + 0.5;

  const char1CoinsRef = useRef<HTMLDivElement>(null);
  const flipAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    flipAudioRef.current = new Audio("/assets/sound/cointoss/coin_flip.wav");
    return () => {
      flipAudioRef.current?.pause();
    };
  }, []);

  const createCoin = useCallback(() => {
    const wrapper = document.createElement("div");
    wrapper.style.perspective = "1000px";
    wrapper.style.flexShrink = "0";

    const coin = document.createElement("div");
    coin.className = "coin";
    coin.style.width = "60px";
    coin.style.height = "60px";
    coin.style.position = "relative";
    coin.style.transformStyle = "preserve-3d";
    coin.style.transition = "transform 0.1s";

    const front = document.createElement("div");
    front.style.position = "absolute";
    front.style.width = "100%";
    front.style.height = "100%";
    front.style.backfaceVisibility = "hidden";
    front.style.borderRadius = "50%";
    front.style.backgroundImage = "url(/assets/coin/BattleUI_NewCoin.png)";
    front.style.backgroundSize = "400%";
    front.style.backgroundPosition = "0% 0%";

    const back = document.createElement("div");
    back.style.position = "absolute";
    back.style.width = "100%";
    back.style.height = "100%";
    back.style.backfaceVisibility = "hidden";
    back.style.borderRadius = "50%";
    back.style.transform = "rotateY(180deg)";
    back.style.backgroundImage = "url(/assets/coin/BattleUI_NewCoin.png)";
    back.style.backgroundSize = "400%";
    back.style.backgroundPosition = "33.33% 0%";

    const crack = document.createElement("div");
    crack.className = "coin-crack";
    crack.style.position = "absolute";
    crack.style.width = "100%";
    crack.style.height = "100%";
    crack.style.backgroundImage = "url(/assets/coin/class_image.png)";
    crack.style.backgroundSize = "cover";
    crack.style.opacity = "0";
    crack.style.transition = "opacity 0.2s ease-in";
    crack.style.pointerEvents = "none";
    crack.style.borderRadius = "50%";
    back.appendChild(crack);

    coin.appendChild(front);
    coin.appendChild(back);
    wrapper.appendChild(coin);
    return wrapper;
  }, []);

  const setupCoins = useCallback(() => {
    if (!char1CoinsRef.current) return;
    char1CoinsRef.current.innerHTML = "";
    for (let i = 0; i < char1Count; i++) {
      char1CoinsRef.current.appendChild(createCoin());
    }
  }, [char1Count, createCoin]);

  useEffect(() => {
    setupCoins();
  }, [setupCoins]);

  const flipCoin = useCallback(
    (coin: HTMLElement, isHeads: boolean): Promise<boolean> => {
      return new Promise((resolve) => {
        const totalRotation = isHeads ? 1800 : 1980;
        const keyframeName = `flip${Date.now()}${Math.random()
          .toString()
          .replace(".", "")}`;
        const style = document.createElement("style");
        style.textContent = `@keyframes ${keyframeName} { 0% { transform: rotateY(0deg); } 100% { transform: rotateY(${totalRotation}deg); } }`;
        document.head.appendChild(style);
        coin.style.animation = `${keyframeName} 800ms ease-in-out`;
        setTimeout(() => {
          coin.style.animation = "";
          const finalRotation = isHeads ? 0 : 180;
          coin.style.transform = `rotateY(${finalRotation}deg)`;

          const crack = coin.querySelector(".coin-crack") as HTMLElement;
          if (crack && !isHeads) {
            crack.style.opacity = "1";
          }

          document.head.removeChild(style);
          new Audio(
            isHeads
              ? "/assets/sound/cointoss/coin_success.wav"
              : "/assets/sound/cointoss/coin_fail.wav"
          ).play();
          resolve(isHeads);
        }, 800);
      });
    },
    []
  );

  const startClash = useCallback(async () => {
    flipAudioRef.current?.play();
    const char1Coins = Array.from(
      char1CoinsRef.current?.querySelectorAll(".coin") || []
    ) as HTMLElement[];
    char1Coins.forEach((coin) => {
      coin.style.transform = "rotateY(0deg)";
      const crack = coin.querySelector(".coin-crack") as HTMLElement;
      if (crack) {
        crack.style.opacity = "0";
      }
    });
    const overlapDelay = 250;
    for (let i = 0; i < char1Coins.length; i++) {
      const isHeads = Math.random() < char1HeadsProbability;
      flipCoin(char1Coins[i], isHeads);
      if (i < char1Coins.length - 1)
        await new Promise((r) => setTimeout(r, overlapDelay));
    }
    setTimeout(() => setClashState({ isClashing: false }), 800);
  }, [char1HeadsProbability, flipCoin, setClashState]);

  useEffect(() => {
    if (triggerClash) {
      setClashState({ triggerClash: false });
      startClash();
    }
  }, [triggerClash, startClash, setClashState]);

  return (
    <div className="w-full bg-primary-200 rounded-md p-3 mb-3 ">
      {/* 상단: 판정 성공 요구치 */}
      <div className="flex justify-between items-center mb-2  ">
        <h3 className="text-primary-100 text-3xl font-bold font-sans">
          판정 성공 요구치
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-red-900 font-bold text-base">매우 불리</span>
          <span className="text-red-900 text-3xl font-black leading-none font-excelsior">
            25
          </span>
        </div>
      </div>

      {/* 하단: 플레이어 스탯 및 코인 */}
      <div className="flex justify-between items-end bg-primary-400 p-3 rounded-md">
        <div className="flex flex-col">
          <div className="text-primary-100 font-bold text-xl ">
            플레이어 합 능력치
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">
              <span className="text-primary-200">기본</span>{" "}
              <span className="text-primary-100 font-excelsior">10</span>
            </span>
            <span className="text-xl font-bold">
              <span className="text-primary-200">코인</span>{" "}
              <span className="text-primary-100 font-excelsior">+5</span>
            </span>
            {/* 코인 위력 표시 (네모) */}
            <div className="flex gap-1 ml-1">
              <div className="w-5 h-5 bg-[#a0a0a0] border border-[#555]"></div>
              <div className="w-5 h-5 bg-[#a0a0a0] border border-[#555]"></div>
            </div>
          </div>
        </div>

        {/* 코인 애니메이션 영역 */}
        <div className="flex flex-col items-end gap-2">
          <div
            ref={char1CoinsRef}
            className="flex gap-1.5 h-[60px] items-center"
          ></div>
        </div>
      </div>
    </div>
  );
}
