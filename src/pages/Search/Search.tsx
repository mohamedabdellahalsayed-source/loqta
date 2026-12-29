import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { HeroSection } from "../../components/sections/HeroSection";
import type { BannerSlide } from "../../components/sections/HeroSection";
import {
  apiAssetUrl,
  marketplaceApi,
  type MarketplaceCategory,
  type MarketplaceHome,
} from "../../services/auth";
import type { Listing } from "../../types/listing";
import { toCategory, toListing } from "../../services/marketplace";
import "./Search.css";

type SearchFilters = {
  q: string;
  category: string;
  subcategory: string;
  governorate: string;
  min_price: string;
  max_price: string;
  condition: string;
  brand: string;
  offer_type: string;
  year_from: string;
  year_to: string;
  sort: "latest" | "price_asc" | "price_desc";
};

const emptyFilters: SearchFilters = {
  q: "",
  category: "",
  subcategory: "",
  governorate: "",
  min_price: "",
  max_price: "",
  condition: "",
  brand: "",
  offer_type: "",
  year_from: "",
  year_to: "",
  sort: "latest",
};
const governorates = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الشرقية",
  "الدقهلية",
  "البحيرة",
  "الغربية",
  "المنوفية",
  "أسيوط",
  "سوهاج",
  "الأقصر",
  "أسوان",
];

function getCachedHome(): MarketplaceHome | null {
  try {
    const cached = JSON.parse(
      localStorage.getItem("laqd_home_cache_v1") || "null",
    ) as Partial<MarketplaceHome> | null;
    return cached &&
      Array.isArray(cached.categories) &&
      Array.isArray(cached.banners)
      ? (cached as MarketplaceHome)
      : null;
  } catch {
    return null;
  }
}

