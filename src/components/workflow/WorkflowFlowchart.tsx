import React from 'react';
import { RotateCcw } from 'lucide-react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface WorkflowFlowchartProps {
  activeStep: number;
  campaignName?: string;
  onSelectStep?: (step: number) => void;
}

interface FlowNode {
  step: number;
  label: string;
  kind: 'start_end' | 'io' | 'process' | 'decision';
}

const FLOW_NODES: FlowNode[] = [
  { step: 1, label: '1. Mulai', kind: 'start_end' },
  { step: 2, label: '2. Tujuan & KPI', kind: 'io' },
  { step: 3, label: '3. Analisis Jam Aktif', kind: 'process' },
  { step: 4, label: '4. Susun Kalender', kind: 'process' },
  { step: 5, label: '5. Disetujui Atasan?', kind: 'decision' },
  { step: 6, label: '6. Terbitkan Konten', kind: 'process' },
  { step: 7, label: '7. Pantau Performa', kind: 'io' },
  { step: 8, label: '8. Target Tercapai?', kind: 'decision' },
  { step: 9, label: '9. Evaluasi', kind: 'process' },
  { step: 10, label: '10. Buat Laporan', kind: 'io' },
  { step: 11, label: '11. Selesai (Arsip)', kind: 'start_end' },
];

function getNodeBackground(kind: FlowNode['kind']): string {
  switch (kind) {
    case 'start_end':
      return GRADIENTS.green;
    case 'io':
      return GRADIENTS.blue;
    case 'decision':
      return GRADIENTS.yellow;
    case 'process':
    default:
      return GRADIENTS.pink;
  }
}

