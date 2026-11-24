/** 버튼 목록 순서를 유지한 채 name 하나를 선택/해제한 결과 — 순서가 고정돼야 같은 선택이 같은 쿼리 키가 된다 */
export const toggleSelection = (
  allNames: string[],
  selected: string[],
  name: string
): string[] =>
  selected.includes(name)
    ? selected.filter((n) => n !== name)
    : allNames.filter((n) => n === name || selected.includes(n));
