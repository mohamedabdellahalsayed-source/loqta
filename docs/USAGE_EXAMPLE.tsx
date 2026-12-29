/**
 * أمثلة على استخدام FeaturedListings Component
 */

import { FeaturedListings } from './components/FeaturedListings';
import { featuredRealEstate } from './data/mockData';
import type { Listing } from './types/listing';

// ============= مثال 1: الاستخدام الأساسي =============
export function Example1() {
  return (
    <FeaturedListings 
      listings={featuredRealEstate} 
      title="مميز" 
    />
  );
}

// ============= مثال 2: عنوان مخصص =============
export function Example2() {
  return (
    <FeaturedListings 
      listings={featuredRealEstate} 
      title="أفضل العقارات في مصر" 
    />
  );
}

// ============= مثال 3: بيانات مخصصة =============
export function Example3() {
  const customListings: Listing[] = [
    {
      id: 'custom-1',
      title: 'فيلا فاخرة في القاهرة الجديدة',
      price: 15000000,
      currency: 'EGP',
      image: 'https://example.com/villa.jpg',
      category: 'العقارات',
      categorySlug: 'real-estate',
      governorate: 'القاهرة',
      area: 'القاهرة الجديدة',
      publishedAt: new Date(),
      isFeatured: true,
      isVerified: true,
      isFavorite: false,
    },
    // ... أضف المزيد من العقارات
  ];

  return (
    <FeaturedListings 
      listings={customListings} 
      title="عقارات مخصصة" 
    />
  );
}

// ============= مثال 4: استخدام في صفحة كاملة =============
export function FullPageExample() {
  return (
    <div className="page">
      <header className="header">
        {/* Header content */}
      </header>

      <main>
        {/* Hero Section */}
        
        {/* Featured Listings Section */}
        <FeaturedListings 
          listings={featuredRealEstate} 
          title="مميز" 
        />

        {/* Other sections */}
      </main>

      <footer className="footer">
        {/* Footer content */}
      </footer>
    </div>
  );
}

// ============= مثال 5: أقسام متعددة =============
export function MultipleSectionsExample() {
  const luxuryProperties = featuredRealEstate.filter(p => p.price > 10000000);
  const affordableProperties = featuredRealEstate.filter(p => p.price <= 10000000);

  return (
    <>
      <FeaturedListings 
        listings={luxuryProperties} 
        title="عقارات فاخرة" 
      />

      <FeaturedListings 
        listings={affordableProperties} 
        title="عقارات اقتصادية" 
      />
    </>
  );
}

// ============= مثال 6: مع حالة التحميل =============
export function LoadingStateExample() {
  const [listings, setListings] = React.useState<Listing[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setListings(featuredRealEstate);
      setLoading(false);
    }, 2000);
  }, []);

  if (loading) {
    return <div>جاري التحميل...</div>;
  }

  return (
    <FeaturedListings 
      listings={listings} 
      title="مميز" 
    />
  );
}

// ============= مثال 7: مع فلترة ديناميكية =============
export function FilteredExample() {
  const [filter, setFilter] = React.useState<'all' | 'cairo' | 'giza'>('all');

  const filteredListings = React.useMemo(() => {
    if (filter === 'all') return featuredRealEstate;
    return featuredRealEstate.filter(listing => 
      listing.governorate === (filter === 'cairo' ? 'القاهرة' : 'الجيزة')
    );
  }, [filter]);

  return (
    <div>
      <div className="filter-buttons">
        <button onClick={() => setFilter('all')}>الكل</button>
        <button onClick={() => setFilter('cairo')}>القاهرة</button>
        <button onClick={() => setFilter('giza')}>الجيزة</button>
      </div>

      <FeaturedListings 
        listings={filteredListings} 
        title="العقارات المفلترة" 
      />
    </div>
  );
}

// ============= ملاحظات الاستخدام =============
/**
 * Props المتاحة:
 * 
 * @param listings - مصفوفة من العقارات (Listing[])
 * @param title - عنوان القسم (string) - اختياري، الافتراضي "مميز"
 * 
 * الحد الأدنى: 1 عقار
 * الحد الأقصى الموصى به: 5 عقارات (1 كبير + 4 صغيرة)
 * 
 * التصميم responsive تلقائياً لجميع الشاشات
 */
