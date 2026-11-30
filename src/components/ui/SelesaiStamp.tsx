import React from 'react';
import { WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface SelesaiStampProps {
  animate?: boolean;
  dateLabel?: string;
  size?: 'sm' | 'lg';
}

export const SelesaiStamp: React.FC<SelesaiStampProps> = ({
  animate = true,
  dateLabel,
  size = 'lg',
}) => {
  const { prefersReducedMotion } = useBreakpoint();
  const shouldAnimate = animate && !prefersReducedMotion;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center border-4 border-[#EF3D8B] text-[#EF3D8B] px-4 py-1.5 select-none bg-[#FFFFFF]/90 ${
        shouldAnimate ? 'animate-stamp-slam' : ''
      }`}
      style={{
        borderRadius: WOBBLY_RADIUS.wobblySm,
        transform: shouldAnimate ? undefined : 'rotate(-8deg)',
        boxShadow: '2px 2px 0px #EF3D8B',
      }}
    >
      <span
        className={`font-heading tracking-wider leading-none ${
          size === 'sm' ? 'text-lg' : 'text-2xl md:text-3xl'
        }`}
      >
        SELESAI
      </span>
      {dateLabel && (
        <span className="text-xs font-bold text-[#2d2d2d] mt-0.5">
          {dateLabel}
        </span>
      )}
    </div>
  );
};
