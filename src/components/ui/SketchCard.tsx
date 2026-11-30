import React from 'react';
import { GRADIENTS, HARD_SHADOWS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';
import { TapeStrip, Thumbtack } from './Doodles';

export type CardTone = 'white' | 'pink' | 'yellow' | 'green' | 'blue';
export type CardDecoration = 'none' | 'tape' | 'tack-pink' | 'tack-blue';

interface SketchCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  decoration?: CardDecoration;
  shadow?: 'soft' | 'hard' | 'strong';
  dashed?: boolean;
  tiltDeg?: number;
  tagLabel?: string;
}

export const SketchCard: React.FC<SketchCardProps> = ({
  tone = 'white',
  decoration = 'none',
  shadow = 'soft',
  dashed = false,
  tiltDeg = 0,
  tagLabel,
  children,
  className = '',
  style,
  ...rest
}) => {
  const { isMobile, isTablet } = useBreakpoint();

  const maxTilt = isMobile ? 1 : isTablet ? 1.5 : 2;
  const clampedTilt = Math.max(-maxTilt, Math.min(maxTilt, tiltDeg));

  const bgMap: Record<CardTone, string> = {
    white: '#FFFFFF',
    pink: GRADIENTS.pink,
    yellow: GRADIENTS.yellow,
    green: GRADIENTS.green,
    blue: GRADIENTS.blue,
  };

  const shadowValue =
    shadow === 'strong'
      ? isMobile
        ? HARD_SHADOWS.mobile
        : HARD_SHADOWS.strong
      : shadow === 'hard'
        ? isMobile
          ? HARD_SHADOWS.mobile
          : HARD_SHADOWS.standard
        : HARD_SHADOWS.cardSoft;

  return (
    <div
      className={`relative border-2 border-[#2d2d2d] p-4 md:p-5 ${
        dashed ? 'border-dashed' : 'border-solid'
      } ${className}`}
      style={{
        borderRadius: WOBBLY_RADIUS.wobblyMd,
        background: bgMap[tone],
        boxShadow: shadowValue,
        transform: clampedTilt !== 0 ? `rotate(${clampedTilt}deg)` : undefined,
        ...style,
      }}
      {...rest}
    >
      {/* Decorations: hidden on mobile to keep small viewports clean */}
      {!isMobile && decoration === 'tape' && <TapeStrip />}
      {!isMobile && decoration === 'tack-pink' && <Thumbtack color="pink" />}
      {!isMobile && decoration === 'tack-blue' && <Thumbtack color="blue" />}

      {tagLabel && (
        <div
          className="inline-block border-2 border-[#2d2d2d] px-3 py-0.5 text-sm font-bold text-[#2d2d2d] mb-2"
          style={{
            borderRadius: WOBBLY_RADIUS.wobblyTag,
            background: GRADIENTS.yellow,
            boxShadow: '2px 2px 0px #2d2d2d',
          }}
        >
          {tagLabel}
        </div>
      )}

      {children}
    </div>
  );
};
