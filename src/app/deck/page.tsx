import DeckMaking from "@/components/deck/DeckMaking";

export default function DeckListPage() {
  return (
    <div>
      <h1 className="text-lg md:text-2xl font-bold text-primary-100 font-sansBold">
        내 인격 분류
      </h1>

      <DeckMaking />
    </div>
  );
}
