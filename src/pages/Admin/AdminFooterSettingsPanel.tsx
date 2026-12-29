import { useEffect, useState, type FormEvent } from "react";
import { adminApi, type FooterSettings } from "../../services/auth";
import "./AdminFooterSettingsPanel.css";

const emptySettings: FooterSettings = {
  email: "", phone: "", location: "", facebook: "", x: "", whatsapp: "",
  instagram: "", youtube: "", tiktok: "",
};

const fields: { key: keyof FooterSettings; label: string; placeholder: string; type?: string }[] = [
  { key: "email", label: "بريد الدعم", placeholder: "support@example.com", type: "email" },
  { key: "phone", label: "رقم الهاتف", placeholder: "+20 10 0000 0000", type: "tel" },
  { key: "location", label: "العنوان", placeholder: "القاهرة، مصر" },
  { key: "whatsapp", label: "رابط واتساب", placeholder: "https://wa.me/...", type: "url" },
  { key: "facebook", label: "رابط فيسبوك", placeholder: "https://facebook.com/...", type: "url" },
  { key: "x", label: "رابط إكس", placeholder: "https://x.com/...", type: "url" },
  { key: "instagram", label: "رابط إنستجرام", placeholder: "https://instagram.com/...", type: "url" },
  { key: "youtube", label: "رابط يوتيوب", placeholder: "https://youtube.com/...", type: "url" },
  { key: "tiktok", label: "رابط تيك توك", placeholder: "https://tiktok.com/@...", type: "url" },
];

export function AdminFooterSettingsPanel() {
  const [values, setValues] = useState<FooterSettings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    adminApi.footerSettings()
      .then((settings) => { if (active) setValues({ ...emptySettings, ...settings }); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "تعذر تحميل بيانات الفوتر."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await adminApi.updateFooterSettings(values);
      setValues({ ...emptySettings, ...saved });
      setNotice("تم حفظ بيانات الفوتر وتحديثها على الموقع.");
      window.dispatchEvent(new Event("laqd:footer-settings-changed"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر حفظ بيانات الفوتر.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-footer-settings" aria-busy={loading || saving}>
      <header className="admin-footer-settings__header">
        <div><p>إعدادات الموقع</p><h2>بيانات التواصل والفوتر</h2></div>
        <i className="fa-solid fa-address-card" aria-hidden="true" />
      </header>
      <p className="admin-footer-settings__hint">عدّل بيانات التواصل وروابط حسابات لقطة التي تظهر أسفل صفحات الموقع. اترك الرابط فارغًا لإخفاء أيقونته.</p>
      {error && <p className="admin-footer-settings__message is-error" role="alert">{error}</p>}
      {notice && <p className="admin-footer-settings__message is-success" role="status">{notice}</p>}
      {loading ? <p className="admin-footer-settings__loading">جارٍ تحميل الإعدادات…</p> : (
        <form onSubmit={(event) => void save(event)}>
          <div className="admin-footer-settings__grid">
            {fields.map((field) => (
              <label key={field.key}>
                <span>{field.label}</span>
                <input
                  type={field.type ?? "text"}
                  value={values[field.key]}
                  placeholder={field.placeholder}
                  dir={field.type === "url" || field.type === "email" || field.type === "tel" ? "ltr" : "auto"}
                  onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                />
              </label>
            ))}
          </div>
          <button type="submit" disabled={saving}>{saving ? "جارٍ الحفظ…" : "حفظ بيانات الفوتر"}</button>
        </form>
      )}
    </section>
  );
}
