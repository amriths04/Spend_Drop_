import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface DropdownItem {
  value: string;
  label: string;
  emoji?: string;
}

interface DropdownProps {
  items: DropdownItem[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function Dropdown({ items, value, onChange, placeholder = 'Select...' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const updatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    }
  };

  const toggle = () => {
    if (!open) updatePosition();
    setOpen(prev => !prev);
  };

  const selected = items.find(item => item.value === value);

  const panel = open ? (
    <div
      className="fixed z-[9999] mt-1 rounded-lg border border-black/5 bg-white/95 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-800/95 overflow-hidden"
      style={{ top: position.top, left: position.left, width: position.width }}
    >
      <div className="max-h-60 overflow-y-auto">
        {items.map(item => (
          <button
            key={item.value}
            type="button"
            onClick={() => { onChange(item.value); setOpen(false); }}
            className={`w-full text-left px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 ${value === item.value ? 'text-slate-900 dark:text-white font-medium bg-black/5 dark:bg-white/10' : 'text-slate-700 dark:text-slate-200'}`}
          >
            {item.emoji && <span>{item.emoji}</span>}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className="relative" ref={ref}>
        <button
          ref={buttonRef}
          type="button"
          onClick={toggle}
          className="w-full border border-black/5 bg-white/60 rounded-lg px-3 py-2 pr-8 text-left text-slate-900 dark:bg-white/[0.08] dark:text-white dark:border-white/10 backdrop-blur-xl appearance-none flex items-center justify-between"
        >
          <span className={selected ? '' : 'text-slate-400 dark:text-white/40'}>
            {selected ? selected.label : placeholder}
          </span>
          <svg className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 h-full w-4 text-slate-500 dark:text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
      {createPortal(panel, document.body)}
    </>
  );
}
