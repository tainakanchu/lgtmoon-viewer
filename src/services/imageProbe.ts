export function canLoadImage(url: string, timeoutMs?: number): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (ok: boolean) => {
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    if (timeoutMs !== undefined) {
      timer = setTimeout(() => {
        img.src = "";
        finish(false);
      }, timeoutMs);
    }
    img.src = url;
  });
}
