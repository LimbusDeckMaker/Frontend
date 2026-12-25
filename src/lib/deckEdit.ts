export interface DeckCardSnapshot {
  identityId: number | undefined;
  egoIds: number[];
  useCase: string | null;
}

/** 카드 창을 연 시점과 확정 시점 비교 — 에고 순서는 무시 */
export const isDeckCardChanged = (
  opened: DeckCardSnapshot | null,
  confirmed: DeckCardSnapshot
): boolean => {
  if (!opened) return false;
  const egoIds = new Set(opened.egoIds);
  return (
    opened.identityId !== confirmed.identityId ||
    opened.useCase !== confirmed.useCase ||
    egoIds.size !== new Set(confirmed.egoIds).size ||
    confirmed.egoIds.some((id) => !egoIds.has(id))
  );
};
