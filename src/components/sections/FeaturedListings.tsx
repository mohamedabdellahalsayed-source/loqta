import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { Listing } from '../../types/listing';
import { getAuthToken, marketplaceApi } from '../../services/auth';

interface FeaturedListingsProps {
  listings: Listing[];
  title?: string;
  categorySlug?: string;
}

export function FeaturedListings({ listings, title = 'إعلانات مميزة', categorySlug }: FeaturedListingsProps) {
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set(listings.filter((item) => item.isFavorite).map((item) => item.id)));
  const [favoritePending, setFavoritePending] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const location = useLocation();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft); // في RTL الـ scrollLeft سالب
    setCanPrev(pos > 4);
    setCanNext(pos + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows, listings.length]);

  // في RTL: التالي = ناحية الشمال (قيمة سالبة)
  const scrollByPage = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: -dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const toggleFavorite = async (id: string) => {
    if (!getAuthToken()) {
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (favoritePending.has(id)) return;
    const nextFavorite = !favorites.has(id);
    setFavoritePending((current) => new Set(current).add(id));
    try {
      const result = await marketplaceApi.toggleFavorite(id, nextFavorite);
      setFavorites((current) => {
        const next = new Set(current);
        if (result.is_favorite) next.add(id);
        else next.delete(id);
        return next;
      });
    } catch {
      // Keep the saved state unchanged if the server rejects the update.
    } finally {
      setFavoritePending((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };

  const formatPrice = (p: number) => p.toLocaleString('ar-EG');
  const formatCurrency = (c: string) => (c === 'EGP' ? 'ج.م' : c);

  if (listings.length === 0) return null;

  return (
    <section className="fl" dir="rtl">
      <div className="fl__header">
        <h2 className="fl__title">{title}</h2>
        <Link to={categorySlug ? `/search?category=${encodeURIComponent(categorySlug)}` : '/listings'} className="fl__see-all">
          مشاهدة الكل
          <i className="fa-solid fa-arrow-left"></i>
        </Link>
      </div>

      <div className="fl__wrap">
        <button
          type="button"
          className="fl__arrow fl__arrow--prev"
          onClick={() => scrollByPage(-1)}
          disabled={!canPrev}
          aria-label="السابق"
        >
          <i className="fa-solid fa-chevron-right"></i>
        </button>

        <div className="fl__scroller" ref={scrollerRef} onScroll={updateArrows}>
          {listings.map((l) => {
            const fav = favorites.has(l.id);
            return (
              <article key={l.id} className="fl-card">
                <Link to={`/listings/${l.id}`} className="fl-card__link">
                  <div className="fl-card__media">
                    <div className="fl-card__img-wrap">
                      <img src={l.image} alt={l.title} loading="lazy" />
                    </div>
                  </div>

                  <div className="fl-card__body">
                    <div className="fl-card__category" aria-label={`القسم: ${l.category}${l.subcategory ? `، ${l.subcategory}` : ""}`}>
                      <i className="fa-solid fa-layer-group" aria-hidden="true" />
                      <span>{l.category}</span>
                      {l.subcategory && <><i className="fa-solid fa-chevron-left fl-card__category-separator" aria-hidden="true" /><span>{l.subcategory}</span></>}
                    </div>
                    <div className="fl-card__price">
                      <span>{formatPrice(l.price)}</span>
                      <small>{formatCurrency(l.currency)}</small>
                    </div>

                    <h3 className="fl-card__title">{l.title}</h3>

                    <div className="fl-card__meta">
                      <span className="fl-card__location">
                        <i className="fa-solid fa-location-dot"></i>
                        <span className="fl-card__location-text">{l.area}</span>
                      </span>
                      {l.isVerified && (
                        <span className="fl-card__verified">
                          <i className="fa-solid fa-circle-check"></i>
                          موثّق
                        </span>
                      )}
                    </div>
                  </div>
                </Link>

                <button
                  type="button"
                  className={`fl-card__fav${fav ? ' is-active' : ''}`}
                  onClick={() => void toggleFavorite(l.id)}
                  disabled={favoritePending.has(l.id)}
                  aria-pressed={fav}
                  aria-label={fav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                >
                  <i className={`fa-${fav ? 'solid' : 'regular'} fa-heart`}></i>
                </button>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className="fl__arrow fl__arrow--next"
          onClick={() => scrollByPage(1)}
          disabled={!canNext}
          aria-label="التالي"
        >
          <i className="fa-solid fa-chevron-left"></i>
        </button>
      </div>
    </section>
  );
}
