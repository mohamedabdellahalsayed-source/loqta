import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import "./createListing.css";
import { createListingSteps, listingPolicies } from "./adConfig";
import { listingCategories } from "./listingConfig";
import { CategoryStep, SubcategoryStep } from "./CategoryStep";
import { DetailsStep } from "./DetailsStep";
import { PhotosStep } from "./PhotosStep";
import { PublishStep } from "./PublishStep";
import { initialForm } from "./types";
import type { Update } from "./types";
import { marketplaceApi } from "../../services/auth";
import type { ListingCategory } from "./listingConfig";

const titles = [
  "إعلانك عن إيه؟",
  "اختار التصنيف",
  "تفاصيل الإعلان",
  "صور الإعلان",
  "السعر والنشر",
];

export function PostAd() {
  const [step, setStep] = useState(0);
  const [categoryId, setCategoryId] = useState("");
  const [availableCategories, setAvailableCategories] = useState<ListingCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [form, setForm] = useState(initialForm);
  const [values, setValues] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [step, submitted]);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const loadCategories = async () => {
      const currentRequest = ++requestId;
      setCategoriesLoading(true);
      setCategoriesError("");
      try {
        const categories = await marketplaceApi.categories();
        if (!active || currentRequest !== requestId) return;
        const aliases: Record<string, string> = { cars: "vehicles", "real-estate": "properties" };
        const available = categories.flatMap((item) => {
          const id = aliases[item.slug] ?? item.slug;
          const config = listingCategories.find((category) => category.id === id);
          return config ? [{ ...config, apiSlug: item.slug, name: item.name, icon: item.icon }] : [];
        });
        setAvailableCategories(available);
      } catch (loadError) {
        if (!active || currentRequest !== requestId) return;
        setAvailableCategories([]);
        setCategoriesError(loadError instanceof Error ? loadError.message : "تعذر تحميل الأقسام.");
      } finally {
        if (active && currentRequest === requestId) setCategoriesLoading(false);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "laqd_categories_updated") void loadCategories();
    };
    void loadCategories();
    window.addEventListener("laqd:categories-changed", loadCategories);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener("laqd:categories-changed", loadCategories);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (categoryId && !availableCategories.some((item) => item.id === categoryId)) {
      setCategoryId("");
      setSubcategory("");
      setValues({});
    }
  }, [categoryId, availableCategories]);

  const category = availableCategories.find((c) => c.id === categoryId);
  const urls = useMemo(
    () => photos.map((f) => URL.createObjectURL(f)),
    [photos],
  );
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  const update: Update = (key, value) =>
    setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (step === 0 && !category) return "اختار القسم.";
    if (step === 1 && !subcategory) return "اختار التصنيف.";
    if (step === 2) {
      if (!form.governorate || !form.city.trim()) return "اختار موقع الإعلان.";
      const missing = category?.fields.find(
        (f) => f.required && !values[f.key]?.trim(),
      );
      if (missing) return `أكمل حقل «${missing.label}».`;
      if (!form.offerType) return "اختار طريقة البيع.";
    }
    if (step === 3 && !photos.length) return "أضف صورة واحدة على الأقل.";
    if (step === 4) {
      if (!form.title.trim() || !form.description.trim())
        return "أكمل العنوان والوصف.";
      if (form.offerType !== "للبدل" && !form.price.trim())
        return "اكتب السعر.";
      if (!form.package) return "اختار نوع الإعلان.";
      if (form.package === "featured" && !form.payment)
        return "اختار طريقة الدفع.";
    }
    return "";
  };

  const go = (to: number) => {
    setError("");
    setStep(to);
  };
  const next = async () => {
    const message = validate();
    if (message) return setError(message);
    if (step === 4) {
      setSubmitting(true);
      setError("");
      try {
        const payload = new FormData();
        payload.append("category_slug", category?.apiSlug ?? categoryId);
        payload.append("subcategory", subcategory);
        payload.append("title", form.title.trim());
        payload.append("description", form.description.trim());
        if (form.price.trim()) payload.append("price", form.price.trim());
        payload.append("offer_type", form.offerType);
        payload.append("package_type", form.package);
        if (form.payment) payload.append("payment_method", form.payment);
        payload.append("governorate", form.governorate);
        payload.append("city", form.city.trim());
        if (form.district.trim()) payload.append("district", form.district.trim());
        if (form.condition) payload.append("condition", form.condition);
        payload.append("whatsapp", form.whatsapp ? "1" : "0");
        for (const [key, value] of Object.entries(values)) {
          if (value.trim()) payload.append(`attributes[${key}]`, value.trim());
        }
        photos.forEach((photo) => payload.append("images[]", photo));
        await marketplaceApi.createListing(payload);
        setSubmitted(true);
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "تعذر إرسال الإعلان. حاول مرة أخرى.");
      } finally {
        setSubmitting(false);
      }
      return;
    }
    go(step + 1);
  };
  const reset = () => {
    setSubmitted(false);
    setCategoryId("");
    setSubcategory("");
    setForm(initialForm);
    setValues({});
    setPhotos([]);
    go(0);
  };

  if (submitted)
    return (
      <div className="pa pa-done" dir="rtl">
        <h2>إعلانك اتبعت للمراجعة</h2>
        <p>فريق لقطة هيراجعه قبل ما يظهر للمستخدمين.</p>
        <button type="button" className="pa-primary" onClick={reset}>
          إضافة إعلان جديد
        </button>
      </div>
    );

  return (
    <div className="pa" dir="rtl">
      <aside className="pa-side">
        <ol>
          {createListingSteps.map((s, i) => (
            <li
              key={s.id}
              className={i === step ? "now" : i < step ? "done" : ""}
            >
              <b>{i < step ? "✓" : i + 1}</b>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>
        <div className="pa-preview">
          <header className="pa-preview__heading"><strong>معاينة إعلانك</strong><span><i /> مباشر</span></header>
          {urls[0] ? <img src={urls[0]} alt="معاينة صورة الإعلان" /> : <div className="pa-preview__placeholder"><i className="fa-regular fa-image" /><span>ستظهر صور إعلانك هنا</span></div>}
          <strong className="pa-preview__title">{form.title || subcategory || "عنوان الإعلان"}</strong>
          <span className="pa-preview__price">{form.price ? `${form.price} جنيه` : "السعر"}</span>
          <small className="pa-preview__location"><i className="fa-solid fa-location-dot" /> {[form.city, form.governorate].filter(Boolean).join("، ") || "الموقع"}</small>
        </div>
      </aside>

      <main className="pa-card">
        <header className="pa-card-head">
          <div>
            <span className="pa-eyebrow"><i className="fa-solid fa-sparkles" /> إضافة إعلان جديد</span>
            <h1>{titles[step]}</h1>
            {category && <p className="pa-hint">{category.name}{subcategory && ` / ${subcategory}`}</p>}
          </div>
          <span className="pa-step-counter">الخطوة {step + 1} من {createListingSteps.length}</span>
          <div className="pa-progress" role="progressbar" aria-label="تقدم إضافة الإعلان" aria-valuemin={1} aria-valuemax={createListingSteps.length} aria-valuenow={step + 1}>
            <i style={{ width: `${((step + 1) / createListingSteps.length) * 100}%` }} />
          </div>
        </header>
        {step === 0 && (
          <>
            {categoriesLoading ? (
              <p className="pa-hint" role="status">جارٍ تحميل الأقسام…</p>
            ) : categoriesError ? (
              <div className="pa-error" role="alert">
                <p>{categoriesError}</p>
                <button type="button" className="pa-back" onClick={() => window.dispatchEvent(new Event("laqd:categories-changed"))}>إعادة المحاولة</button>
              </div>
            ) : availableCategories.length ? (
              <CategoryStep
                value={categoryId}
                categories={availableCategories}
                onSelect={(id) => {
                  if (id === categoryId) return;
                  setCategoryId(id);
                  setSubcategory("");
                  setValues({});
                  setError("");
                  setForm((f) => ({ ...f, package: "", payment: "" }));
                }}
              />
            ) : <p className="pa-hint">لا توجد أقسام متاحة حالياً.</p>}
          </>
        )}
        {step === 1 && (
          <SubcategoryStep
            items={category?.subcategories ?? []}
            value={subcategory}
            onSelect={setSubcategory}
          />
        )}
        {step === 2 && (
          <DetailsStep
            form={form}
            update={update}
            fields={category?.fields ?? []}
            values={values}
            setValue={(k, v) => setValues((c) => ({ ...c, [k]: v }))}
          />
        )}
        {step === 3 && (
          <PhotosStep photos={photos} urls={urls} setPhotos={setPhotos} />
        )}
        {step === 4 && (
          <PublishStep
            form={form}
            update={update}
            policy={listingPolicies[categoryId] ?? listingPolicies.default}
          />
        )}
        {error && (
          <p className="pa-error" role="alert">
            {error}
          </p>
        )}
        <footer>
          {step > 0 && (
            <button
              type="button"
              className="pa-back"
              onClick={() => go(step - 1)}
            >
              رجوع
            </button>
          )}
          <button type="button" className="pa-primary" onClick={() => void next()} disabled={submitting}>
            {submitting ? <><i className="fa-solid fa-spinner fa-spin" /> جارٍ إرسال الإعلان</> : step === 4 ? "إرسال للمراجعة" : "التالي"}
          </button>
        </footer>
      </main>
    </div>
  );
}
