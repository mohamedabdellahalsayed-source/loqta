import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { marketplaceApi, type FooterSettings, type MarketplaceCategory } from '../../services/auth';

type Item = [label: string, href: string];

const QUICK = [
  { icon: 'fa-plus', title: 'أضف إعلانك', text: 'انشر إعلانك بسهولة على لقطة', href: '/post-ad' },
  { icon: 'fa-shield-halved', title: 'نصائح الأمان', text: 'بيع واشتري بأمان', href: '/about#safety' },
  { icon: 'fa-headset', title: 'مركز المساعدة', text: 'إجابات ودعم على البريد', href: 'mailto:support@laqta.com?subject=مركز%20المساعدة' },
];

const COLUMNS: { title: string; links: Item[] }[] = [
  { title: 'المساعدة', links: [['مركز المساعدة', '/about#faq'], ['الأسئلة الشائعة', '/about#faq'], ['كيفية نشر إعلان', '/about#how-to-post'], ['نصائح الأمان', '/about#safety']] },
  { title: 'الشركة', links: [['من نحن', '/about'], ['اتصل بنا', 'mailto:support@laqta.com?subject=تواصل%20مع%20لقطة'], ['فرص العمل', 'mailto:support@laqta.com?subject=فرص%20العمل']] },
  { title: 'قانوني', links: [['سياسة الخصوصية', '/about#privacy'], ['الشروط والأحكام', '/about#terms'], ['ملفات الارتباط', '/about#cookies']] },
];

const TRENDING = ['عربيات مستعملة', 'شقق للإيجار', 'شقق للبيع', 'آيفون', 'لابتوب', 'موتوسيكلات', 'غرف نوم'];
const GOVERNORATES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'أسيوط'];
const PAYMENTS = ['Visa', 'Mastercard', 'ميزة', 'فودافون كاش', 'إنستا باي', 'فوري'];
const COPYRIGHT_YEAR = new Date().getFullYear();
const DEFAULT_SETTINGS: FooterSettings = {
  email: 'support@laqta.com', phone: '', location: 'القاهرة، مصر',
  facebook: '', x: '', whatsapp: '', instagram: '', youtube: '', tiktok: '',
};

export function Footer() {
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [settings, setSettings] = useState<FooterSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    const load = () => {
      marketplaceApi.footerSettings().then((value) => { if (active) setSettings({ ...DEFAULT_SETTINGS, ...value }); }).catch(() => undefined);
    };
    marketplaceApi.categories().then((items) => { if (active) setCategories(items); }).catch(() => { if (active) setCategories([]); });
    load();
    window.addEventListener('laqd:footer-settings-changed', load);
    return () => {
      active = false;
      window.removeEventListener('laqd:footer-settings-changed', load);
    };
  }, []);

  const searchUrl = (query: string) => `/search?q=${encodeURIComponent(query)}`;
  const socialLinks = [
    ['fa-whatsapp', 'واتساب', settings.whatsapp], ['fa-x-twitter', 'إكس', settings.x],
    ['fa-facebook-f', 'فيسبوك', settings.facebook], ['fa-instagram', 'إنستجرام', settings.instagram],
    ['fa-youtube', 'يوتيوب', settings.youtube], ['fa-tiktok', 'تيك توك', settings.tiktok],
  ].filter(([, , href]) => Boolean(href));

  return (
    <footer className="lf" dir="rtl">
      <button type="button" className="lf-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        العودة للأعلى
      </button>

      <div className="lf-quick">
        <div className="lf-wrap lf-quick-grid">
          {QUICK.map((item) => (
            item.href.startsWith('/') ? (
              <Link key={item.href} to={item.href}>
                <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                <span><strong>{item.title}</strong><small>{item.text}</small></span>
              </Link>
            ) : (
              <a key={item.href} href={item.href.startsWith('mailto:') ? `mailto:${settings.email}?subject=مركز%20المساعدة` : item.href}>
                <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                <span><strong>{item.title}</strong><small>{item.text}</small></span>
              </a>
            )
          ))}
        </div>
      </div>

      <div className="lf-wrap lf-main">
        <div>
          <Link to="/" className="lf-logo"><img src="/images/logo.png" alt={BRAND.name.arabic} /></Link>
          <p className="lf-desc">{BRAND.description}</p>
          {settings.email && <a className="lf-contact" href={`mailto:${settings.email}`}>{settings.email}</a>}
          {settings.phone && <a className="lf-contact" href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`} dir="ltr">{settings.phone}</a>}
          {settings.location && <span className="lf-contact">{settings.location}</span>}
        </div>

        <nav aria-label="الأقسام">
          <h4>الأقسام</h4>
          {categories.map((category) => <Link key={category.id} to={`/search?category=${encodeURIComponent(category.slug)}`} className="lf-link">{category.name}</Link>)}
          {!categories.length && <Link to="/listings" className="lf-link">كل الإعلانات</Link>}
        </nav>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h4>{column.title}</h4>
          {column.links.map(([label, href]) => href.startsWith('/') ? <Link key={label} to={href} className="lf-link">{label}</Link> : <a key={label} href={href.replace('support@laqta.com', settings.email)} className="lf-link">{label}</a>)}
          </nav>
        ))}
      </div>

      <div className="lf-wrap">
        <div className="lf-row">
          <h4>الأكثر بحثًا</h4>
          <div className="lf-chips">{TRENDING.map((item) => <Link key={item} to={searchUrl(item)}>{item}</Link>)}</div>
        </div>
        <div className="lf-row">
          <h4>المحافظات</h4>
          <div className="lf-chips">{GOVERNORATES.map((item) => <Link key={item} to={`/search?governorate=${encodeURIComponent(item)}`}>{item}</Link>)}</div>
        </div>
        <div className="lf-row">
          <h4>طرق الدفع</h4>
          <div className="lf-pay">{PAYMENTS.map((payment) => <span key={payment}>{payment}</span>)}</div>
        </div>
      </div>

      <div className="lf-bottom">
        <div className="lf-wrap lf-bottom-in">
          <p>© {COPYRIGHT_YEAR} {BRAND.name.arabic} ({BRAND.name.english}). جميع الحقوق محفوظة.</p>
          <div className="lf-social" aria-label="حسابات لقطة على مواقع التواصل">
            {socialLinks.map(([icon, label, href]) => <a key={icon} href={href} aria-label={label} target="_blank" rel="noreferrer"><i className={`fa-brands ${icon}`} aria-hidden="true" /></a>)}
          </div>
        </div>
      </div>
    </footer>
  );
}
