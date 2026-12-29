import { useState } from 'react';
import { LOCATIONS } from './Locations';
import type { LocationValue } from './Locations';
import { Modal } from './Modal';

export function LocationModal({
  value, onConfirm, onClose,
}: { value: LocationValue; onConfirm: (v: LocationValue) => void; onClose: () => void }) {
  const [cityId, setCityId] = useState(value.cityId);
  const [areaId, setAreaId] = useState(value.areaId);
  const [openCity, setOpenCity] = useState(value.cityId); // '' = قائمة المدن
  const [query, setQuery] = useState('');

  const city = LOCATIONS.find(c => c.id === openCity);
  const q = query.trim();
  const cities = LOCATIONS.filter(c => c.name.includes(q));
  const areas = city ? city.areas.filter(a => a.name.includes(q)) : [];
  const canConfirm = !!cityId && !!areaId;

  function showCity(id: string) { setOpenCity(id); setQuery(''); }

  return (
    <Modal
      title={city ? city.name : 'المدينة'}
      onClose={onClose}
      onBack={city ? () => showCity('') : undefined}
      footer={
        <button
          type="button"
          className={`btn-primary${canConfirm ? '' : ' is-inactive'}`}
          disabled={!canConfirm}
          onClick={() => onConfirm({ cityId, areaId })}
        >
          تأكيد
        </button>
      }
    >
      <div className="auth-search">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <input
          type="search"
          placeholder="البحث"
          aria-label="البحث"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {!city && (
        <ul className="auth-pick-list">
          {cities.map(c => (
            <li key={c.id}>
              <button type="button" className="auth-pick-row" onClick={() => showCity(c.id)}>
                <span>{c.name}</span>
                <i className="fa-solid fa-chevron-left auth-pick-row__chev" aria-hidden="true" />
              </button>
            </li>
          ))}
          {cities.length === 0 && <li className="auth-pick-empty">لا توجد نتائج</li>}
        </ul>
      )}

      {city && (
        <ul className="auth-pick-list" role="radiogroup" aria-label={city.name}>
          {areas.map(a => {
            const selected = cityId === city.id && areaId === a.id;
            return (
              <li key={a.id}>
                <label className={`auth-pick-row${selected ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="area"
                    className="sr-only"
                    checked={selected}
                    onChange={() => { setCityId(city.id); setAreaId(a.id); }}
                  />
                  <span>{a.name}</span>
                  <span className="auth-pick-row__radio" aria-hidden="true" />
                </label>
              </li>
            );
          })}
          {areas.length === 0 && <li className="auth-pick-empty">لا توجد نتائج</li>}
        </ul>
      )}
    </Modal>
  );
}

