type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onClick: () => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
};

export function SelectField({
  id, label, value, onClick, error, required, placeholder = 'اختر',
}: SelectFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {required && <> <span className="field__req" aria-hidden="true">*</span></>}
      </label>
      <button
        id={id}
        type="button"
        className={`select${value ? ' has-value' : ''}${error ? ' select--error' : ''}`}
        onClick={onClick}
        aria-haspopup="dialog"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
      >
        <span className="select__text">{value || placeholder}</span>
        <i className="fa-solid fa-chevron-left select__chev" aria-hidden="true" />
      </button>
      {error && (
        <span id={`${id}-err`} className="field__error" role="alert">
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
}

