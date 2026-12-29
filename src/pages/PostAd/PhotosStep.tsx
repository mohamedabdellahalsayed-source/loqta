import type { ChangeEvent } from 'react';

type Props = { photos: File[]; urls: string[]; setPhotos: (update: (photos: File[]) => File[]) => void };

export function PhotosStep({ photos, urls, setPhotos }: Props) {
  const addPhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(event.currentTarget.files ?? []).filter((file) => file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024);
    setPhotos((current) => [...current, ...chosen].slice(0, 10));
    event.currentTarget.value = '';
  };
  return <section className={`pa-photos ${photos.length ? 'has-photos' : 'is-empty'}`} aria-label="صور الإعلان">
    {!photos.length ? <label className="pa-upload-zone">
      <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple onChange={addPhotos} />
      <span className="pa-upload-zone__icon"><i className="fa-solid fa-cloud-arrow-up" /></span>
      <strong>أضف صورًا لإعلانك</strong>
      <span className="pa-upload-zone__text">اسحب الصور إلى هنا أو اضغط لاختيارها من جهازك</span>
      <span className="pa-upload-zone__button"><i className="fa-solid fa-plus" /> اختيار الصور</span>
      <small>JPG أو PNG أو GIF · حتى 10 صور · 5 ميجابايت للصورة</small>
    </label> : <>
      <header className="pa-photos__header"><div><h2>صور الإعلان</h2><p>اختار أوضح صورة لتكون واجهة إعلانك.</p></div><span>{photos.length} من 10 صور</span></header>
      <div className="pa-photos__grid">
        {photos.map((photo, index) => <figure key={`${photo.name}-${photo.lastModified}-${index}`} className={index === 0 ? 'is-cover' : ''}><img src={urls[index]} alt={`صورة الإعلان ${index + 1}`} /><figcaption>{index === 0 ? <><i className="fa-solid fa-star" /> الصورة الرئيسية</> : `صورة ${index + 1}`}</figcaption><button type="button" aria-label="حذف الصورة" onClick={() => setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}><i className="fa-solid fa-xmark" /></button></figure>)}
        {photos.length < 10 && <label className="pa-add"><input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple onChange={addPhotos} /><b><i className="fa-solid fa-plus" /></b><span>إضافة صور</span></label>}
      </div>
      <p className="pa-note"><i className="fa-solid fa-circle-info" /> استخدم صورًا واضحة للمنتج، وتجنب الشعارات أو الكتابة فوق الصور.</p>
    </>}
  </section>;
}
