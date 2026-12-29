import type { ChangeEvent } from 'react';
import { conditionOptions, egyptGovernorates, governorateAreas, offerTypes } from './adConfig';
import type { ListingField } from './listingConfig';
import type { ListingForm, Update } from './types';

type Props = {
  form: ListingForm;
  update: Update;
  fields: ListingField[];
  values: Record<string, string>;
  setValue: (key: string, value: string) => void;
};

export function DetailsStep({ form, update, fields, values, setValue }: Props) {
  const areas = governorateAreas[form.governorate] ?? [];
  const renderCategoryField = (field: ListingField) => {
    const common = { value: values[field.key] ?? '', onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValue(field.key, event.target.value) };
    return <label className="pa-field" key={field.key}><span>{field.label}{field.required && <em> *</em>}</span>
      {field.type === 'select' ? <select {...common}><option value="">اختر</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select> : <input {...common} type={field.type ?? 'text'} inputMode={field.type === 'number' ? 'decimal' : undefined} placeholder={field.placeholder ?? 'اكتب هنا'} />}
    </label>;
  };

  return (
    <div className="pa-grid">
      <label className="pa-field wide"><span>الموقع <em>*</em></span><div className="pa-grid pa-location-grid">
        <select value={form.governorate} onChange={(event) => { update('governorate', event.target.value); update('city', ''); }}><option value="">اختار المحافظة</option>{egyptGovernorates.map((governorate) => <option key={governorate}>{governorate}</option>)}</select>
        <div className="pa-location-city"><input list="pa-area-list" value={form.city} disabled={!form.governorate} placeholder="المدينة أو المركز" onChange={(event) => update('city', event.target.value)} /><datalist id="pa-area-list">{areas.map((area) => <option key={area} value={area} />)}</datalist></div>
        <input className="pa-location-district" value={form.district} placeholder="الحي أو المنطقة (اختياري)" onChange={(event) => update('district', event.target.value)} />
      </div></label>
      {fields.map(renderCategoryField)}
      <fieldset className="pa-field wide pa-choice-field"><legend>حالة المنتج</legend><div className="pa-condition-options">{conditionOptions.map((condition) => <button type="button" key={condition.value} className="pa-condition" aria-pressed={form.condition === condition.value} onClick={() => update('condition', condition.value)}><span className="pa-choice-indicator" />{condition.label}</button>)}</div></fieldset>
      <fieldset className="pa-field wide pa-choice-field"><legend>طريقة البيع <em>*</em></legend><div className="pa-offer-grid">{offerTypes.map((offer) => <button type="button" key={offer.value} className="pa-offer" aria-pressed={form.offerType === offer.value} onClick={() => update('offerType', offer.value)}><span className="pa-offer-icon"><i className={`fa-solid ${offer.icon}`} /></span><span>{offer.label}</span><span className="pa-choice-indicator" /></button>)}</div></fieldset>
      {form.offerType && form.offerType !== 'كاش' && <label className="pa-field wide"><span>البدل مع</span><input value={form.swapFor} placeholder="اكتب المنتجات اللي تقبل تبدل بها" onChange={(event) => update('swapFor', event.target.value)} /></label>}
      <label className="pa-check wide"><input type="checkbox" checked={form.whatsapp} onChange={(event) => update('whatsapp', event.target.checked)} /><span>تواصل عبر الواتساب</span></label>
    </div>
  );
}
