import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getAuthToken, marketplaceApi, type MarketplaceCategoryDetails } from "../../services/auth";
import { toListing } from "../../services/marketplace";
import type { Listing } from "../../types/listing";
import { HeroSection } from "../../components/sections/HeroSection";
import "./Category.css";

const formatPrice = (price: number) => price.toLocaleString("ar-EG");
export function Category() {
  const { slug = "" } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [category, setCategory] = useState<MarketplaceCategoryDetails | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const isProperty = slug === "real-estate";
  const isVehicle = slug === "cars";
  const [governorate, setGovernorate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [brand, setBrand] = useState("");
  const [saleMethod, setSaleMethod] = useState("");
  const [condition, setCondition] = useState("");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [applied, setApplied] = useState({ governorate: "", minPrice: "", maxPrice: "", subcategory: "", brand: "", saleMethod: "", condition: "", yearFrom: "", yearTo: "" });
  const [sort, setSort] = useState<"latest" | "price_asc" | "price_desc">("latest");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setCategory(null);
    setListings([]);
    setLoadError("");
    Promise.all([marketplaceApi.category(slug), marketplaceApi.listings({ category: slug, per_page: 60 })])
      .then(([nextCategory, items]) => { if (active) { setCategory(nextCategory); setListings(items.map(toListing)); } })
      .catch((error: unknown) => { if (active) setLoadError(error instanceof Error ? error.message : "\u062a\u0639\u0630\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062a."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    setGovernorate("");
    setMinPrice("");
    setMaxPrice("");
    setSubcategory("");
    setBrand("");
    setSaleMethod("");
    setCondition("");
    setYearFrom("");
    setYearTo("");
    setFilterOpen(false);
    setApplied({ governorate: "", minPrice: "", maxPrice: "", subcategory: "", brand: "", saleMethod: "", condition: "", yearFrom: "", yearTo: "" });
  }, [slug]);

  useEffect(() => {
    let active = true;
    if (!getAuthToken()) { setFavorites([]); return () => { active = false; }; }
    marketplaceApi.favoriteListings().then((items) => { if (active) setFavorites(items.map((item) => String(item.id))); }).catch(() => { if (active) setFavorites([]); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!filterOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [filterOpen]);

  const toggleSaved = async (id: string, saved: boolean) => {
    if (!getAuthToken()) { navigate("/login", { state: { from: "/category/" + slug } }); return; }
    try {
      const result = await marketplaceApi.toggleFavorite(id, !saved);
      setFavorites((current) => result.is_favorite ? [...new Set([...current, id])] : current.filter((savedId) => savedId !== id));
    } catch (error) { setLoadError(error instanceof Error ? error.message : "\u062a\u0639\u0630\u0631 \u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0645\u0641\u0636\u0644\u0629."); }
  };

  const results = useMemo(
    () =>
      listings.filter((item) => {
        if (applied.governorate && item.governorate !== applied.governorate)
          return false;
        if (applied.minPrice && item.price < Number(applied.minPrice))
          return false;
        if (applied.maxPrice && item.price > Number(applied.maxPrice)) return false;
        if (applied.subcategory && item.subcategory !== applied.subcategory) return false;
        if (applied.brand && String(item.attributes?.brand ?? "") !== applied.brand) return false;
        if (applied.saleMethod && item.offerType !== applied.saleMethod) return false;
        if (applied.condition && item.condition !== applied.condition) return false;
        const year = Number(item.attributes?.year ?? 0);
        if (applied.yearFrom && year < Number(applied.yearFrom)) return false;
        if (applied.yearTo && year > Number(applied.yearTo)) return false;
        return true;
      }),
    [applied, listings],
  ).sort((a, b) => sort === "price_asc" ? a.price - b.price : sort === "price_desc" ? b.price - a.price : b.publishedAt.getTime() - a.publishedAt.getTime());

  if (!category && loading) return <main className="category-page" dir="rtl"><p>جاري تحميل القسم...</p></main>;
  if (!category)
    return (
      <main className="category-page">
        <h1>{loadError || "القسم غير موجود"}</h1>
      </main>
    );

  const applyFilters = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApplied({ governorate, minPrice, maxPrice, subcategory, brand, saleMethod: saleMethod === "كاش" ? "sale" : saleMethod === "للبدل" ? "exchange" : "", condition, yearFrom, yearTo });
    setFilterOpen(false);
  };
  const clearFilters = () => {
    setGovernorate("");
    setMinPrice("");
    setMaxPrice("");
    setSubcategory("");
    setBrand("");
    setSaleMethod("");
    setCondition("");
    setYearFrom("");
    setYearTo("");
    setApplied({ governorate: "", minPrice: "", maxPrice: "", subcategory: "", brand: "", saleMethod: "", condition: "", yearFrom: "", yearTo: "" });
  };

  return (
    <>
      <HeroSection activeCategory={slug} />
      <main className="category-page" dir="rtl">
      <div className="category-page__layout">
        {filterOpen && <button type="button" className="category-filter-backdrop" aria-label="إغلاق الفلاتر" onClick={() => setFilterOpen(false)} />}
        <aside className={`category-filters${filterOpen ? " is-open" : ""}`} role={filterOpen ? "dialog" : undefined} aria-modal={filterOpen || undefined} aria-label="فلاتر الإعلانات">
          <header>
            <div><h1>تخصيص القائمة</h1><span>{category.name}</span></div>
            <button type="button" className="category-filters__close" aria-label="إغلاق الفلاتر" onClick={() => setFilterOpen(false)}><i className="fa-solid fa-xmark" /></button>
          </header>
          <form onSubmit={applyFilters}>
            <label className="category-filter">
              <span>{isProperty ? "عقارات" : "القسم الفرعي"}</span>
              <select
                value={subcategory}
                onChange={(event) => setSubcategory(event.target.value)}
              >
                <option value="">{isProperty ? "كل العقارات" : "كل الأقسام"}</option>
                {(category?.subcategories ?? []).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="category-filter">
              <span>الموقع</span>
              <select
                value={governorate}
                onChange={(event) => setGovernorate(event.target.value)}
              >
                <option value="">كل مصر</option>
                {[
                  "القاهرة",
                  "الجيزة",
                  "الإسكندرية",
                  "القليوبية",
                  "الشرقية",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            {isVehicle && (
              <label className="category-filter">
                <span>الماركة</span>
                <select value={brand} onChange={(event) => setBrand(event.target.value)}>
                  <option value="">الماركة</option>
                  {["تويوتا", "هيونداي", "كيا", "نيسان", "مرسيدس", "أخرى"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            )}
            <fieldset className="category-filter category-filter--price">
              <legend>السعر</legend>
              <input
                type="number"
                min="0"
                placeholder="من"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
              />
              <input
                type="number"
                min="0"
                placeholder="إلى"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </fieldset>
            <fieldset className="category-filter category-filter--choices">
              <legend>طريقة البيع</legend>
              <button type="button" aria-pressed={saleMethod === "كاش"} onClick={() => setSaleMethod(saleMethod === "كاش" ? "" : "كاش")}>كاش</button>
              <button type="button" aria-pressed={saleMethod === "للبدل"} onClick={() => setSaleMethod(saleMethod === "للبدل" ? "" : "للبدل")}>للبدل</button>
            </fieldset>
            <fieldset className="category-filter category-filter--choices">
              <legend>الحالة</legend>
              <button type="button" aria-pressed={condition === (isProperty ? "أول سكن" : "جديد")} onClick={() => setCondition(condition === (isProperty ? "أول سكن" : "جديد") ? "" : (isProperty ? "أول سكن" : "جديد"))}>{isProperty ? "أول سكن" : "جديد"}</button>
              <button type="button" aria-pressed={condition === (isProperty ? "إعادة بيع" : "مستعمل")} onClick={() => setCondition(condition === (isProperty ? "إعادة بيع" : "مستعمل") ? "" : (isProperty ? "إعادة بيع" : "مستعمل"))}>{isProperty ? "إعادة بيع" : "مستعمل"}</button>
            </fieldset>
            {isVehicle && (
              <fieldset className="category-filter category-filter--price">
                <legend>سنة الصنع</legend>
                <input type="number" min="1950" max="2035" placeholder="من" value={yearFrom} onChange={(event) => setYearFrom(event.target.value)} />
                <input type="number" min="1950" max="2035" placeholder="إلى" value={yearTo} onChange={(event) => setYearTo(event.target.value)} />
              </fieldset>
            )}
            <div className="category-filters__actions">
              <button type="submit">تطبيق</button>
              <button type="button" onClick={clearFilters}>
                مسح الكل
              </button>
            </div>
          </form>
        </aside>

        <section className="category-results" id="category-list">
          <button type="button" className="category-mobile-filter" onClick={() => setFilterOpen(true)}><i className="fa-solid fa-sliders" /> تصفية النتائج</button>
          <header className="category-results__header">
            <div>
              <p>تصفح أحدث الإعلانات</p>
              <h2>{category.name}</h2>
              <small>{results.length} إعلان</small>
            </div>
            <label>
              ترتيب حسب
              <select value={sort} onChange={(event) => setSort(event.target.value as "latest" | "price_asc" | "price_desc")}><option value="latest">&#x627;&#x644;&#x623;&#x62d;&#x62f;&#x62b;</option><option value="price_asc">&#x627;&#x644;&#x633;&#x639;&#x631;: &#x627;&#x644;&#x623;&#x642;&#x644; &#x623;&#x648;&#x644;&#x64b;&#x627;</option><option value="price_desc">&#x627;&#x644;&#x633;&#x639;&#x631;: &#x627;&#x644;&#x623;&#x639;&#x644;&#x649; &#x623;&#x648;&#x644;&#x64b;&#x627;</option></select>
            </label>
          </header>

          {loadError && <p className="category-api-error" role="alert">{loadError}</p>}
          {loading ? <div className="category-empty"><p>&#x62c;&#x627;&#x631;&#x64a; &#x62a;&#x62d;&#x645;&#x64a;&#x644; &#x627;&#x644;&#x625;&#x639;&#x644;&#x627;&#x646;&#x627;&#x62a;...</p></div> : results.length ? (
            <div className="category-results__list">
              {results.map((item) => {
                const saved = favorites.includes(item.id);
                const gallery = item.images?.length
                  ? item.images.slice(0, 3)
                  : [item.image];
                return (
                  <article className="category-product" key={item.id}>
                    <div
                      className={`category-product__gallery category-product__gallery--${gallery.length}`}
                    >
                      {gallery.map((src, index) => (
                        <Link
                          to={`/listings/${item.id}`}
                          key={`${src}-${index}`}
                          aria-label={`عرض ${item.title}`}
                        >
                          <img src={src} alt={item.title} loading="lazy" />
                        </Link>
                      ))}
                      <button
                        type="button"
                        className="category-product__favorite"
                        aria-label={saved ? "إزالة من المفضلة" : "حفظ الإعلان"}
                        aria-pressed={saved}
                        onClick={() => { void toggleSaved(item.id, saved); }}
                      >
                        <i
                          className={`fa-${saved ? "solid" : "regular"} fa-heart`}
                        />
                      </button>
                      {gallery.length > 1 && (
                        <span className="category-product__photo-count">
                          <i className="fa-solid fa-camera" /> {gallery.length}
                        </span>
                      )}
                    </div>
                    <div className="category-product__details">
                      <div className="category-product__eyebrow">
                        {item.isFeatured && (
                          <span>
                            <i className="fa-solid fa-bolt" /> إعلان مميز
                          </span>
                        )}
                        {item.isVerified && (
                          <span className="category-product__verified">
                            <i className="fa-solid fa-circle-check" /> معلن
                            موثوق
                          </span>
                        )}
                      </div>
                      <Link
                        to={`/listings/${item.id}`}
                        className="category-product__title"
                      >
                        {item.title}
                      </Link>
                      <strong className="category-product__price">
                        {formatPrice(item.price)} <small>ج.م</small>
                      </strong>
                      <p className="category-product__location">
                        <i className="fa-solid fa-location-dot" />{" "}
                        {item.area ? `${item.area}، ` : ""}
                        {item.governorate}
                      </p>
                      <p className="category-product__description">
                        إعلان {item.category} بحالة ممتازة، تواصل مع المعلن
                        لمعرفة المزيد من التفاصيل.
                      </p>
                      <div className="category-product__tags">
                        <span>{item.category}</span>
                        <span>{item.governorate}</span>
                        {item.isVerified && <span>موثّق</span>}
                      </div>
                    </div>
                    <footer className="category-product__actions">
                      <Link to={`/listings/${item.id}`}>
                        <i className="fa-solid fa-tag" /> قدم عرض
                      </Link>
                      <Link to={`/listings/${item.id}`}>
                        <i className="fa-solid fa-phone" /> اتصل
                      </Link>
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="category-empty">
              <i className="fa-regular fa-folder-open" />
              <h3>مفيش إعلانات بالقسم ده لسه</h3>
              <p>
                جرّب تغيّر الفلاتر أو ارجع لاحقًا لمشاهدة الإعلانات الجديدة.
              </p>
            </div>
          )}
        </section>
      </div>
      </main>
    </>
  );
}
