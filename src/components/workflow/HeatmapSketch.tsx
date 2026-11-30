import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  DAYS_OF_WEEK,
  GRADIENTS,
  PLATFORMS,
  WOBBLY_RADIUS,
} from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { ActiveHourGrid, Platform } from '../../types/penahumas';
import {
  computeGoldenHours,
  createDefaultActiveHourGrid,
} from '../../utils/workflow';
import { SketchButton } from '../ui/SketchButton';

interface HeatmapSketchProps {
  activeHours: Partial<Record<Platform, ActiveHourGrid>>;
  onChangeGrid: (platform: Platform, grid: ActiveHourGrid) => void;
  readOnly?: boolean;
}

const TIME_BLOCKS = [
  { label: 'Pagi', sub: '06–11', hours: [6, 7, 8, 9, 10, 11] },
  { label: 'Siang', sub: '12–15', hours: [12, 13, 14, 15] },
  { label: 'Sore', sub: '16–18', hours: [16, 17, 18] },
  { label: 'Malam', sub: '19–23', hours: [19, 20, 21, 22, 23] },
];

function intensityToPinkHex(val: number): string {
  // Interpolate #FFFFFF (255,255,255) -> #EF3D8B (239,61,139)
  const ratio = Math.max(0, Math.min(100, val)) / 100;
  const r = Math.round(255 + (239 - 255) * ratio);
  const g = Math.round(255 + (61 - 255) * ratio);
  const b = Math.round(255 + (139 - 255) * ratio);
  return `rgb(${r}, ${g}, ${b})`;
}

