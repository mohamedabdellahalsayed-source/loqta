import { useEffect, useState } from 'react';
import { FeaturedCompanies, FeaturedListings, HeroSection } from '../../components';
import { apiAssetUrl, marketplaceApi } from '../../services/auth';
import type { MarketplaceHome } from '../../services/auth';
import type { BannerSlide } from '../../components/sections/HeroSection';
import { toCategory, toListing } from '../../services/marketplace';
import './Home.css';

const HOME_CACHE_KEY = 'laqd_home_cache_v1';

function readHomeCache(): MarketplaceHome | null {
  try {
    const raw = localStorage.getItem(HOME_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as Partial<MarketplaceHome>;
    if (!Array.isArray(cached.categories) || !Array.isArray(cached.banners) || !Array.isArray(cached.featured) || !Array.isArray(cached.latest) || !Array.isArray(cached.companies)) return null;
    return cached as MarketplaceHome;
  } catch {
    return null;
  }
}

export function Home() {
  const [data, setData] = useState<MarketplaceHome | null>(readHomeCache);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    marketplaceApi.home().then((result) => {
      if (!active) return;
      setData(result);
      setError('');
      try { localStorage.setItem(HOME_CACHE_KEY, JSON.stringify(result)); } catch { /* Keep the live response if storage is unavailable. */ }
    }).catch((loadError: unknown) => {
      if (!active) return;
      setError(loadError instanceof Error ? loadError.message : 'تعذر تحميل الصفحة الرئيسية.');
    });
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    const refreshBanners = () => setRetry((value) => value + 1);
    const onStorage = (event: StorageEvent) => {
      if (event.key === "laqd_banners_updated" || event.key === "laqd_categories_updated") refreshBanners();
    };
    window.addEventListener("laqd:banners-changed", refreshBanners);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("laqd:banners-changed", refreshBanners);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const categories = data?.categories.map(toCategory) ?? [];
  const featured = data?.featured.map(toListing) ?? [];
  const latest = data?.latest.map(toListing) ?? [];
  const homeListings = [...new Map([...featured, ...latest].map((listing) => [listing.id, listing])).values()];
  const listingSections = categories
    .map((category) => ({
      category,
      listings: homeListings.filter((listing) => listing.categorySlug === category.slug),
    }))
    .filter((section) => section.listings.length > 0);
  const slides: BannerSlide[] = (data?.banners ?? []).flatMap((banner) => {
    const image = apiAssetUrl(banner.image);
    return image ? [{ id: banner.id, image, alt: banner.alt, href: banner.href || undefined }] : [];
  });

  return (
    <>
      <HeroSection slides={slides.length ? slides : undefined} categories={categories} />
      {error && !data ? (
        <section className="home-api-state" dir="rtl" role="alert">
          <i className="fa-solid fa-cloud-arrow-down" aria-hidden="true" />
          <div><strong>مش قادرين نحمّل محتوى الصفحة دلوقتي</strong><p>{error}</p></div>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>إعادة المحاولة</button>
        </section>
      ) : !data ? (
        <div className="home-api-loading" dir="rtl" role="status"><i className="fa-solid fa-spinner fa-spin" /> جارٍ تحميل أحدث الإعلانات والشركات…</div>
      ) : (
        <>
          {error && <p className="home-api-stale" dir="rtl" role="status">تعذر تحديث المحتوى الآن؛ بنعرض آخر بيانات محمّلة.</p>}
          {listingSections.map(({ category, listings }) => (
            <FeaturedListings key={category.id} listings={listings} title={category.name} categorySlug={category.slug} />
          ))}
          <FeaturedCompanies companies={data.companies} title="الشركات المميزة" />
          {!listingSections.length && !data.companies.length && (
            <div className="home-api-empty" dir="rtl"><i className="fa-regular fa-folder-open" /><h2>لسه مفيش إعلانات منشورة</h2><p>ارجع قريب علشان تشوف أحدث الإعلانات على لقطة.</p></div>
          )}
        </>
      )}
    </>
  );
}
