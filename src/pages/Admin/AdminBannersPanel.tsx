import { useCallback, useEffect, useState } from "react";
import { adminApi, apiAssetUrl, type AdminBanner } from "../../services/auth";
import "./AdminBannersPanel.css";

function notifyBannersChanged() {
  window.dispatchEvent(new Event("laqd:banners-changed"));
  try {
    localStorage.setItem("laqd_banners_updated", String(Date.now()));
  } catch {
    // The same-tab event still refreshes the home page when storage is unavailable.
  }
}

export function AdminBannersPanel() {
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBanners(await adminApi.banners());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "تعذر تحميل البانرات.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadBanners(); }, [loadBanners]);

  const createBanner = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!image) return setError("اختار صورة للبانر أولاً.");
    setBusy(true);
    setError("");
    setNotice("");
    const form = new FormData();
    form.append("title", title.trim());
    form.append("alt_text", altText.trim() || title.trim());
    if (linkUrl.trim()) form.append("link_url", linkUrl.trim());
    form.append("image", image);
    try {
      await adminApi.createBanner(form);
      setTitle("");
      setAltText("");
      setLinkUrl("");
      setImage(null);
      setNotice("تمت إضافة البانر، وظهر على الموقع.");
      await loadBanners();
      notifyBannersChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "تعذر حفظ البانر.");
    } finally {
      setBusy(false);
    }
  };

  const updateBanner = async (banner: AdminBanner, values: { is_active?: boolean; position?: number; image?: File }) => {
    setBusy(true);
    setError("");
    setNotice("");
    const form = new FormData();
    if (values.is_active !== undefined) form.append("is_active", values.is_active ? "1" : "0");
    if (values.position !== undefined) form.append("position", String(values.position));
    if (values.image) form.append("image", values.image);
    try {
      await adminApi.updateBanner(banner.id, form);
      setNotice(values.image ? "تم تغيير صورة البانر." : "تم تحديث البانر.");
      await loadBanners();
      notifyBannersChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "تعذر تحديث البانر.");
    } finally {
      setBusy(false);
    }
  };

  const moveBanner = async (index: number, direction: -1 | 1) => {
    const otherIndex = index + direction;
    if (otherIndex < 0 || otherIndex >= banners.length) return;
    const reordered = [...banners];
    [reordered[index], reordered[otherIndex]] = [reordered[otherIndex], reordered[index]];
    setBusy(true);
    setError("");
    try {
      await Promise.all(reordered.map((banner, position) => {
        const form = new FormData();
        form.append("position", String(position));
        return adminApi.updateBanner(banner.id, form);
      }));
      setNotice("تم تغيير ترتيب البانرات.");
      await loadBanners();
      notifyBannersChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "تعذر تغيير ترتيب البانرات.");
      await loadBanners();
    } finally {
      setBusy(false);
    }
  };

  const deleteBanner = async (banner: AdminBanner) => {
    if (!window.confirm(`حذف بانر «${banner.title}»؟`)) return;
    setBusy(true);
    setError("");
    try {
      await adminApi.deleteBanner(banner.id);
      setNotice("تم حذف البانر.");
      await loadBanners();
      notifyBannersChanged();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "تعذر حذف البانر.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-banners" aria-busy={loading || busy}>
      <header className="admin-banners__header">
        <div><p>إدارة محتوى الصفحة الرئيسية</p><h2>صور البانر</h2></div>
        <span>{banners.length.toLocaleString("ar-EG")} بانر</span>
      </header>
      <p className="admin-banners__hint">أضف صورة جديدة أو غيّر الصور الحالية، فعّل البانرات ورتّب ظهورها في الهوم.</p>

      {error && <p className="admin-banners__message is-error" role="alert">{error}</p>}
      {notice && <p className="admin-banners__message is-success" role="status">{notice}</p>}

      <form className="admin-banners__form" onSubmit={(event) => void createBanner(event)}>
        <label><span>اسم البانر</span><input required maxLength={160} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثال: عروض الصيف" /></label>
        <label><span>وصف الصورة لذوي الاحتياجات</span><input maxLength={200} value={altText} onChange={(event) => setAltText(event.target.value)} placeholder="وصف مختصر للصورة" /></label>
        <label><span>الرابط عند الضغط (اختياري)</span><input type="text" maxLength={2048} value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="/search أو https://…" /></label>
        <label className="admin-banners__file"><span>صورة البانر</span><input required type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => setImage(event.target.files?.[0] ?? null)} /><small>{image ? image.name : "JPG أو PNG أو WEBP أو GIF، بحد أقصى 10MB"}</small></label>
        <button type="submit" disabled={busy || loading || !image}><i className="fa-solid fa-plus" /> {busy ? "جارٍ الحفظ…" : "إضافة بانر"}</button>
      </form>

      {loading ? <p className="admin-banners__empty">جارٍ تحميل البانرات…</p> : banners.length ? (
        <div className="admin-banners__list">
          {banners.map((banner, index) => {
            const imageUrl = apiAssetUrl(banner.image);
            return (
              <article className={`admin-banner${banner.is_active ? " is-active" : " is-inactive"}`} key={banner.id}>
                <img className="admin-banner__preview" src={imageUrl ?? undefined} alt={banner.alt_text || banner.title} />
                <div className="admin-banner__info"><strong>{banner.title}</strong><small>{banner.alt_text || "بدون وصف للصورة"}</small><span>{banner.is_active ? "ظاهر في الهوم" : "مخفي"}</span></div>
                <div className="admin-banner__actions">
                  <button type="button" disabled={busy || index === 0} onClick={() => void moveBanner(index, -1)} aria-label={`تقديم ${banner.title}`}><i className="fa-solid fa-arrow-up" /></button>
                  <button type="button" disabled={busy || index === banners.length - 1} onClick={() => void moveBanner(index, 1)} aria-label={`تأخير ${banner.title}`}><i className="fa-solid fa-arrow-down" /></button>
                  <label className="admin-banner__replace" aria-label={`تغيير صورة ${banner.title}`}><i className="fa-solid fa-camera" /><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void updateBanner(banner, { image: file }); event.target.value = ""; }} /></label>
                  <button type="button" className={banner.is_active ? "is-hide" : "is-show"} disabled={busy} onClick={() => void updateBanner(banner, { is_active: !banner.is_active })}>{banner.is_active ? "إخفاء" : "إظهار"}</button>
                  <button type="button" className="is-delete" disabled={busy} onClick={() => void deleteBanner(banner)}>حذف</button>
                </div>
              </article>
            );
          })}
        </div>
      ) : <p className="admin-banners__empty">مفيش بانرات مضافة. ارفع أول صورة عشان تظهر في الهوم.</p>}
    </section>
  );
}
