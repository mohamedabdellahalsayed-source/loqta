import { useEffect, useState } from 'react';
import { FeaturedListings } from '../../components/sections/FeaturedListings';
import { marketplaceApi } from '../../services/auth';
import type { Listing } from '../../types/listing';
import { toListing } from '../../services/marketplace';

export function Listings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    marketplaceApi.listings({ per_page: 60 }).then((items) => {
      if (active) setListings(items.map(toListing));
    }).catch((loadError: unknown) => {
      if (!active) return;
      setListings([]);
      setError(loadError instanceof Error ? loadError.message : 'تعذر تحميل الإعلانات.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]);

  return (
    <section dir="rtl" style={{ minHeight: '60vh', padding: '48px clamp(16px, 4vw, 64px)', fontFamily: 'Cairo, sans-serif' }}>
      <h1 style={{ color: '#082B68', marginBottom: 8 }}>كل الإعلانات</h1>
      <p style={{ color: '#667085', marginTop: 0 }}>اكتشف أحدث الإعلانات المتاحة في مصر.</p>
      {loading ? <div style={{ textAlign: 'center', padding: '56px 16px', color: '#667085' }} role="status"><i className="fa-solid fa-spinner fa-spin" /> جارٍ تحميل الإعلانات…</div> : error ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', color: '#667085' }} role="alert"><p>{error}</p><button type="button" onClick={() => setRetry((value) => value + 1)}>إعادة المحاولة</button></div>
      ) : listings.length ? (
        <FeaturedListings listings={listings} title="أحدث الإعلانات" />
      ) : (
        <div style={{ textAlign: 'center', padding: '56px 16px', color: '#667085' }}><h2>مفيش إعلانات منشورة لسه</h2><p>لما يتنشر إعلان جديد هتلاقيه هنا.</p></div>
      )}
    </section>
  );
}
