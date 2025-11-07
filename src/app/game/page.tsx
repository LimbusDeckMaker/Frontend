import WebGameClient from "@/components/game/WebGameClient";

export default function WebGame() {
  return (
    <div className="p-4">
      <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sans mb-4">
        웹게임
      </h1>
      <WebGameClient />
    </div>
  );
}
