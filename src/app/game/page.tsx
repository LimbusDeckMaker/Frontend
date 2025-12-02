import GameplayLayout from "@/components/webgame/GameplayLayout";
import CoinTossAnimation from "@/components/game/CoinTossAnimation";
import WebGameClient from "@/components/game/WebGameClient";

export default function WebGame() {
  return (
    <>
      {/* <style jsx>{`
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
          appearance: textfield;
        }
      `}</style> */}

      <div className="w-full max-w-[1400px] px-4 mb-10">
        <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sans mb-4">
          웹게임
        </h1><GameplayLayout />;
        <WebGameClient />
      </div>
      <CoinTossAnimation char1Count={3} />
    </>
  );
}
