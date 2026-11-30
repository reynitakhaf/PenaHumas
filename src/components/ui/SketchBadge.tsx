import React from 'react';
import { STATUS_META, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { ContentStatus } from '../../types/penahumas';

interface SketchBadgeProps {
  status: ContentStatus;
  className?: string;
}

export const SketchBadge: React.FC<SketchBadgeProps> = ({
  status,
  className = '',
}) => {
  const { isMobile } = useBreakpoint();
  const meta = STATUS_META[status];
  const rawDeg = parseFloat(meta.rotation);
  const clampedDeg = isMobile
    ? Math.max(-1, Math.min(1, rawDeg))
    : rawDeg;

  return (
    <span
      className={`inline-flex items-center gap-1.5 border-2 border-[#2d2d2d] px-2.5 py-0.5 text-sm font-bold text-[#2d2d2d] whitespace-nowrap shrink-0 ${
        meta.borderStyle === 'dashed' ? 'border-dashed' : 'border-solid'
      } ${className}`}
      style={{
        borderRadius: WOBBLY_RADIUS.wobblyTag,
        background: meta.background,
        transform: `rotate(${clampedDeg}deg)`,
        boxShadow: '2px 2px 0px rgba(45,45,45,0.2)',
      }}
      title={meta.description}
    >
      {meta.label}
    </span>
  );
};
