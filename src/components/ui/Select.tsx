import { useId, type SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  hint?: string;
  error?: string;
}

/**
 * Accessible labeled select dropdown matching Input tokens and 44px tap targets.
 */
export function Select({
  label,
  options,
  hint,
  error,
  id,
  className = '',
  required,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label htmlFor={selectId} className="text-sm font-semibold text-text-primary">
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

      <select
        id={selectId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          'min-h-[44px] w-full rounded-xl bg-bg-surface px-3.5 py-2.5 text-base text-text-primary',
          'border transition-colors duration-200',
          error
            ? 'border-state-error bg-state-error-bg/25'
            : 'border-border-default hover:border-accent-hover focus:border-accent-primary',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-state-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
