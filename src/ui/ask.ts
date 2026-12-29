/** In-game confirmation. Browser dialogs are blocked in some web views and look like browser settings. */
export function ask(message: string, yes = 'نعم', no = 'إلغاء'): Promise<boolean> {
  const dialog = document.createElement('dialog');
  dialog.className = 'ask';
  dialog.dir = document.documentElement.dir || 'rtl';
  const text = document.createElement('p'), row = document.createElement('div');
  text.textContent = message;
  dialog.append(text, row);
  return new Promise((resolve) => {
    const done = (value: boolean) => { dialog.close(); dialog.remove(); resolve(value); };
    const add = (label: string, value: boolean) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => done(value); row.append(b); };
    add(yes, true);
    if (no) add(no, false);
    dialog.oncancel = (e) => { e.preventDefault(); done(false); };
    document.body.append(dialog);
    dialog.showModal();
  });
}
