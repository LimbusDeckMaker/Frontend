export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => Promise<ReturnType<T>> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let pendingPromises: {
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
  }[] = [];

  return (...args: Parameters<T>): Promise<ReturnType<T>> => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    return new Promise((resolve, reject) => {
      pendingPromises.push({ resolve, reject });
      timeoutId = setTimeout(async () => {
        const currentPromises = [...pendingPromises];
        pendingPromises = [];
        try {
          const result = await fn(...args);
          currentPromises.forEach((p) => p.resolve(result));
        } catch (error) {
          currentPromises.forEach((p) => p.reject(error));
        } finally {
          timeoutId = null;
        }
      }, delay);
    });
  };
}
