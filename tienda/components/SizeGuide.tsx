'use client';

import { useState } from 'react';
import type { Category } from '@/lib/catalog';

/**
 * Tabla de talles con una pestaña por categoría (las que tienen medidas
 * cargadas en el admin). `compactOnMobile` muestra solo las dos primeras
 * medidas en el celular hasta desplegar.
 */
export default function SizeGuide({
  categories,
  initialType,
  compactOnMobile = false,
}: {
  categories: Category[];
  initialType?: string;
  compactOnMobile?: boolean;
}) {
  const withChart = categories.filter((c) => c.chart.length > 0);
  const [type, setType] = useState(initialType);
  const [expanded, setExpanded] = useState(false);
  const current = withChart.find((c) => c.slug === type) ?? withChart[0];
  if (!current) return null;

  return (
    <div className={`size-guide${compactOnMobile && !expanded ? ' is-compact' : ''}`}>
      {withChart.length > 1 && (
        <div className="tabs" role="tablist" aria-label="Prenda">
          {withChart.map((c) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={c.slug === current.slug}
              className={`tab${c.slug === current.slug ? ' is-active' : ''}`}
              onClick={() => setType(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
      <table className="size-table" role={withChart.length > 1 ? 'tabpanel' : undefined}>
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">Medida</span>
            </th>
            {current.sizes.map((s) => (
              <th key={s} scope="col">
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {current.chart.map((row, i) => (
            <tr key={row.label} className={i < 2 ? undefined : 'size-table__extra'}>
              <th scope="row">{row.label}</th>
              {current.sizes.map((s) => (
                <td key={s}>{row.values[s] != null ? `${row.values[s]} cm` : '–'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {compactOnMobile && current.chart.length > 2 && (
        <button type="button" className="size-guide__more" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>
          {expanded ? 'Ver menos ↑' : 'Ver guía completa →'}
        </button>
      )}
    </div>
  );
}
