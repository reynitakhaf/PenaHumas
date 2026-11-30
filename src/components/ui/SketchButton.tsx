import React from 'react';
import { GRADIENTS, HARD_SHADOWS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

export type SketchButtonVariant =
  | 'pink'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'white';

interface SketchButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SketchButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const SketchButton: React.FC<SketchButtonProps> = ({
  variant = 'pink',
  size = 'md',
  fullWidth = false,
  icon,
  children,
  className = '',
  disabled,
  style,
  ...rest
}) => {
  const { isMobile } = useBreakpoint();

  const bgMap: Record<SketchButtonVariant, string> = {
    pink: GRADIENTS.pink,
    blue: GRADIENTS.blue,
    green: GRADIENTS.green,
    yellow: GRADIENTS.yellow,
    white: '#FFFFFF',
  };

  const hoverClassMap: Record<SketchButtonVariant, string> = {
    pink: 'sketch-btn-pink',
    blue: 'sketch-btn-blue',
    green: 'sketch-btn-green',
    yellow: 'sketch-btn-yellow',
    white: '',
  };

  const sizeClass =
    size === 'sm'
      ? 'min-h-12 px-4 py-2 text-base md:text-lg'
      : size === 'lg'
        ? 'min-h-12 px-6 py-3 text-lg md:text-xl lg:text-2xl'
        : 'min-h-12 px-5 py-2.5 text-lg md:text-xl';

  return (
    <button
      type="button"
      disabled={disabled}
      className={`
        font-body inline-flex items-center justify-center gap-2 font-bold text-[#2d2d2d]
        border-[3px] border-[#2d2d2d] transition-transform duration-100
        focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#61D0F0]/50
        whitespace-nowrap shrink-0 select-none
        ${sizeClass}
        ${fullWidth ? 'w-full' : ''}
        ${
          disabled
            ? 'opacity-55 cursor-not-allowed'
            : `cursor-pointer sketch-btn-hover sketch-btn-press ${hoverClassMap[variant]}`
        }
        ${className}
      `}
      style={{
        borderRadius: WOBBLY_RADIUS.wobbly,
        background: disabled ? '#E0E8FA' : bgMap[variant],
        boxShadow: disabled
          ? 'none'
          : isMobile
            ? HARD_SHADOWS.mobile
            : HARD_SHADOWS.standard,
        ...style,
      }}
      {...rest}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span className="truncate">{children}</span>
    </button>
  );
};
