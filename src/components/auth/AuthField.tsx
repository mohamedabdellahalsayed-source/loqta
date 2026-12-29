import { useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';

type FieldProps = {
  id: string;
  name: string;
  label: string;
  icon: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'numeric';
  children?: ReactNode;
};

export function AuthField({
  id, name, label, icon, value, onChange, error,
  type = 'text', placeholder, autoComplete, inputMode, children,
}: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label} <span className="field__req" aria-hidden="true">*</span>
      </label>

      <div className="field__control">
        <i className={`fa-solid ${icon} field__icon`} aria-hidden="true" />

        <input
          id={id}
          name={name}
          type={isPassword && visible ? 'text' : type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={[
            'field__input',
            isPassword ? 'field__input--has-toggle' : '',
            error      ? 'field__input--error'      : '',
          ].filter(Boolean).join(' ')}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
        />

        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setVisible(v => !v)}
            aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          >
            <i className={`fa-solid ${visible ? 'fa-eye-slash' : 'fa-eye'}`} />
          </button>
        )}
      </div>

      {error && (
        <span id={`${id}-err`} className="field__error" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          {error}
        </span>
      )}

      {children}
    </div>
  );
}