export const WorkflowFlowchart: React.FC<WorkflowFlowchartProps> = ({
  activeStep,
  campaignName,
  onSelectStep,
}) => {
  const { isMobile } = useBreakpoint();

  return (
    <div
      className="bg-white border-2 border-[#2d2d2d] p-4 md:p-5 space-y-4"
      style={{
        borderRadius: WOBBLY_RADIUS.wobblyMd,
        boxShadow: '4px 4px 0px rgba(45,45,45,0.12)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-xl md:text-2xl text-[#2d2d2d]">
            Peta Alur Kerja Kehumasan
          </h3>
          {campaignName && (
            <p className="text-sm text-[#2d2d2d]/75">
              Kampanye disorot: <strong>{campaignName}</strong> (Tahap {activeStep}/11)
            </p>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#2d2d2d]">
          <span
            className="px-2 py-0.5 border border-[#2d2d2d]"
            style={{ background: GRADIENTS.green, borderRadius: WOBBLY_RADIUS.wobblyTag }}
          >
            Mulai/Selesai
          </span>
          <span
            className="px-2 py-0.5 border border-[#2d2d2d]"
            style={{ background: GRADIENTS.pink, borderRadius: WOBBLY_RADIUS.wobblyTag }}
          >
            Proses
          </span>
          <span
            className="px-2 py-0.5 border border-[#2d2d2d]"
            style={{ background: GRADIENTS.yellow, borderRadius: WOBBLY_RADIUS.wobblyTag }}
          >
            Keputusan
          </span>
          <span
            className="px-2 py-0.5 border border-[#2d2d2d]"
            style={{ background: GRADIENTS.blue, borderRadius: WOBBLY_RADIUS.wobblyTag }}
          >
            Input/Output
          </span>
        </div>
      </div>

      {/* Flowchart diagram */}
      {isMobile ? (
        /* Mobile: vertical scrollable strip */
        <div className="max-h-96 overflow-y-auto pr-1 space-y-2 sketch-scroll">
          {FLOW_NODES.map((node, idx) => {
            const isActive = node.step === activeStep;
            return (
              <div key={node.step} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => onSelectStep?.(node.step)}
                  className={`w-full min-h-12 px-4 py-2 border-2 border-[#2d2d2d] text-left flex items-center justify-between cursor-pointer ${
                    isActive ? 'ring-4 ring-[#EF3D8B]/40 font-bold' : ''
                  }`}
                  style={{
                    background: getNodeBackground(node.kind),
                    borderRadius:
                      node.kind === 'decision'
                        ? '18px 80px 18px 80px'
                        : WOBBLY_RADIUS.wobblySm,
                    boxShadow: isActive ? '3px 3px 0px #2d2d2d' : '2px 2px 0px rgba(45,45,45,0.2)',
                  }}
                >
                  <span className="text-base text-[#2d2d2d]">{node.label}</span>
                  {isActive && (
                    <span className="text-xs font-bold bg-white border border-[#2d2d2d] px-2 py-0.5 rounded-full">
                      Aktif
                    </span>
                  )}
                </button>

                {node.step === 5 && (
                  <div className="w-full my-1 px-3 py-1.5 border-2 border-dashed border-[#EF3D8B] bg-[#FFFEF3] text-xs font-bold flex items-center gap-1.5 rounded-lg">
                    <RotateCcw className="w-3.5 h-3.5 text-[#EF3D8B] shrink-0" strokeWidth={2.5} />
                    <span>Loop Revisi 1: Jika TIDAK → Revisi Jadwal → kembali ke langkah 4</span>
                  </div>
                )}
                {node.step === 8 && (
                  <div className="w-full my-1 px-3 py-1.5 border-2 border-dashed border-[#EF3D8B] bg-[#FFFEF3] text-xs font-bold flex items-center gap-1.5 rounded-lg">
                    <RotateCcw className="w-3.5 h-3.5 text-[#EF3D8B] shrink-0" strokeWidth={2.5} />
                    <span>Loop Revisi 2: Jika TIDAK → Revisi & Unggah Ulang → kembali ke langkah 7</span>
                  </div>
                )}

                {idx < FLOW_NODES.length - 1 && (
                  <div className="h-4 border-l-2 border-dashed border-[#2d2d2d]/60" />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Tablet & Desktop: structured 2-row hand-drawn flowchart with explicit 2 revision loops */
        <div className="overflow-x-auto sketch-scroll pb-2">
          <div className="min-w-[680px] space-y-5">
            {/* Row 1: Langkah 1 -> 5 + Loop Revisi 1 */}
            <div className="space-y-2">
              <div className="grid grid-cols-5 gap-3 items-center">
                {FLOW_NODES.slice(0, 5).map((node, idx) => {
                  const isActive = node.step === activeStep;
                  return (
                    <div key={node.step} className="relative flex items-center">
                      <button
                        type="button"
                        onClick={() => onSelectStep?.(node.step)}
                        className={`w-full min-h-14 px-2.5 py-2 border-2 border-[#2d2d2d] text-center cursor-pointer transition-transform duration-100 sketch-btn-press ${
                          isActive ? 'ring-4 ring-[#EF3D8B]/45 font-bold scale-[1.03]' : ''
                        }`}
                        style={{
                          background: getNodeBackground(node.kind),
                          borderRadius:
                            node.kind === 'decision'
                              ? '20px 60px 20px 60px'
                              : WOBBLY_RADIUS.wobblySm,
                          boxShadow: isActive
                            ? '4px 4px 0px #2d2d2d'
                            : '2px 2px 0px rgba(45,45,45,0.2)',
                        }}
                      >
                        <div className="text-sm leading-tight text-[#2d2d2d]">
                          {node.label}
                        </div>
                        {isActive && (
                          <div className="text-[11px] font-bold text-[#EF3D8B] mt-0.5">
                            ● Tahap Ini
                          </div>
                        )}
                      </button>
                      {idx < 4 && (
                        <span
                          aria-hidden="true"
                          className="ml-1 text-base font-bold text-[#2d2d2d]/60 shrink-0"
                        >
                          ⇢
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Loop Revisi 1 banner */}
              <div className="grid grid-cols-5 gap-3">
                <div className="col-start-4 col-span-2 flex items-center gap-2 px-3 py-1.5 border-2 border-dashed border-[#EF3D8B] bg-[#FFFEF3]" style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}>
                  <RotateCcw className="w-4 h-4 text-[#EF3D8B] shrink-0" strokeWidth={2.5} />
                  <span className="text-xs font-bold text-[#2d2d2d]">
                    TIDAK Disetujui → Revisi Jadwal → kembali ke Langkah 4
                  </span>
                </div>
              </div>
            </div>

            {/* Connector from Step 5 (YA) down to Step 6 */}
            <div className="flex items-center justify-between px-4 text-xs font-bold text-[#2d2d2d]/80">
              <span>↳ Lanjut setelah YA Disetujui Atasan</span>
              <span className="border-b-2 border-dashed border-[#2d2d2d]/40 flex-1 mx-3" />
              <span>Tahap Publikasi & Evaluasi</span>
            </div>

            {/* Row 2: Langkah 6 -> 11 + Loop Revisi 2 */}
            <div className="space-y-2">
              <div className="grid grid-cols-6 gap-2.5 items-center">
                {FLOW_NODES.slice(5, 11).map((node, idx) => {
                  const isActive = node.step === activeStep;
                  return (
                    <div key={node.step} className="relative flex items-center">
                      <button
                        type="button"
                        onClick={() => onSelectStep?.(node.step)}
                        className={`w-full min-h-14 px-2 py-2 border-2 border-[#2d2d2d] text-center cursor-pointer transition-transform duration-100 sketch-btn-press ${
                          isActive ? 'ring-4 ring-[#EF3D8B]/45 font-bold scale-[1.03]' : ''
                        }`}
                        style={{
                          background: getNodeBackground(node.kind),
                          borderRadius:
                            node.kind === 'decision'
                              ? '20px 60px 20px 60px'
                              : WOBBLY_RADIUS.wobblySm,
                          boxShadow: isActive
                            ? '4px 4px 0px #2d2d2d'
                            : '2px 2px 0px rgba(45,45,45,0.2)',
                        }}
                      >
                        <div className="text-xs md:text-sm leading-tight text-[#2d2d2d]">
                          {node.label}
                        </div>
                        {isActive && (
                          <div className="text-[11px] font-bold text-[#EF3D8B] mt-0.5">
                            ● Tahap Ini
                          </div>
                        )}
                      </button>
                      {idx < 5 && (
                        <span
                          aria-hidden="true"
                          className="ml-1 text-base font-bold text-[#2d2d2d]/60 shrink-0"
                        >
                          ⇢
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Loop Revisi 2 banner */}
              <div className="grid grid-cols-6 gap-2.5">
                <div className="col-start-2 col-span-2 flex items-center gap-2 px-3 py-1.5 border-2 border-dashed border-[#EF3D8B] bg-[#FFFEF3]" style={{ borderRadius: WOBBLY_RADIUS.wobblyTag }}>
                  <RotateCcw className="w-4 h-4 text-[#EF3D8B] shrink-0" strokeWidth={2.5} />
                  <span className="text-xs font-bold text-[#2d2d2d]">
                    TIDAK Tercapai → Revisi Konten & Unggah Ulang → kembali ke Langkah 7
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
