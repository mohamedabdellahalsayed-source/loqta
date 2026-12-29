import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Category } from '../../types/listing';

export interface BannerSlide {
  id: string;
  image: string;
  alt: string;
  mobileImage?: string;
  href?: string;
}

const AUTOPLAY_MS = 5000;

// الصور في public/images/ وبتتنادى من الجذر
const DEFAULT_SLIDES: BannerSlide[] = [
  { id: '1', image: '/images/banner.png', alt: 'عرض 1' },
  { id: '2', image: '/images/banner2.png', alt: 'عرض 2' },
];

/* ============================ Slider ============================ */
function BannerSlider({ slides }: { slides: BannerSlide[] }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const paused = hovered || focused || userPaused;

  const go = useCallback(
    (i: number) => setIndex(((i % count) + count) % count),
    [count]
  );

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, count, paused, go]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') go(index + 1);
    if (e.key === 'ArrowRight') go(index - 1);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 50) return;
    go(dx > 0 ? index + 1 : index - 1);
  };

  if (!count) return null;

  return (
    <div
      className="hx-banner"
      role="region"
      aria-roledescription="carousel"
      aria-label="العروض"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className="hx-viewport"
        aria-live={paused ? 'polite' : 'off'}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="hx-track" style={{ transform: `translateX(${index * 100}%)` }}>
          {slides.map((slide, i) => {
            const active = i === index;
            const picture = (
              <picture>
                {slide.mobileImage && (
                  <source media="(max-width: 640px)" srcSet={slide.mobileImage} />
                )}
                <img
                  className="hx-image"
                  src={slide.image}
                  alt={slide.alt}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  draggable={false}
                />
              </picture>
            );
            return (
              <div
                key={slide.id}
                className="hx-slide"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} من ${count}`}
                aria-hidden={!active}
              >
                {slide.href ? (
                  <a href={slide.href} className="hx-image-link" tabIndex={active ? 0 : -1}>
                    {picture}
                  </a>
                ) : (
                  picture
                )}
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            className="hx-nav hx-nav--prev"
            onClick={() => go(index - 1)}
            aria-label="السابق"
          >
            <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            className="hx-nav hx-nav--next"
            onClick={() => go(index + 1)}
            aria-label="التالي"
          >
            <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
          </button>

          <div className="hx-controls">
            <button
              type="button"
              className="hx-play"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? 'تشغيل السلايدر' : 'إيقاف السلايدر مؤقتاً'}
            >
              <i
                className={`fa-solid ${userPaused ? 'fa-play' : 'fa-pause'}`}
                aria-hidden="true"
              ></i>
            </button>
            <div className="hx-dots">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`hx-dot ${i === index ? 'hx-dot--active' : ''}`}
                  onClick={() => go(i)}
                  aria-label={`الانتقال إلى الصورة ${i + 1}`}
                  aria-current={i === index}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ============================ Hero ============================ */
interface HeroSectionProps {
  slides?: BannerSlide[];
  activeCategory?: string;
  categories?: Category[];
}

export function HeroSection({ slides = DEFAULT_SLIDES, activeCategory = 'all', categories = [] }: HeroSectionProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(activeCategory);
  const listRef = useRef<HTMLDivElement>(null);

  const quickCategories = categories.slice(0, 8);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    navigate(`/search${params.size ? `?${params.toString()}` : ''}`);
  };

  const categorySearchUrl = (slug: string) => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    params.set('category', slug);
    return `/search?${params.toString()}`;
  };

  const scrollList = (direction: 'prev' | 'next') => {
    listRef.current?.scrollBy({
      left: direction === 'prev' ? 320 : -320,
      behavior: 'smooth',
    });
  };

  return (
    <section className="hx" dir="rtl">
      <BannerSlider slides={slides} />

      <div className="hx-panel">
        {/* ---------- البحث ---------- */}
        <form className="hx-search" onSubmit={handleSearch} role="search">
          <button type="submit" className="hx-search__btn">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <span>بحث</span>
          </button>
          <input
            type="text"
            className="hx-search__input"
            placeholder="ابحث عن سيارة أو عقار أو منتج"
            aria-label="ابحث عن إعلان"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <i className="fa-solid fa-magnifying-glass hx-search__icon" aria-hidden="true"></i>
        </form>

        {/* ---------- الأقسام ---------- */}
        <div className="hx-cats">
          <button
            type="button"
            className="hx-cats__arrow"
            onClick={() => scrollList('prev')}
            aria-label="السابق"
          >
            <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          </button>

          <div className="hx-cats__list" ref={listRef}>
            <Link
              to="/"
              className={`hx-cats__item ${
                selectedCategory === 'all' ? 'hx-cats__item--active' : ''
              }`}
              onClick={() => setSelectedCategory('all')}
            >
              <i className="fa-solid fa-table-cells-large hx-cats__icon" aria-hidden="true"></i>
              <span className="hx-cats__name">الرئيسية</span>
            </Link>

            {quickCategories.map((category) => (
              <Link
                key={category.id}
                to={categorySearchUrl(category.slug)}
                className={`hx-cats__item ${
                  selectedCategory === category.slug ? 'hx-cats__item--active' : ''
                }`}
                onClick={() => setSelectedCategory(category.slug)}
              >
                <i className={`fa-solid ${category.icon} hx-cats__icon`} aria-hidden="true"></i>
                <span className="hx-cats__name">{category.name}</span>
              </Link>
            ))}
          </div>

          <button
            type="button"
            className="hx-cats__arrow"
            onClick={() => scrollList('next')}
            aria-label="التالي"
          >
            <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </section>
  );
}
