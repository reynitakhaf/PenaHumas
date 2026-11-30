import React from 'react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

export const TapeStrip: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 border-2 border-[#2d2d2d] opacity-85 ${className}`}
    style={{
      background: GRADIENTS.yellow,
      transform: 'rotate(-2deg)',
      borderRadius: '4px 12px 3px 10px',
    }}
  />
);

export const Thumbtack: React.FC<{ color?: 'pink' | 'blue' }> = ({
  color = 'pink',
}) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute -top-2.5 right-5 w-5 h-5 border-2 border-[#2d2d2d] shadow-[2px_2px_0_#2d2d2d]"
    style={{
      borderRadius: WOBBLY_RADIUS.wobblyCircle,
      background: color === 'pink' ? '#EF3D8B' : '#61D0F0',
    }}
  />
);

export const BouncingCircleDoodle: React.FC<{
  color?: string;
  className?: string;
}> = ({ color = '#FFE26F', className = '' }) => {
  const { isMobile, prefersReducedMotion } = useBreakpoint();
  if (isMobile) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-9 h-9 border-2 border-[#2d2d2d] ${
        prefersReducedMotion ? '' : 'animate-sketch-bounce'
      } ${className}`}
      style={{
        borderRadius: WOBBLY_RADIUS.wobblyCircle,
        background: color,
        boxShadow: '2px 2px 0px #2d2d2d',
      }}
    />
  );
};

export const DashedArrowDoodle: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const { isDesktop } = useBreakpoint();
  if (!isDesktop) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 36"
      className={`pointer-events-none w-24 h-8 text-[#2d2d2d] ${className}`}
      fill="none"
    >
      <path
        d="M4 22 C 35 6, 70 30, 108 14"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
      <path
        d="M99 8 L 111 13 L 103 24"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
