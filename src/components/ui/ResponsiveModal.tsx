import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { GRADIENTS, HARD_SHADOWS, WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

interface ResponsiveModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export const ResponsiveModal: React.FC<ResponsiveModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = 'max-w-xl',
}) => {
  const { isMobile } = useBreakpoint();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#2d2d2d]/45 p-0 md:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${
          isMobile ? 'max-h-[90dvh]' : `${maxWidthClass} max-h-[88dvh]`
        } bg-[#FFFEF3] border-[3px] border-[#2d2d2d] flex flex-col overflow-hidden animate-sheet-up`}
        style={{
          borderRadius: isMobile
            ? WOBBLY_RADIUS.wobblySheetTop
            : WOBBLY_RADIUS.wobblyMd,
          boxShadow: isMobile ? '0px -4px 0px #2d2d2d' : HARD_SHADOWS.strong,
        }}
      >
        {/* Mobile grab handle */}
        {isMobile && (
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <div className="w-12 h-1.5 bg-[#2d2d2d]/30 rounded-full" />
          </div>
        )}

        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-4 md:px-6 py-3 md:py-4 border-b-2 border-dashed border-[#2d2d2d]/40 shrink-0"
          style={{ background: GRADIENTS.yellow }}
        >
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="font-heading text-xl md:text-2xl text-[#2d2d2d] leading-snug"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm md:text-base text-[#2d2d2d]/80 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="min-h-12 min-w-12 flex items-center justify-center border-2 border-[#2d2d2d] bg-white text-[#2d2d2d] cursor-pointer shrink-0 sketch-btn-press"
            style={{
              borderRadius: WOBBLY_RADIUS.wobblyCircle,
              boxShadow: '2px 2px 0px #2d2d2d',
            }}
          >
            <X className="w-5 h-5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 md:p-6 overflow-y-auto sketch-scroll flex-1 space-y-4">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-4 md:px-6 py-3 md:py-4 border-t-2 border-dashed border-[#2d2d2d]/30 bg-white shrink-0 pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
