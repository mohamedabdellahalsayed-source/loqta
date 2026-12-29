import { useEffect, useRef, useState } from 'react';
import type { ClipboardEvent as ReactClipboardEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
function toLatinDigits(s: string) {
  return s.replace(/[٠-٩]/g, d => String(AR_DIGITS.indexOf(d))).replace(/\D/g, '');
}

type OtpProps = {
  length: number;
  onChange: (code: string) => void;
  error?: boolean;
};

export function OtpInput({ length, onChange, error }: OtpProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(''));

  useEffect(() => { refs.current[0]?.focus(); }, []);

  function update(next: string[]) {
    setDigits(next);
    onChange(next.join(''));
  }

  function handleChange(i: number, raw: string) {
    const d = toLatinDigits(raw).slice(-1);
    const next = digits.slice();
    next[i] = d;
    update(next);
    if (d && i < length - 1) refs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && i > 0) {
      refs.current[i - 1]?.focus();
    } else if (e.key === 'ArrowRight' && i < length - 1) {
      refs.current[i + 1]?.focus();
    }
  }

  function handlePaste(e: ReactClipboardEvent<HTMLInputElement>) {
    const text = toLatinDigits(e.clipboardData.getData('text')).slice(0, length);
    if (!text) return;
    e.preventDefault();
    update(Array.from({ length }, (_, i) => text[i] ?? ''));
    refs.current[Math.min(text.length, length - 1)]?.focus();
  }

  return (
    <div className="otp" role="group" aria-label="كود التفعيل">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={el => { refs.current[i] = el; }}
          className={`otp__box${error ? ' otp__box--error' : ''}`}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`الرقم ${i + 1}`}
          value={d}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={e => e.target.select()}
        />
      ))}
    </div>
  );
}

