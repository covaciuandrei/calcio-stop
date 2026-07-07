import React, { useEffect, useRef, useState } from 'react';
import { IconChevronDown, IconShield, IconUser } from './storeIcons';

export interface PdpOption {
  id: string | null;
  name: string;
  priceLabel?: string;
  image?: string;
  fallback?: 'badge' | 'nameset';
}

interface Props {
  value: string | null;
  options: PdpOption[];
  onChange: (id: string | null) => void;
  ariaLabel?: string;
}

const Thumb: React.FC<{ opt: PdpOption }> = ({ opt }) => (
  <span className="pdp-select__thumb">
    {opt.image ? <img src={opt.image} alt="" /> : opt.fallback === 'nameset' ? <IconUser /> : <IconShield />}
  </span>
);

const PdpSelect: React.FC<Props> = ({ value, options, onChange, ariaLabel }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`pdp-select ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className="pdp-select__trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {selected && <Thumb opt={selected} />}
        <span className="pdp-select__label">
          <span className="pdp-select__name">{selected?.name}</span>
          {selected?.priceLabel && <span className="pdp-select__price">{selected.priceLabel}</span>}
        </span>
        <IconChevronDown />
      </button>

      {open && (
        <ul className="pdp-select__menu" role="listbox">
          {options.map((opt) => (
            <li key={opt.id ?? 'none'} role="option" aria-selected={opt.id === value}>
              <button
                type="button"
                className={`pdp-select__option ${opt.id === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
              >
                <Thumb opt={opt} />
                <span className="pdp-select__label">
                  <span className="pdp-select__name">{opt.name}</span>
                  {opt.priceLabel && <span className="pdp-select__price">{opt.priceLabel}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PdpSelect;