function filtersFromParams(params: URLSearchParams): SearchFilters {
  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    subcategory: params.get("subcategory") ?? "",
    governorate: params.get("governorate") ?? "",
    min_price: params.get("min_price") ?? "",
    max_price: params.get("max_price") ?? "",
    condition: params.get("condition") ?? "",
    brand: params.get("brand") ?? "",
    offer_type: params.get("offer_type") ?? "",
    year_from: params.get("year_from") ?? "",
    year_to: params.get("year_to") ?? "",
    sort: (params.get("sort") as SearchFilters["sort"]) || "latest",
  };
}

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramsKey = searchParams.toString();
  const urlFilters = useMemo(
    () => filtersFromParams(new URLSearchParams(paramsKey)),
    [paramsKey],
  );
  const [draft, setDraft] = useState<SearchFilters>(urlFilters);
  const [categories, setCategories] = useState<MarketplaceCategory[]>(
    () => getCachedHome()?.categories ?? [],
  );
  const [banners, setBanners] = useState<BannerSlide[]>(() =>
    (getCachedHome()?.banners ?? []).flatMap((banner) => {
      const image = apiAssetUrl(banner.image);
      return image
        ? [
            {
              id: banner.id,
              image,
              alt: banner.alt,
              href: banner.href || undefined,
            },
          ]
        : [];
    }),
  );
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [results, setResults] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => setDraft(urlFilters), [urlFilters]);

  useEffect(() => {
    let active = true;
    marketplaceApi
      .home()
      .then((home) => {
        if (!active) return;
        setCategories(home.categories);
        setBanners(
          home.banners.flatMap((banner) => {
            const image = apiAssetUrl(banner.image);
            return image
              ? [
                  {
                    id: banner.id,
                    image,
                    alt: banner.alt,
                    href: banner.href || undefined,
                  },
                ]
              : [];
          }),
        );
      })
      .catch(() => {
        if (active && !getCachedHome()) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setSubcategories([]);
    if (!urlFilters.category) return;
    marketplaceApi
      .category(urlFilters.category)
      .then((item) => {
        if (active) setSubcategories(item.subcategories ?? []);
      })
      .catch(() => {
        if (active) setSubcategories([]);
      });
    return () => {
      active = false;
    };
  }, [urlFilters.category]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    marketplaceApi
      .listings({
        q: urlFilters.q.trim() || undefined,
        category: urlFilters.category || undefined,
        subcategory: urlFilters.subcategory || undefined,
        governorate: urlFilters.governorate || undefined,
        min_price: urlFilters.min_price
          ? Number(urlFilters.min_price)
          : undefined,
        max_price: urlFilters.max_price
          ? Number(urlFilters.max_price)
          : undefined,
        condition: urlFilters.condition || undefined,
        brand: urlFilters.brand.trim() || undefined,
        offer_type: urlFilters.offer_type || undefined,
        year_from: urlFilters.year_from
          ? Number(urlFilters.year_from)
          : undefined,
        year_to: urlFilters.year_to ? Number(urlFilters.year_to) : undefined,
        sort: urlFilters.sort,
        per_page: 60,
      })
      .then((page) => {
        if (!active) return;
        setResults(page.map(toListing));
        setTotal(page.length);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setResults([]);
        setTotal(0);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "تعذر تحميل نتائج البحث.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [urlFilters]);

  const categoryName = categories.find(
    (item) => item.slug === urlFilters.category,
  )?.name;
  const isVehicle =
    urlFilters.category === "cars" || urlFilters.category === "vehicles";
  const hasFilters = Boolean(
    urlFilters.category ||
    urlFilters.subcategory ||
    urlFilters.governorate ||
    urlFilters.min_price ||
    urlFilters.max_price ||
    urlFilters.condition ||
    urlFilters.brand ||
    urlFilters.offer_type ||
    urlFilters.year_from ||
    urlFilters.year_to,
  );

  const setField = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K],
  ) => setDraft((current) => ({ ...current, [key]: value }));
  const applyFilters = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    (Object.keys(draft) as (keyof SearchFilters)[]).forEach((key) => {
      const value = draft[key];
      if (value) params.set(key, value);
    });
    setSearchParams(params);
    setFilterOpen(false);
  };
  const clearFilters = () => {
    setDraft({ ...emptyFilters, q: urlFilters.q });
    const params = new URLSearchParams();
    if (urlFilters.q.trim()) params.set("q", urlFilters.q.trim());
    setSearchParams(params);
    setFilterOpen(false);
  };

  return (
    <main className="search-page" dir="rtl">
      <HeroSection
        slides={banners}
        categories={categories.map(toCategory)}
        activeCategory={urlFilters.category || "all"}
      />
      <div className="search-page__mobile-toolbar">
        <span>
          {categoryName || "الإعلانات المتاحة"}
          {!loading && !error ? ` · ${total} إعلان` : ""}
        </span>
        <button
          type="button"
          className="search-page__mobile-filter"
          onClick={() => setFilterOpen(true)}
        >
          <i className="fa-solid fa-sliders" /> الفلاتر{hasFilters && <b />}
        </button>
      </div>

      {filterOpen && (
        <button
          type="button"
          className="search-page__backdrop"
          aria-label="إغلاق الفلاتر"
          onClick={() => setFilterOpen(false)}
        />
      )}
      <div className="search-page__layout">
        <aside
          className={`search-filters${filterOpen ? " is-open" : ""}`}
          aria-label="فلاتر البحث"
        >
          <header>
            <div>
              <i className="fa-solid fa-sliders" />
              <strong>تصفية النتائج</strong>
            </div>
            <button
              type="button"
              className="search-filters__close"
              onClick={() => setFilterOpen(false)}
              aria-label="إغلاق"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </header>
          <form onSubmit={applyFilters}>
            <label className="search-filter">
              <span>ابحث عن</span>
              <input
                type="search"
                value={draft.q}
                onChange={(event) => setField("q", event.target.value)}
                placeholder="اسم المنتج أو كلمة"
              />
            </label>
            <label className="search-filter">
              <span>القسم</span>
              <select
                value={draft.category}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    category: event.target.value,
                    subcategory: "",
                  }))
                }
              >
                <option value="">كل الأقسام</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            {subcategories.length > 0 && (
              <label className="search-filter">
                <span>التصنيف الفرعي</span>
                <select
                  value={draft.subcategory}
                  onChange={(event) =>
                    setField("subcategory", event.target.value)
                  }
                >
                  <option value="">كل التصنيفات</option>
                  {subcategories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="search-filter">
              <span>المحافظة</span>
              <select
                value={draft.governorate}
                onChange={(event) =>
                  setField("governorate", event.target.value)
                }
              >
                <option value="">كل مصر</option>
                {governorates.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <fieldset className="search-filter search-filter--range">
              <legend>السعر بالجنيه</legend>
              <input
                aria-label="أقل سعر"
                type="number"
                min="0"
                value={draft.min_price}
                onChange={(event) => setField("min_price", event.target.value)}
                placeholder="من"
              />
              <input
                aria-label="أعلى سعر"
                type="number"
                min="0"
                value={draft.max_price}
                onChange={(event) => setField("max_price", event.target.value)}
                placeholder="إلى"
              />
            </fieldset>
            {isVehicle && (
              <>
                <label className="search-filter">
                  <span>الماركة</span>
                  <input
                    value={draft.brand}
                    onChange={(event) => setField("brand", event.target.value)}
                    placeholder="مثال: تويوتا"
                  />
                </label>
                <fieldset className="search-filter search-filter--range">
                  <legend>سنة الصنع</legend>
                  <input
                    aria-label="من سنة"
                    type="number"
                    min="1950"
                    max="2100"
                    value={draft.year_from}
                    onChange={(event) =>
                      setField("year_from", event.target.value)
                    }
                    placeholder="من"
                  />
                  <input
                    aria-label="إلى سنة"
                    type="number"
                    min="1950"
                    max="2100"
                    value={draft.year_to}
                    onChange={(event) =>
                      setField("year_to", event.target.value)
                    }
                    placeholder="إلى"
                  />
                </fieldset>
              </>
            )}
            <label className="search-filter">
              <span>الحالة</span>
              <select
                value={draft.condition}
                onChange={(event) => setField("condition", event.target.value)}
              >
                <option value="">كل الحالات</option>
                <option value="جديد">جديد</option>
                <option value="مستعمل">مستعمل</option>
              </select>
            </label>
            <label className="search-filter">
              <span>طريقة البيع</span>
              <select
                value={draft.offer_type}
                onChange={(event) => setField("offer_type", event.target.value)}
              >
                <option value="">الكل</option>
                <option value="كاش">كاش</option>
                <option value="للبدل">للبدل</option>
              </select>
            </label>
            <div className="search-filters__actions">
              <button type="submit">
                <i className="fa-solid fa-check" /> عرض النتائج
              </button>
              <button type="button" onClick={clearFilters}>
                مسح الفلاتر
              </button>
            </div>
          </form>
        </aside>

        <section className="search-results" aria-busy={loading}>
          <header className="search-results__toolbar">
            <div>
              <span>الإعلانات المتاحة</span>
              <strong>
                {loading
                  ? "جارٍ التحميل…"
                  : `${total.toLocaleString("ar-EG")} إعلان`}
              </strong>
            </div>
            <label>
              ترتيب حسب
              <select
                value={draft.sort}
                onChange={(event) => {
                  const sort = event.target.value as SearchFilters["sort"];
                  setField("sort", sort);
                  const params = new URLSearchParams(paramsKey);
                  if (sort === "latest") params.delete("sort");
                  else params.set("sort", sort);
                  setSearchParams(params);
                }}
              >
                <option value="latest">الأحدث</option>
                <option value="price_asc">السعر: الأقل أولاً</option>
                <option value="price_desc">السعر: الأعلى أولاً</option>
              </select>
            </label>
          </header>
          {error ? (
            <div className="search-results__state" role="alert">
              <i className="fa-solid fa-cloud-arrow-down" />
              <h2>تعذر تحميل النتائج</h2>
              <p>{error}</p>
            </div>
          ) : loading && !results.length ? (
            <div className="search-results__state" role="status">
              <i className="fa-solid fa-spinner fa-spin" />
              <p>جاري تحميل الإعلانات…</p>
            </div>
          ) : results.length ? (
            <div className="search-results__list">
              {results.map((item) => (
                <article className="search-result" key={item.id}>
                  <Link
                    className="search-result__image"
                    to={`/listings/${item.id}`}
                  >
                    <img src={item.image} alt={item.title} loading="lazy" />
                    {item.images?.length ? (
                      <span>
                        <i className="fa-regular fa-images" />{" "}
                        {item.images.length.toLocaleString("ar-EG")}
                      </span>
                    ) : null}
                  </Link>
                  <div className="search-result__body">
                    <div className="search-result__eyebrow">
                      <span>
                        <i className="fa-solid fa-layer-group" />{" "}
                        {item.category}
                      </span>
                      {item.subcategory && <span>{item.subcategory}</span>}
                      {item.isFeatured && (
                        <b>
                          <i className="fa-solid fa-bolt" /> مميز
                        </b>
                      )}
                    </div>
                    <Link
                      className="search-result__title"
                      to={`/listings/${item.id}`}
                    >
                      {item.title}
                    </Link>
                    <p className="search-result__location">
                      <i className="fa-solid fa-location-dot" />{" "}
                      {[item.area, item.governorate]
                        .filter(Boolean)
                        .join("، ") || "الموقع غير محدد"}
                    </p>
                    <p className="search-result__description">
                      {item.description ||
                        "تواصل مع المعلن لمعرفة المزيد من تفاصيل المنتج."}
                    </p>
                    <div className="search-result__footer">
                      <strong>
                        {item.price.toLocaleString("ar-EG")}{" "}
                        <small>
                          {item.currency === "EGP" ? "جنيه" : item.currency}
                        </small>
                      </strong>
                      <Link to={`/listings/${item.id}`}>
                        عرض الإعلان <i className="fa-solid fa-arrow-left" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="search-results__state">
              <i className="fa-regular fa-folder-open" />
              <h2>مفيش إعلانات مطابقة</h2>
              <p>غيّر الفلاتر أو امسحها علشان تشوف باقي الإعلانات.</p>
              <button type="button" onClick={clearFilters}>
                مسح الفلاتر
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
