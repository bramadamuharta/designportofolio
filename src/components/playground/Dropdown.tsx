import { useEffect, useId, useRef, useState } from 'react';
import { BrushFill, brushClasses } from '@/components/kit/Actions';

export type Option<T extends string> = { value: T; label: string };

/**
 * A select for the floating bar: the button says what it sets and what it is
 * set to ("View · Grid"); its options open above it, since the bar sits at the
 * bottom of the screen.
 *
 * It follows the select-only combobox pattern: the button holds focus, the
 * arrows move through the options (they also open the list), Enter or Space
 * picks, Esc and Tab close, and a click outside closes. The current option is
 * painted with the yellow brush.
 */
export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<Option<T>>;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const [active, setActive] = useState(selected);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const show = () => {
    setActive(selected);
    setOpen(true);
  };
  const pick = (i: number) => {
    const option = options[i];
    if (option) onChange(option.value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        if (!open) return show();
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setActive((a) => Math.min(last, Math.max(0, a + step)));
        return;
      }
      case 'Home':
      case 'End':
        if (!open) return;
        e.preventDefault();
        setActive(e.key === 'Home' ? 0 : last);
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) pick(active);
        else show();
        return;
      case 'Escape':
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        return;
      case 'Tab':
        setOpen(false);
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={`${label}: ${options[selected]?.label ?? ''}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className="flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.9375rem] whitespace-nowrap text-ink transition-colors hover:bg-ink/10"
      >
        <span className="text-muted">{label}</span>
        <span className="font-medium">{options[selected]?.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={`size-3 transition-transform duration-200 ${open ? '' : 'rotate-180'}`}
        >
          <path
            d="M2 7.5 6 3.5l4 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        hidden={!open}
        className="absolute bottom-[calc(100%+0.75rem)] left-1/2 min-w-full -translate-x-1/2 rounded-[18px] bg-surface p-1.5 shadow-[0_12px_30px_rgb(0_0_0/0.45)]" /* taste-skill-ignore: floats over the canvas */
      >
        {options.map((o, i) => {
          const on = i === selected;
          return (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={on}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
              className={`${brushClasses('primary', 'sm')} flex w-full cursor-pointer justify-start! px-4 ${on ? '' : 'text-ink'} ${i === active && !on ? 'bg-ink/10' : ''} rounded-[12px]`}
            >
              {on ? <BrushFill tone="primary" /> : null}
              {o.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
