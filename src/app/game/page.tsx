import GameStatus from "@/components/game/GameStatus";

export default function WebGame() {
  return (
    <div className="p-4">
      <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sans mb-4">
        웹게임
      </h1>
      <GameStatus hp={100} hpMax={100} mind={-45} mindMax={45} />
    </div>
  );
}
