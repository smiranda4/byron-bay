'use client';

import type { ProductColor } from '@/lib/catalog';

export default function Swatches({
  colors,
  selected,
  onSelect,
  size = 'sm',
}: {
  colors: ProductColor[];
  selected: string;
  onSelect: (slug: string) => void;
  size?: 'sm' | 'lg';
}) {
  return (
    <div className={`swatches swatches--${size}`} role="radiogroup" aria-label="Color">
      {colors.map((c) => (
        <button
          key={c.slug}
          type="button"
          role="radio"
          aria-checked={c.slug === selected}
          aria-label={c.name}
          title={c.name}
          className={`swatch${c.slug === selected ? ' is-active' : ''}${c.hex === '#E6DACB' ? ' swatch--light' : ''}`}
          style={{ '--c': c.hex } as React.CSSProperties}
          onClick={() => onSelect(c.slug)}
        />
      ))}
    </div>
  );
}
