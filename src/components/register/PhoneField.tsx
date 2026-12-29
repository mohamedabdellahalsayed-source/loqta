import type { ChangeEvent } from 'react';

type PhoneFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
};

export function PhoneField({
  id, name, label, value, onChange, error, required, placeholder = '01xxxxxxxxx',
}: PhoneFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {required && <> <span className="field__req" aria-hidden="true">*</span></>}
      </label>
      <div className="phone">
        <span className="phone__prefix">+20</span>
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder={placeholder}
          maxLength={11}
          value={value}
          onChange={onChange}
          className={`phone__input${error ? ' field__input--error' : ''}`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
        />
      </div>
      {error && (
        <span id={`${id}-err`} className="field__error" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
}

