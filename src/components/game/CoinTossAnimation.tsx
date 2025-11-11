"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import useStore from "@/zustand/store";

interface CoinTossAnimationProps {
  char1Count: number;
}

const CoinTossAnimation: React.FC<CoinTossAnimationProps> = ({
  char1Count,
}) => {
  const {
    gameStatusState: { mind: char1Sanity },
  } = useStore();
  const [isClashing, setIsClashing] = useState(false);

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
    coin.style.width = "25px";
    coin.style.height = "25px";
    coin.style.position = "relative";
    coin.style.transformStyle = "preserve-3d";
    coin.style.transition = "transform 0.1s";

    // 앞면 (스프라이트 시트의 첫 번째 위치)
    const front = document.createElement("div");
    front.style.position = "absolute";
    front.style.width = "100%";
    front.style.height = "100%";
    front.style.backfaceVisibility = "hidden";
    front.style.borderRadius = "50%";
    front.style.overflow = "hidden";
    front.style.backgroundImage = "url(/assets/coin/BattleUI_NewCoin.png)";
    front.style.backgroundSize = "400%";
    front.style.backgroundPosition = "0% 0%";

    // 뒷면 (스프라이트 시트의 두 번째 위치)
    const back = document.createElement("div");
    back.style.position = "absolute";
    back.style.width = "100%";
    back.style.height = "100%";
    back.style.backfaceVisibility = "hidden";
    back.style.borderRadius = "50%";
    back.style.overflow = "hidden";
    back.style.transform = "rotateY(180deg)";
    back.style.backgroundImage = "url(/assets/coin/BattleUI_NewCoin.png)";
    back.style.backgroundSize = "400%";
    back.style.backgroundPosition = "33.33% 0%";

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

  // 코인 생성
  useEffect(() => {
    setupCoins();
  }, [setupCoins]);

  const flipCoin = (coin: HTMLElement, isHeads: boolean): Promise<boolean> => {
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
        document.head.removeChild(style);

        const audio = new Audio(
          isHeads
            ? "/assets/sound/cointoss/coin_success.wav"
            : "/assets/sound/cointoss/coin_fail.wav"
        );
        audio.play();

        resolve(isHeads);
      }, 800);
    });
  };

  const startClash = async () => {
    setIsClashing(true);
    flipAudioRef.current?.play();

    const char1Coins = Array.from(
      char1CoinsRef.current?.querySelectorAll(".coin") || []
    ) as HTMLElement[];

    // 모든 코인을 초기 상태로
    [...char1Coins].forEach((coin) => {
      coin.style.transform = "rotateY(0deg)";
    });

    const overlapDelay = 250;

    // 캐릭터 1 코인 뒤집기
    const char1FlipProcess = (async () => {
      const char1Promises: Promise<boolean>[] = [];
      for (let i = 0; i < char1Coins.length; i++) {
        const isHeads = Math.random() < char1HeadsProbability;
        const promise = flipCoin(char1Coins[i], isHeads).then((result) => {
          return result;
        });
        char1Promises.push(promise);

        if (i < char1Coins.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, overlapDelay));
        }
      }
      await Promise.all(char1Promises);
    })();

    await char1FlipProcess;

    setIsClashing(false);
  };

  return (
    <>
      <div className="flex flex-col gap-2.5 mb-[7.5px] w-full max-w-[350px] px-1">
        {/* 캐릭터 1 */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-1.5 w-full">
          {/* 왼쪽: 캐릭터 정보 & 코인 */}
          <div className="flex flex-col items-center gap-[3.75px] flex-1 w-full">
            <div
              ref={char1CoinsRef}
              className="flex gap-[3.75px] justify-center flex-wrap p-[2.5px]"
            ></div>
          </div>
        </div>
      </div>

      <button
        onClick={startClash}
        disabled={isClashing}
        className="py-[15px] px-10 text-lg font-bold bg-[#4a3424] text-[#d4af77] border-2 border-[#6b4e31] rounded-lg cursor-pointer shadow-[0_5px_15px_rgba(0,0,0,0.5)] transition-all duration-200 hover:enabled:-translate-y-0.5 hover:enabled:shadow-[0_7px_20px_rgba(0,0,0,0.7)] hover:enabled:bg-[#5a4234] active:enabled:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        합 진행
      </button>
      <div className="text-primary-100 text-lg mt-4">
        앞면 확률: {(char1HeadsProbability * 100).toFixed(2)}%
      </div>
    </>
  );
};

export default CoinTossAnimation;
