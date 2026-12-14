'use client';

import { useState } from 'react';
import { SIZE_CHARTS, SIZES, type ProductType } from '@/lib/catalog';

const TABS: { type: ProductType; label: string }[] = [
  { type: 'buzo', label: 'Buzo / Crew neck' },
  { type: 'canguro', label: 'Hoodie / Canguro' },
];

const ROWS = [
  { key: 'ancho', label: 'Ancho', basic: true },
  { key: 'largo', label: 'Largo total', basic: true },
  { key: 'manga', label: 'Largo manga', basic: false },
  { key: 'hombros', label: 'Hombros', basic: false },
] as const;

/** Tabla de talles con pestañas. `compactOnMobile` muestra solo ancho y largo en el celular hasta desplegar. */
export default function SizeGuide({
  initialType = 'buzo',
  compactOnMobile = false,
}: {
  initialType?: ProductType;
  compactOnMobile?: boolean;
}) {
  const [type, setType] = useState<ProductType>(initialType);
  const [expanded, setExpanded] = useState(false);
  const chart = SIZE_CHARTS[type];

  return (
    <div className={`size-guide${compactOnMobile && !expanded ? ' is-compact' : ''}`}>
      <div className="tabs" role="tablist" aria-label="Prenda">
        {TABS.map((t) => (
          <button
            key={t.type}
            type="button"
            role="tab"
            aria-selected={t.type === type}
            className={`tab${t.type === type ? ' is-active' : ''}`}
            onClick={() => setType(t.type)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <table className="size-table" role="tabpanel">
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">Medida</span>
            </th>
            {SIZES.map((s) => (
              <th key={s} scope="col">
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.key} className={row.basic ? undefined : 'size-table__extra'}>
              <th scope="row">{row.label}</th>
              {SIZES.map((s) => (
                <td key={s}>{chart[s][row.key]} cm</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {compactOnMobile && (
        <button type="button" className="size-guide__more" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Ver menos ↑' : 'Ver guía completa →'}
        </button>
      )}
    </div>
  );
}
