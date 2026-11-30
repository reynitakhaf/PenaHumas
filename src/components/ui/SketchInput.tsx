import React from 'react';
import { WOBBLY_RADIUS } from '../../config/tokens';

interface BaseFieldProps {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

type InputProps = BaseFieldProps & React.InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = BaseFieldProps &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>;
type SelectProps = BaseFieldProps &
  React.SelectHTMLAttributes<HTMLSelectElement>;

const baseFieldStyle: React.CSSProperties = {
  borderRadius: WOBBLY_RADIUS.wobblySm,
};

const baseFieldClass =
  'w-full min-h-12 bg-white border-2 border-[#2d2d2d] px-4 py-2.5 text-base font-body text-[#2d2d2d] placeholder:text-[#2d2d2d]/40 focus:outline-none focus:border-[#61D0F0] focus:ring-4 focus:ring-[#61D0F0]/30 transition-colors';

export const SketchInput: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  required,
  id,
  className = '',
  ...rest
}) => {
  const inputId = id ?? `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className="font-heading text-base md:text-lg text-[#2d2d2d]"
      >
        {label} {required && <span className="text-[#EF3D8B]">*</span>}
      </label>
      <input
        id={inputId}
        className={`${baseFieldClass} ${
          error ? 'border-[#EF3D8B]' : ''
        } ${className}`}
        style={baseFieldStyle}
        {...rest}
      />
      {error && (
        <p className="text-sm text-[#EF3D8B] font-bold" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-sm text-[#2d2d2d]/70">{helperText}</p>
      )}
    </div>
  );
};

export const SketchTextarea: React.FC<TextareaProps> = ({
  label,
  error,
  helperText,
  required,
  id,
  className = '',
  rows = 3,
  ...rest
}) => {
  const inputId = id ?? `textarea-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className="font-heading text-base md:text-lg text-[#2d2d2d]"
      >
        {label} {required && <span className="text-[#EF3D8B]">*</span>}
      </label>
      <textarea
        id={inputId}
        rows={rows}
        className={`${baseFieldClass} min-h-24 resize-y ${
          error ? 'border-[#EF3D8B]' : ''
        } ${className}`}
        style={baseFieldStyle}
        {...rest}
      />
      {error && (
        <p className="text-sm text-[#EF3D8B] font-bold" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-sm text-[#2d2d2d]/70">{helperText}</p>
      )}
    </div>
  );
};

export const SketchSelect: React.FC<SelectProps> = ({
  label,
  error,
  helperText,
  required,
  id,
  className = '',
  children,
  ...rest
}) => {
  const inputId = id ?? `select-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className="font-heading text-base md:text-lg text-[#2d2d2d]"
      >
        {label} {required && <span className="text-[#EF3D8B]">*</span>}
      </label>
      <select
        id={inputId}
        className={`${baseFieldClass} cursor-pointer ${
          error ? 'border-[#EF3D8B]' : ''
        } ${className}`}
        style={baseFieldStyle}
        {...rest}
      >
        {children}
      </select>
      {error && (
        <p className="text-sm text-[#EF3D8B] font-bold" role="alert">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-sm text-[#2d2d2d]/70">{helperText}</p>
      )}
    </div>
  );
};
