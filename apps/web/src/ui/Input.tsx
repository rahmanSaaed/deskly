import { useId, type InputHTMLAttributes } from 'react';
import { cx } from './cx';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  help?: string;
  error?: string;
}

export function Input({ label, help, error, id, className, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const message = error ?? help;
  const messageId = message ? `${inputId}-message` : undefined;

  return (
    <div className="ds-field">
      <label className="ds-label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={cx('ds-input', error && 'ds-input--error', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        {...props}
      />
      {message && (
        <span id={messageId} className={cx('ds-help', error && 'ds-help--error')}>
          {message}
        </span>
      )}
    </div>
  );
}
