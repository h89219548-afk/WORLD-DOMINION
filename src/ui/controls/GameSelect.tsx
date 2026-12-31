import { Children, isValidElement, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Item { value: string; label: ReactNode; disabled: boolean }
type OptionProps = { value?: string | number; disabled?: boolean; children?: ReactNode };

/** Reads the `<option>` children, including those built from lists and fragments. */
function itemsOf(children: ReactNode, out: Item[] = []): Item[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as OptionProps;
    if (child.type !== 'option') { itemsOf(props.children, out); return; }
    out.push({ value: String(props.value ?? props.children ?? ''), label: props.children, disabled: !!props.disabled });
  });
  return out;
}

interface Props {
  value: string | number | undefined;
  onChange(e: { target: { value: string } }): void;
  children: ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
}

/** A drop-down drawn by the game, so the browser's own list never appears. */
export function GameSelect({ value, onChange, children, disabled, 'aria-label': label }: Props) {
  const [open, setOpen] = useState(false);
  const items = itemsOf(children);
  const current = items.find((i) => i.value === String(value));
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);
  const pick = (next: string) => { setOpen(false); if (next !== String(value)) onChange({ target: { value: next } }); };

  return <>
    <button type="button" className="game-select" aria-label={label} aria-haspopup="listbox" aria-expanded={open} disabled={disabled} data-value={value} onClick={() => setOpen(true)}>
      <span>{current?.label}</span><i aria-hidden="true">▾</i>
    </button>
    {open && createPortal(
      <div className="game-pop" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>
        <div className="game-pop__list" role="listbox" aria-label={label} onClick={(e) => e.stopPropagation()}>
          {items.map((i) => <button type="button" role="option" key={i.value} data-value={i.value} aria-selected={i === current} disabled={i.disabled}
            ref={i === current ? (node) => node?.scrollIntoView({ block: 'nearest' }) : undefined} onClick={(e) => { e.preventDefault(); pick(i.value); }}>{i.label}</button>)}
        </div>
      </div>, document.body)}
  </>;
}
