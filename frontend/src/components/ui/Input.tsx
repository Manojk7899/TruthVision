import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  leftIcon?: ReactNode;
  containerClassName?: string;
}

export function Input({
  id,
  label,
  helperText,
  errorText,
  successText,
  leftIcon,
  containerClassName = '',
  className = '',
  style,
  ...rest
}: InputProps) {
  const borderColor = errorText
    ? 'var(--status-error)'
    : successText
      ? 'var(--status-success)'
      : 'var(--md-outline-variant)';

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-wide"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-4 flex items-center"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          className={`h-12 w-full rounded-[16px] text-sm transition-all outline-none focus:ring-2 focus:ring-[var(--md-primary)]/30 ${
            leftIcon ? 'pl-11 pr-4' : 'px-4'
          } ${className}`}
          style={{
            backgroundColor: 'var(--md-surface-container-lowest)',
            border: `1.5px solid ${borderColor}`,
            color: 'var(--md-on-surface)',
            ...style,
          }}
          {...rest}
        />
      </div>

      {errorText ? (
        <p className="text-xs font-medium" style={{ color: 'var(--status-error)' }}>
          {errorText}
        </p>
      ) : successText ? (
        <p className="text-xs font-medium" style={{ color: 'var(--status-success)' }}>
          {successText}
        </p>
      ) : helperText ? (
        <p className="text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  containerClassName?: string;
}

export function Select({
  id,
  label,
  options,
  containerClassName = '',
  className = '',
  style,
  ...rest
}: SelectProps) {
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-wide"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={`h-12 w-full rounded-[16px] px-4 text-sm font-medium outline-none cursor-pointer transition-all focus:ring-2 focus:ring-[var(--md-primary)]/30 ${className}`}
        style={{
          backgroundColor: 'var(--md-surface-container-lowest)',
          border: '1.5px solid var(--md-outline-variant)',
          color: 'var(--md-on-surface)',
          ...style,
        }}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
