/** Web browsers only allow turning the screen from a tap, in full screen. The Android app is locked by its manifest. */
export function initLandscape() {
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  window.addEventListener('click', async () => {
    try {
      await document.documentElement.requestFullscreen?.();
      await (screen.orientation as ScreenOrientation & { lock?(o: string): Promise<void> }).lock?.('landscape');
    } catch { /* not supported: the player turns the phone by hand */ }
  }, { once: true });
}
