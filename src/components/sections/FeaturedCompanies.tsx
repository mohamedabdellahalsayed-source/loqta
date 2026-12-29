import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MarketplaceCompany } from '../../services/auth';
import { apiAssetUrl } from '../../services/auth';

interface FeaturedCompaniesProps {
  companies: MarketplaceCompany[];
  title?: string;
}

export function FeaturedCompanies({ companies, title = 'الشركات المميزة' }: FeaturedCompaniesProps) {
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    setCanPrev(pos > 4);
    setCanNext(pos + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [updateArrows, companies.length]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: -dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (!companies.length) return null;

  return (
    <section className="featured-companies" dir="rtl">
      <div className="featured-companies__container">
        <div className="featured-companies__header">
          <h2 className="featured-companies__title">{title}</h2>
          <div className="featured-companies__controls">
            <button type="button" className="featured-companies__arrow" onClick={() => scrollByPage(-1)} disabled={!canPrev} aria-label="السابق">
              <i className="fa-solid fa-chevron-right" />
            </button>
            <button type="button" className="featured-companies__arrow" onClick={() => scrollByPage(1)} disabled={!canNext} aria-label="التالي">
              <i className="fa-solid fa-chevron-left" />
            </button>
          </div>
        </div>
        <div className="featured-companies__slider">
          <div className="featured-companies__track" ref={trackRef} onScroll={updateArrows}>
            {companies.map((company) => (
              <Link key={company.id} to={`/search?q=${encodeURIComponent(company.name)}`} className="featured-companies__card">
                <div className="featured-companies__logo">
                  {apiAssetUrl(company.logo) ? <img src={apiAssetUrl(company.logo) ?? undefined} alt={company.name} loading="lazy" /> : <span aria-hidden="true">{company.name.trim().charAt(0)}</span>}
                  {company.verified && <span className="featured-companies__verified"><i className="fa-solid fa-circle-check" /></span>}
                </div>
                <div className="featured-companies__info">
                  <h3 className="featured-companies__name">{company.name}</h3>
                  <p className="featured-companies__category">{company.category}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
