import React from 'react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { Campaign, ContentItem } from '../../types/penahumas';

interface PerformanceChartsProps {
  contents: ContentItem[];
  campaign?: Campaign;
}

export const PerformanceCharts: React.FC<PerformanceChartsProps> = ({
  contents,
  campaign,
}) => {
  const { isMobile } = useBreakpoint();
  const measured = contents.filter((c) => Boolean(c.metrics));

  if (measured.length === 0) {
    return null;
  }

  const targetReach = campaign?.goals.kpiReach ?? 15000;
  const targetER = campaign?.goals.kpiEngagementRate ?? 4.5;

  const maxReach = Math.max(
    targetReach * 1.2,
    ...measured.map((m) => m.metrics?.reach ?? 0),
    1000
  );
  const maxER = Math.max(
    targetER * 1.3,
    ...measured.map((m) => m.metrics?.engagementRate ?? 0),
    6
  );

  // SVG dimensions
  const chartW = 560;
  const chartH = 220;
  const padL = 48;
  const padR = 20;
  const padT = 22;
  const padB = 42;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Bar Chart: Jangkauan vs Target */}
      <div
        className="bg-white border-2 border-[#2d2d2d] p-4 space-y-3"
        style={{
          borderRadius: WOBBLY_RADIUS.wobblyMd,
          boxShadow: '3px 3px 0px rgba(45,45,45,0.12)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg md:text-xl text-[#2d2d2d]">
            Grafik Batang: Jangkauan vs Target KPI
          </h3>
          <span className="text-xs font-bold text-[#2d2d2d]/70 tabular-nums">
            Target: {targetReach.toLocaleString('id-ID')}
          </span>
        </div>

        <div className="w-full">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto max-w-full"
            role="img"
            aria-label="Grafik batang perbandingan jangkauan konten terhadap target KPI"
          >
            <defs>
              <linearGradient id="barBlueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E0E8FA" />
                <stop offset="100%" stopColor="#61D0F0" />
              </linearGradient>
              <linearGradient id="barGreenGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E8F7D0" />
                <stop offset="100%" stopColor="#B5ED79" />
              </linearGradient>
              <linearGradient id="barPinkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#EF3D8B" />
              </linearGradient>
            </defs>

            {/* Axes */}
            <path
              d={`M ${padL} ${padT} L ${padL} ${padT + plotH} L ${padL + plotW} ${padT + plotH}`}
              stroke="#2d2d2d"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Target dashed line */}
            {(() => {
              const targetY =
                padT + plotH - (targetReach / maxReach) * plotH;
              return (
                <g>
                  <line
                    x1={padL}
                    y1={targetY}
                    x2={padL + plotW}
                    y2={targetY}
                    stroke="#EF3D8B"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={padL + plotW - 4}
                    y={targetY - 5}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight="700"
                    fill="#EF3D8B"
                  >
                    Target ({Math.round(targetReach / 1000)}rb)
                  </text>
                </g>
              );
            })()}

            {/* Bars */}
            {measured.map((item, idx) => {
              const reach = item.metrics?.reach ?? 0;
              const slotW = plotW / measured.length;
              const barW = Math.min(54, slotW * 0.58);
              const x = padL + idx * slotW + (slotW - barW) / 2;
              const barH = Math.max(6, (reach / maxReach) * plotH);
              const y = padT + plotH - barH;
              const achieved = reach >= targetReach;
              const shortLabel = isMobile
                ? `K${idx + 1}`
                : item.title.slice(0, 10) + (item.title.length > 10 ? '…' : '');

              return (
                <g key={item.id}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="6"
                    fill={achieved ? 'url(#barGreenGrad)' : 'url(#barPinkGrad)'}
                    stroke="#2d2d2d"
                    strokeWidth="2.2"
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#2d2d2d"
                  >
                    {reach >= 1000
                      ? `${(reach / 1000).toFixed(1)}rb`
                      : reach}
                  </text>
                  <text
                    x={x + barW / 2}
                    y={padT + plotH + 18}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#2d2d2d"
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend below on mobile, inline on desktop */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#2d2d2d] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 border border-[#2d2d2d] inline-block"
              style={{ background: GRADIENTS.green }}
            />
            Mencapai Target
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 border border-[#2d2d2d] inline-block"
              style={{ background: GRADIENTS.pink }}
            />
            Di Bawah Target
          </span>
        </div>
      </div>

      {/* Line Chart: Tren Engagement Rate (%) */}
      <div
        className="bg-white border-2 border-[#2d2d2d] p-4 space-y-3"
        style={{
          borderRadius: WOBBLY_RADIUS.wobblyMd,
          boxShadow: '3px 3px 0px rgba(45,45,45,0.12)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg md:text-xl text-[#2d2d2d]">
            Grafik Garis: Engagement Rate (%)
          </h3>
          <span className="text-xs font-bold text-[#2d2d2d]/70 tabular-nums">
            Target ER: {targetER}%
          </span>
        </div>

        <div className="w-full">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="w-full h-auto max-w-full"
            role="img"
            aria-label="Grafik garis engagement rate konten"
          >
            <defs>
              <linearGradient id="areaBlueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#61D0F0" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#E0E8FA" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* Axes */}
            <path
              d={`M ${padL} ${padT} L ${padL} ${padT + plotH} L ${padL + plotW} ${padT + plotH}`}
              stroke="#2d2d2d"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Target ER dashed line */}
            {(() => {
              const targetY = padT + plotH - (targetER / maxER) * plotH;
              return (
                <g>
                  <line
                    x1={padL}
                    y1={targetY}
                    x2={padL + plotW}
                    y2={targetY}
                    stroke="#EF3D8B"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={padL + 6}
                    y={targetY - 6}
                    fontSize="11"
                    fontWeight="700"
                    fill="#EF3D8B"
                  >
                    Target ER {targetER}%
                  </text>
                </g>
              );
            })()}

            {/* Polyline & Area */}
            {(() => {
              const points = measured.map((item, idx) => {
                const er = item.metrics?.engagementRate ?? 0;
                const x =
                  measured.length === 1
                    ? padL + plotW / 2
                    : padL + (idx / (measured.length - 1)) * (plotW - 40) + 20;
                const y = padT + plotH - (er / maxER) * plotH;
                return { x, y, er, item, idx };
              });

              const polyPoints = points.map((p) => `${p.x},${p.y}`).join(' ');
              const areaPath =
                points.length > 1
                  ? `M ${points[0].x} ${padT + plotH} L ${points
                      .map((p) => `${p.x} ${p.y}`)
                      .join(' L ')} L ${points[points.length - 1].x} ${padT + plotH} Z`
                  : '';

              return (
                <g>
                  {areaPath && <path d={areaPath} fill="url(#areaBlueGrad)" />}
                  {points.length > 1 && (
                    <polyline
                      points={polyPoints}
                      fill="none"
                      stroke="#2d2d2d"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {points.map((p) => (
                    <g key={p.item.id}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="7"
                        fill={p.er >= targetER ? '#B5ED79' : '#FFE26F'}
                        stroke="#2d2d2d"
                        strokeWidth="2.5"
                      />
                      <text
                        x={p.x}
                        y={p.y - 12}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#2d2d2d"
                      >
                        {p.er}%
                      </text>
                      <text
                        x={p.x}
                        y={padT + plotH + 18}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#2d2d2d"
                      >
                        {isMobile ? `K${p.idx + 1}` : p.item.platform.slice(0, 8)}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#2d2d2d] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 border border-[#2d2d2d] rounded-full inline-block"
              style={{ background: '#B5ED79' }}
            />
            ER ≥ Target
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 border border-[#2d2d2d] rounded-full inline-block"
              style={{ background: '#FFE26F' }}
            />
            ER &lt; Target
          </span>
        </div>
      </div>
    </div>
  );
};