export const HeatmapSketch: React.FC<HeatmapSketchProps> = ({
  activeHours,
  onChangeGrid,
  readOnly = false,
}) => {
  const { isMobile } = useBreakpoint();
  const [selectedPlatform, setSelectedPlatform] =
    useState<Platform>('Instagram');
  const [selectedCell, setSelectedCell] = useState<{
    dayIdx: number;
    label: string;
    value: number;
    hour?: number;
  } | null>(null);

  const grid: ActiveHourGrid = useMemo(
    () =>
      activeHours[selectedPlatform] ??
      createDefaultActiveHourGrid(PLATFORMS.indexOf(selectedPlatform)),
    [activeHours, selectedPlatform]
  );

  const golden = useMemo(
    () => computeGoldenHours(selectedPlatform, grid),
    [selectedPlatform, grid]
  );

  const handleTapCell = (dayIdx: number, hour: number) => {
    const current = grid[dayIdx]?.[hour] ?? 20;
    setSelectedCell({
      dayIdx,
      hour,
      label: `${DAYS_OF_WEEK[dayIdx]}, pukul ${String(hour).padStart(2, '0')}:00`,
      value: current,
    });

    if (!readOnly) {
      // Cycle intensity by +25 (wrapping cleanly) so user can interactively adjust heatmap on click/tap
      const nextVal = current >= 90 ? 15 : Math.min(100, current + 25);
      const updated = grid.map((row, dIdx) =>
        dIdx === dayIdx
          ? row.map((v, hIdx) => (hIdx === hour ? nextVal : v))
          : row
      );
      onChangeGrid(selectedPlatform, updated);
      setSelectedCell({
        dayIdx,
        hour,
        label: `${DAYS_OF_WEEK[dayIdx]}, pukul ${String(hour).padStart(2, '0')}:00`,
        value: nextVal,
      });
    }
  };

  const handleTapBlock = (dayIdx: number, blockIdx: number) => {
    const block = TIME_BLOCKS[blockIdx];
    const avg = Math.round(
      block.hours.reduce((acc, h) => acc + (grid[dayIdx]?.[h] ?? 0), 0) /
        block.hours.length
    );
    if (readOnly) {
      setSelectedCell({
        dayIdx,
        label: `${DAYS_OF_WEEK[dayIdx]} (${block.label} ${block.sub})`,
        value: avg,
      });
      return;
    }

    const nextVal = avg >= 85 ? 20 : Math.min(100, avg + 25);
    const updated = grid.map((row, dIdx) =>
      dIdx === dayIdx
        ? row.map((v, hIdx) => (block.hours.includes(hIdx) ? nextVal : v))
        : row
    );
    onChangeGrid(selectedPlatform, updated);
    setSelectedCell({
      dayIdx,
      label: `${DAYS_OF_WEEK[dayIdx]} (${block.label} ${block.sub})`,
      value: nextVal,
    });
  };

  return (
    <div className="space-y-4">
      {/* Platform selector */}
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((p) => {
          const active = p === selectedPlatform;
          return (
            <button
              key={p}
              type="button"
              onClick={() => {
                setSelectedPlatform(p);
                setSelectedCell(null);
              }}
              className={`min-h-12 px-3.5 py-1.5 border-2 border-[#2d2d2d] text-sm md:text-base font-bold cursor-pointer whitespace-nowrap shrink-0 sketch-btn-press ${
                active ? '' : 'bg-white'
              }`}
              style={{
                borderRadius: WOBBLY_RADIUS.wobblySm,
                background: active ? GRADIENTS.pink : '#FFFFFF',
                boxShadow: active ? '3px 3px 0px #2d2d2d' : '2px 2px 0px rgba(45,45,45,0.12)',
              }}
            >
              {p}
            </button>
          );
        })}
      </div>

      {/* Golden hour recommendation banner */}
      <div
        className="border-2 border-[#2d2d2d] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          borderRadius: WOBBLY_RADIUS.wobblyMd,
          background: GRADIENTS.yellow,
          boxShadow: '3px 3px 0px #2d2d2d',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 border-2 border-[#2d2d2d] bg-white flex items-center justify-center shrink-0"
            style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
          >
            <Sparkles className="w-5 h-5 text-[#EF3D8B]" strokeWidth={2.5} />
          </div>
          <div>
            <p className="font-heading text-lg text-[#2d2d2d]">
              Rekomendasi Jam Emas ({selectedPlatform})
            </p>
            <p className="text-base text-[#2d2d2d]">
              Jam terbaik: <strong className="tabular-nums">{golden.peakLabel}</strong> · Hari teraktif:{' '}
              <strong>{golden.bestDays.join(', ')}</strong>
            </p>
          </div>
        </div>
        {!readOnly && (
          <SketchButton
            variant="blue"
            size="sm"
            onClick={() =>
              onChangeGrid(
                selectedPlatform,
                createDefaultActiveHourGrid(PLATFORMS.indexOf(selectedPlatform))
              )
            }
          >
            Reset Pola Default
          </SketchButton>
        )}
      </div>

      {/* Heatmap Matrix */}
      <div
        className="bg-white border-2 border-[#2d2d2d] p-3 md:p-4 space-y-3"
        style={{ borderRadius: WOBBLY_RADIUS.wobblyMd }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-bold text-[#2d2d2d]">
            {isMobile
              ? 'Ketuk blok waktu untuk melihat/mengubah skor aktivitas audiens:'
              : 'Klik kotak jam (00–23) untuk mengubah intensitas audiens (Putih = Sepi, Pink = Ramai):'}
          </span>
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <span>Sepi</span>
            {[10, 40, 70, 100].map((v) => (
              <span
                key={v}
                className="w-4 h-4 border border-[#2d2d2d] inline-block"
                style={{ background: intensityToPinkHex(v) }}
              />
            ))}
            <span>Ramai</span>
          </div>
        </div>

        {isMobile ? (
          /* Mobile: Fixed Day column + 4 Time Blocks (Pagi, Siang, Sore, Malam) */
          <div className="space-y-1.5">
            <div className="grid grid-cols-[76px_repeat(4,1fr)] gap-1.5 text-center text-xs font-bold">
              <div className="text-left pl-1">Hari</div>
              {TIME_BLOCKS.map((b) => (
                <div key={b.label}>
                  <div>{b.label}</div>
                  <div className="text-[11px] text-[#2d2d2d]/65">{b.sub}</div>
                </div>
              ))}
            </div>
            {DAYS_OF_WEEK.map((day, dayIdx) => (
              <div
                key={day}
                className="grid grid-cols-[76px_repeat(4,1fr)] gap-1.5 items-center"
              >
                <div className="text-sm font-bold text-[#2d2d2d] pl-1">
                  {day}
                </div>
                {TIME_BLOCKS.map((block, bIdx) => {
                  const avg = Math.round(
                    block.hours.reduce(
                      (acc, h) => acc + (grid[dayIdx]?.[h] ?? 0),
                      0
                    ) / block.hours.length
                  );
                  return (
                    <button
                      key={block.label}
                      type="button"
                      onClick={() => handleTapBlock(dayIdx, bIdx)}
                      className="min-h-12 border-2 border-[#2d2d2d] flex items-center justify-center text-sm font-bold text-[#2d2d2d] tabular-nums cursor-pointer active:scale-95"
                      style={{
                        background: intensityToPinkHex(avg),
                        borderRadius: '8px 14px 10px 12px',
                      }}
                    >
                      {avg}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          /* Tablet & Desktop: 7 days x 24 hours inside horizontal scroll wrapper */
          <div className="overflow-x-auto sketch-scroll pb-2">
            <div className="min-w-[680px] space-y-1">
              {/* Hour labels */}
              <div className="grid grid-cols-[84px_repeat(24,minmax(22px,1fr))] gap-1 text-[11px] font-bold text-center text-[#2d2d2d]/80">
                <div className="text-left pl-1">Hari / Jam</div>
                {Array.from({ length: 24 }, (_, h) => (
                  <div key={h} className="tabular-nums">
                    {String(h).padStart(2, '0')}
                  </div>
                ))}
              </div>

              {DAYS_OF_WEEK.map((day, dayIdx) => (
                <div
                  key={day}
                  className="grid grid-cols-[84px_repeat(24,minmax(22px,1fr))] gap-1 items-center"
                >
                  <div className="text-sm font-bold text-[#2d2d2d] pl-1">
                    {day}
                  </div>
                  {Array.from({ length: 24 }, (_, h) => {
                    const val = grid[dayIdx]?.[h] ?? 10;
                    const isGolden = golden.bestHours.includes(h);
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => handleTapCell(dayIdx, h)}
                        title={`${day} ${String(h).padStart(2, '0')}:00 — Skor ${val}/100`}
                        className={`h-8 border border-[#2d2d2d] text-[10px] font-bold text-[#2d2d2d] tabular-nums cursor-pointer transition-transform hover:scale-110 ${
                          isGolden ? 'ring-2 ring-[#FFE26F]' : ''
                        }`}
                        style={{
                          background: intensityToPinkHex(val),
                          borderRadius: '5px 8px 6px 7px',
                        }}
                      >
                        {val >= 75 ? '★' : ''}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tap / Selection Readout (great for touch & desktop clarity) */}
        {selectedCell && (
          <div
            className="px-3 py-2 border-2 border-dashed border-[#2d2d2d] bg-[#FFFEF3] text-sm font-bold text-[#2d2d2d] flex items-center justify-between"
            style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
          >
            <span>Terpilih: {selectedCell.label}</span>
            <span className="tabular-nums text-[#EF3D8B]">
              Skor Aktivitas: {selectedCell.value}/100
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
