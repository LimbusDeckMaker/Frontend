/** 영역의 절반 이상(영역이 화면보다 길면 화면의 절반 이상)이 보이는가 */
export const isSectionExposed = (
  visibleHeight: number,
  sectionHeight: number,
  viewportHeight: number
): boolean => {
  const required = Math.min(sectionHeight, viewportHeight) / 2;
  return required > 0 && visibleHeight >= required;
};

/** active가 delayMs 동안 이어지면 onDwell을 1회 호출 */
export const createDwellTrigger = (onDwell: () => void, delayMs: number) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isDone = false;

  return {
    setActive(isActive: boolean) {
      if (isDone) return;
      if (!isActive) {
        clearTimeout(timer);
        timer = undefined;
        return;
      }
      timer ??= setTimeout(() => {
        isDone = true;
        onDwell();
      }, delayMs);
    },
  };
};
