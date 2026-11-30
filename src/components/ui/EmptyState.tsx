import React from 'react';
import { GRADIENTS, WOBBLY_RADIUS } from '../../config/tokens';
import { SketchButton } from './SketchButton';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'notebook' | 'calendar' | 'chart' | 'archive';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  variant = 'notebook',
}) => {
  return (
    <div
      className="bg-white border-2 border-dashed border-[#2d2d2d] p-6 md:p-10 flex flex-col items-center text-center gap-4"
      style={{ borderRadius: WOBBLY_RADIUS.wobblyMd }}
    >
      {/* Cute hand-drawn sketch SVG illustration */}
      <div
        className="w-24 h-24 border-2 border-[#2d2d2d] flex items-center justify-center"
        style={{
          borderRadius: WOBBLY_RADIUS.wobblyCircle,
          background:
            variant === 'archive'
              ? GRADIENTS.green
              : variant === 'chart'
                ? GRADIENTS.blue
                : GRADIENTS.yellow,
          boxShadow: '3px 3px 0px #2d2d2d',
        }}
      >
        <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none">
          {/* Smiling sketch sticky note */}
          <path
            d="M14 14 C25 12, 42 13, 50 15 C51 28, 50 42, 49 50 C36 51, 22 50, 14 49 C13 37, 14 23, 14 14 Z"
            fill="#FFFFFF"
            stroke="#2d2d2d"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="29" r="2.3" fill="#2d2d2d" />
          <circle cx="38" cy="29" r="2.3" fill="#2d2d2d" />
          <path
            d="M26 37 C29 41, 35 41, 38 37"
            stroke="#EF3D8B"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M24 10 L39 10"
            stroke="#2d2d2d"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="max-w-md space-y-1.5">
        <h3 className="font-heading text-xl md:text-2xl text-[#2d2d2d]">
          {title}
        </h3>
        <p className="text-base text-[#2d2d2d]/80">{description}</p>
      </div>

      {actionLabel && onAction && (
        <SketchButton variant="pink" onClick={onAction}>
          {actionLabel}
        </SketchButton>
      )}
    </div>
  );
};
