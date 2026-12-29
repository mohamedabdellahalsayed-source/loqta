import { listingPackages, paymentChoices } from './adConfig';
import type { ListingForm, Update } from './types';

type Props = { form: ListingForm; update: Update; policy: { freeLimit: number; paidRequired: boolean } };

export function PublishStep({ form, update, policy }: Props) {
  return <div className="pa-grid">
    <label className="pa-field wide"><span>عنوان الإعلان <em>*</em></span><input value={form.title} maxLength={170} placeholder="اكتب عنوانًا واضحًا لإعلانك" onChange={(event) => update('title', event.target.value)} /></label>
    <label className="pa-field wide"><span>وصف الإعلان <em>*</em></span><textarea rows={5} maxLength={3000} value={form.description} placeholder="اكتب وصفًا دقيقًا عن المنتج أو الخدمة" onChange={(event) => update('description', event.target.value)} /></label>
    <label className="pa-field pa-price-field"><span>السعر {form.offerType !== 'للبدل' && <em>*</em>}</span><div className="pa-price-control"><input type="number" min="0" value={form.price} placeholder="اكتب السعر" onChange={(event) => update('price', event.target.value)} /><span>جنيه مصري</span></div><small>اكتب السعر النهائي للمنتج، أو اتركه فارغًا إذا كان قابلًا للتفاوض.</small></label>
    <fieldset className="pa-field wide pa-choice-field pa-package-field"><legend>اختار طريقة نشر إعلانك <em>*</em></legend><div className="pa-package-grid">{listingPackages.map((item) => <button type="button" key={item.id} className="pa-package" aria-pressed={form.package === item.id} onClick={() => { update('package', item.id); if (item.id === 'standard') update('payment', ''); }}><span className="pa-package__icon"><i className={`fa-solid ${item.icon}`} /></span><span className="pa-package__copy"><strong>{item.title}</strong><small>{item.description}</small></span><span className="pa-choice-indicator" /></button>)}</div></fieldset>
    {form.package === 'standard' && <p className="pa-note pa-policy-note wide">{policy.paidRequired ? 'القسم ده يتطلب شراء باقة أو استخدام نقاط للنشر.' : `الحد المجاني المعتاد لهذا القسم ${policy.freeLimit} إعلانات.`}</p>}
    {form.package === 'featured' && <fieldset className="pa-field wide pa-choice-field"><legend>طريقة الدفع</legend><div className="pa-payment-grid">{paymentChoices.map((item) => <button type="button" key={item.id} className="pa-payment-option" aria-pressed={form.payment === item.id} onClick={() => update('payment', item.id)}><i className={`fa-solid ${item.icon}`} /><span>{item.label}</span><span className="pa-choice-indicator" /></button>)}</div></fieldset>}
  </div>;
}
