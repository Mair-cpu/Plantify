import { useId, type InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

/**
 * Accessible form input with explicit label association, hint, and error state.
 */
export function Input({
  label,
  hint,
  error,
  id,
  className = '',
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label
        htmlFor={inputId}
        className="text-sm font-semibold text-text-primary"
      >
        {label}
        {required ? (
          <span className="ml-1 text-state-error" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <p id={hintId} className="text-sm text-text-muted">
          {hint}
        </p>
      ) : null}

      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          'min-h-[44px] w-full rounded-xl bg-bg-surface px-3.5 py-2.5 text-base text-text-primary',
          'placeholder:text-text-muted/70 transition-colors duration-200',
          'border',
          error
            ? 'border-state-error bg-state-error-bg/25'
            : 'border-border-default hover:border-accent-hover focus:border-accent-primary',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-state-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
