'use client';

import { useState } from 'react';
import { formatDate, formatMoney } from '@/lib/format';
import styles from './SalesChart.module.css';

const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

function label(key: string, byMonth: boolean) {
  if (byMonth) {
    const [year, month] = key.split('-');
    return `${MONTHS[Number(month) - 1]}/${year.slice(2)}`;
  }
  return key.slice(8, 10);
}

// Valor "redondo" para o topo do eixo (ex: 600, 1.000, 2.500)
function niceMax(value: number) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  const step =
    [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * power >= value) ?? 10;
  return step * power;
}

// Barras de quanto foi vendido em cada dia (ou mês) do período
export function SalesChart({
  data,
  byMonth,
}: {
  data: { key: string; value: number }[];
  byMonth: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 960;
  const height = 240;
  const pad = { top: 12, right: 8, bottom: 28, left: 64 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const slot = plotW / Math.max(data.length, 1);
  const barW = Math.max(Math.min(slot - 2, 28), 2);
  const ticks = [0, max / 2, max];
  // Muitos dias: mostra só alguns rótulos para não encavalar
  const every = Math.ceil(data.length / 16);
  const active = hover !== null ? data[hover] : null;

  return (
    <div className={styles.wrap}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.svg}
        role="img"
        aria-label={byMonth ? 'Vendido por mês' : 'Vendido por dia'}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((tick) => {
          const y = pad.top + plotH - (tick / max) * plotH;
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                className={tick === 0 ? styles.baseline : styles.grid}
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                className={styles.axis}
                textAnchor="end"
              >
                {formatMoney(tick).replace(',00', '')}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const h = (d.value / max) * plotH;
          const x = pad.left + i * slot + (slot - barW) / 2;
          const y = pad.top + plotH - h;
          return (
            <g key={d.key}>
              {/* Área de passar o mouse maior que a barra */}
              <rect
                x={pad.left + i * slot}
                y={pad.top}
                width={slot}
                height={plotH}
                className={styles.hit}
                onMouseEnter={() => setHover(i)}
              />
              {d.value > 0 && (
                <path
                  d={`M${x},${y + h} V${y + Math.min(4, h)} Q${x},${y} ${x + Math.min(4, barW / 2)},${y} H${x + barW - Math.min(4, barW / 2)} Q${x + barW},${y} ${x + barW},${y + Math.min(4, h)} V${y + h} Z`}
                  className={hover === i ? styles.barActive : styles.bar}
                  pointerEvents="none"
                />
              )}
              {i % every === 0 && (
                <text
                  x={pad.left + i * slot + slot / 2}
                  y={height - 8}
                  className={styles.axis}
                  textAnchor="middle"
                >
                  {label(d.key, byMonth)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {active && hover !== null && (
        <div
          className={styles.tip}
          style={{
            left: `${((pad.left + hover * slot + slot / 2) / width) * 100}%`,
          }}
        >
          <span>
            {byMonth ? label(active.key, true) : formatDate(active.key)}
          </span>
          <strong className="num">{formatMoney(active.value)}</strong>
        </div>
      )}
    </div>
  );
}
