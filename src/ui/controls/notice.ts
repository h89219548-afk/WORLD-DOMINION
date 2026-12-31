/** A short message in the game's own style, in place of the browser's alert box. */
export function notice(message: string) {
  document.querySelector('.game-notice')?.remove();
  const box = document.createElement('button');
  box.type = 'button';
  box.className = 'game-notice';
  box.setAttribute('role', 'alert');
  box.textContent = message;
  box.onclick = () => box.remove();
  document.body.append(box);
  setTimeout(() => box.remove(), 4000);
}
