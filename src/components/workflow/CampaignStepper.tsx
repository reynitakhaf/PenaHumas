import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { GRADIENTS, WORKFLOW_STEPS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface CampaignStepperProps {
  currentStep: number;
  viewedStep: number;
  onSelectStep: (step: number) => void;
}

export const CampaignStepper: React.FC<CampaignStepperProps> = ({
  currentStep,
  viewedStep,
  onSelectStep,
}) => {
  const { isMobile, isTablet } = useBreakpoint();
  const [expanded, setExpanded] = useState(false);

  const currentMeta =
    WORKFLOW_STEPS.find((s) => s.step === viewedStep) ?? WORKFLOW_STEPS[0];
  const progressPct = Math.round((currentStep / WORKFLOW_STEPS.length) * 100);

  if (isMobile) {
    return (
      <div
        className="bg-white border-2 border-[#2d2d2d] p-4 space-y-3"
        style={{
          borderRadius: WOBBLY_RADIUS.wobblyMd,
          boxShadow: '3px 3px 0px #2d2d2d',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-[#EF3D8B]">
              Langkah {viewedStep} dari {WORKFLOW_STEPS.length}
            </p>
            <h3 className="font-heading text-xl text-[#2d2d2d]">
              {currentMeta.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="min-h-12 min-w-12 px-3 border-2 border-[#2d2d2d] bg-[#FFFEF3] flex items-center gap-1 text-sm font-bold text-[#2d2d2d] cursor-pointer sketch-btn-press"
            style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
            aria-expanded={expanded}
          >
            <span>Daftar</span>
            {expanded ? (
              <ChevronUp className="w-4 h-4" strokeWidth={2.5} />
            ) : (
              <ChevronDown className="w-4 h-4" strokeWidth={2.5} />
            )}
          </button>
        </div>

        {/* Sketch progress bar */}
        <div
          className="w-full h-4 bg-[#E0E8FA] border-2 border-[#2d2d2d] overflow-hidden"
          style={{ borderRadius: WOBBLY_RADIUS.wobblySm }}
        >
          <div
            className="h-full border-r-2 border-[#2d2d2d] transition-all duration-200"
            style={{
              width: `${progressPct}%`,
              background: GRADIENTS.pink,
            }}
          />
        </div>

        {expanded && (
          <div className="pt-2 space-y-2 border-t-2 border-dashed border-[#2d2d2d]/30">
            {WORKFLOW_STEPS.map((item) => {
              const isDone = item.step < currentStep;
              const isViewed = item.step === viewedStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => {
                    onSelectStep(item.step);
                    setExpanded(false);
                  }}
                  className="w-full min-h-12 px-3 py-2 border-2 border-[#2d2d2d] flex items-center justify-between gap-2 text-left cursor-pointer"
                  style={{
                    borderRadius: WOBBLY_RADIUS.wobblySm,
                    background: isViewed
                      ? GRADIENTS.pink
                      : isDone
                        ? GRADIENTS.green
                        : '#FFFFFF',
                  }}
                >
                  <span className="font-bold text-base text-[#2d2d2d]">
                    {item.step}. {item.title}
                  </span>
                  {isDone && <Check className="w-5 h-5 shrink-0" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="bg-white border-2 border-[#2d2d2d] p-4"
      style={{
        borderRadius: WOBBLY_RADIUS.wobblyMd,
        boxShadow: '4px 4px 0px rgba(45,45,45,0.12)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-heading text-lg text-[#2d2d2d]">
          Alur Kerja Kampanye (11 Langkah)
        </span>
        <span className="text-sm font-bold text-[#2d2d2d]/75 tabular-nums">
          Tahap aktif: {currentStep}/11 ({progressPct}%)
        </span>
      </div>

      <div
        className={`flex items-center gap-2 ${
          isTablet
            ? 'overflow-x-auto pb-2 sketch-scroll'
            : 'flex-wrap lg:flex-nowrap lg:overflow-x-auto pb-1 sketch-scroll'
        }`}
      >
        {WORKFLOW_STEPS.map((item, idx) => {
          const isDone = item.step < currentStep;
          const isActive = item.step === currentStep;
          const isViewed = item.step === viewedStep;

          let bg = '#FFFFFF';
          if (isViewed) bg = GRADIENTS.pink;
          else if (isDone) bg = GRADIENTS.green;
          else if (isActive) bg = GRADIENTS.yellow;

          return (
            <React.Fragment key={item.step}>
              <button
                type="button"
                onClick={() => onSelectStep(item.step)}
                className={`min-h-12 px-3 py-1.5 border-2 border-[#2d2d2d] flex items-center gap-1.5 shrink-0 cursor-pointer transition-transform duration-100 sketch-btn-press ${
                  isViewed ? 'font-bold' : ''
                }`}
                style={{
                  borderRadius: WOBBLY_RADIUS.wobblySm,
                  background: bg,
                  boxShadow: isViewed ? '3px 3px 0px #2d2d2d' : '2px 2px 0px rgba(45,45,45,0.18)',
                }}
              >
                <span
                  className="w-6 h-6 border-2 border-[#2d2d2d] bg-white flex items-center justify-center text-xs font-bold tabular-nums shrink-0"
                  style={{ borderRadius: WOBBLY_RADIUS.wobblyCircle }}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : item.step}
                </span>
                <span className="text-sm whitespace-nowrap text-[#2d2d2d]">
                  {item.shortTitle}
                </span>
              </button>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 12"
                  className="w-5 h-3 shrink-0 text-[#2d2d2d]/60"
                  fill="none"
                >
                  <path
                    d="M2 6 Q 8 2, 12 6 T 22 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray="3 2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
