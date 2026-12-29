import { useState } from 'react';
import { BUSINESS_TYPES } from './BusinessTypes';
import { Modal } from './Modal';

export function BusinessTypeModal({
  value, onConfirm, onClose,
}: { value: string; onConfirm: (id: string) => void; onClose: () => void }) {
  const [draft, setDraft] = useState(value);

  return (
    <Modal
      title="مجال الشركة"
      onClose={onClose}
      footer={
        <button
          type="button"
          className={`btn-primary${draft ? '' : ' is-inactive'}`}
          disabled={!draft}
          onClick={() => onConfirm(draft)}
        >
          تم
        </button>
      }
    >
      <div className="auth-pick-grid" role="radiogroup" aria-label="مجال الشركة">
        {BUSINESS_TYPES.map(t => (
          <label key={t.id} className={`auth-pick-card${draft === t.id ? ' is-selected' : ''}`}>
            <input
              type="radio"
              name="business-type"
              className="sr-only"
              checked={draft === t.id}
              onChange={() => setDraft(t.id)}
            />
            <span className="auth-pick-card__radio" aria-hidden="true" />
            <i className={`fa-solid ${t.icon} auth-pick-card__icon`} aria-hidden="true" />
            <span className="auth-pick-card__label">{t.label}</span>
          </label>
        ))}
      </div>
    </Modal>
  );
}

