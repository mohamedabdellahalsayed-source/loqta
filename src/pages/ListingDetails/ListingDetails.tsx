import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiAssetUrl, getAuthToken, marketplaceApi, type MarketplaceListing } from "../../services/auth";
import { toListing } from "../../services/marketplace";
import type { Listing } from "../../types/listing";
import "./ListingDetails.css";

type ListingDetailsData = Listing & {
  description: string;
  seller: MarketplaceListing["seller"];
  sellerAvatar: string | null;
  attributes: NonNullable<MarketplaceListing["attributes"]>;
  whatsapp: boolean;
};

const formatDate = (date: Date) =>
  Number.isNaN(date.getTime())
    ? "غير محدد"
    : new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(date);
const formatPrice = (item: Listing) => item.price.toLocaleString("ar-EG");
const unit = (item: Listing) => (item.currency === "EGP" ? "جنيه" : item.currency);

export function ListingDetails() {
  const { id = "" } = useParams<{ id: string }>();
  return <Details key={id} id={id} />;
}

function Details({ id }: { id: string }) {
  const [listing, setListing] = useState<ListingDetailsData | null>(null);
  const [listingLoading, setListingLoading] = useState(true);
  const [listingError, setListingError] = useState("");
  const [retry, setRetry] = useState(0);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [favorite, setFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [hint, setHint] = useState("");
  const [copied, setCopied] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerSent, setOfferSent] = useState(false);
  const [offerError, setOfferError] = useState("");
  const [offerBusy, setOfferBusy] = useState(false);
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const zoom = useRef<HTMLDialogElement>(null);
  const offerDialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    setListingLoading(true);
    setListingError("");
    setIndex(0);
    marketplaceApi.listing(id).then(async (item) => {
      if (!active) return;
      const mapped = toListing(item);
      setListing({ ...mapped, description: item.description?.trim() || "لا يوجد وصف مضاف لهذا الإعلان.", seller: item.seller ?? null, sellerAvatar: apiAssetUrl(item.seller?.avatar_url), attributes: item.attributes ?? {}, whatsapp: Boolean(item.whatsapp) });
      if (getAuthToken()) {
        try {
          const favorites = await marketplaceApi.favoriteListings(id);
          if (active) setFavorite(favorites.some((favoriteItem) => favoriteItem.id === id));
        } catch {
          if (active) setFavorite(false);
        }
      } else {
        setFavorite(false);
      }
      if (item.categorySlug) {
        try {
          const items = await marketplaceApi.listings({ category: item.categorySlug, per_page: 12 });
          if (active) setSimilar(items.map(toListing).filter((candidate) => candidate.id !== id).slice(0, 8));
        } catch {
          if (active) setSimilar([]);
        }
      } else if (active) setSimilar([]);
    }).catch((loadError: unknown) => {
      if (!active) return;
      setListing(null);
      setListingError(loadError instanceof Error ? loadError.message : "تعذر تحميل الإعلان.");
    }).finally(() => { if (active) setListingLoading(false); });
    return () => { active = false; };
  }, [id, retry]);

  if (listingLoading && !listing) {
    return <main className="ld ld--missing" dir="rtl" role="status"><h1><i className="fa-solid fa-spinner fa-spin" /> جارٍ تحميل الإعلان…</h1></main>;
  }
  if (!listing) {
    return (
      <main className="ld ld--missing" dir="rtl">
        <h1>الإعلان غير متاح</h1>
        <p>{listingError || "يمكن أن يكون الإعلان حُذف أو لم يعد منشورًا."}</p>
        <button className="ld__cta" type="button" onClick={() => setRetry((value) => value + 1)}>إعادة المحاولة</button>
        <Link className="ld__cta" to="/">العودة للرئيسية</Link>
      </main>
    );
  }

  const images = listing.images?.length ? listing.images : [listing.image];
  const photo = images[index] ?? images[0];
  const move = (step: number) => setIndex((current) => (current + step + images.length) % images.length);
  const slide = (direction: 1 | -1) =>
    track.current?.scrollBy({ left: direction * (track.current.clientWidth * 0.8), behavior: "smooth" });
  const place = [listing.area, listing.governorate].filter(Boolean).join("، ") || "الموقع غير محدد";
  const attributeLabels: Record<string, string> = {
    brand: "الماركة", model: "الموديل", year: "سنة الصنع", km: "الكيلومترات",
    type: "النوع", area: "المساحة", rooms: "عدد الغرف", bathrooms: "عدد الحمامات",
    floor: "الدور", finish: "التشطيب", color: "اللون", storage: "السعة التخزينية",
    warranty: "الضمان", serviceType: "نوع الخدمة", availability: "مواعيد التوفر",
    coverage: "نطاق الخدمة", jobTitle: "المسمى الوظيفي", experience: "سنوات الخبرة",
    salary: "الراتب", workplace: "مكان العمل", age: "العمر المناسب", specs: "المواصفات",
    condition: "الحالة", gender: "الفئة", size: "المقاس", material: "الخامة",
    dimensions: "الأبعاد", pieces: "عدد القطع", engine: "سعة المحرك", fuel: "الوقود",
    transmission: "ناقل الحركة", body: "نوع الهيكل",
  };
  const facts = [
    ["fa-layer-group", "القسم", listing.category],
    ...(listing.subcategory ? [["fa-tags", "التصنيف الفرعي", listing.subcategory]] : []),
    ["fa-map", "المحافظة", listing.governorate || "غير محدد"],
    ["fa-location-dot", "المنطقة", listing.area || "غير محددة"],
    ["fa-calendar", "تاريخ النشر", formatDate(listing.publishedAt)],
    ["fa-hashtag", "رقم الإعلان", listing.id],
    ["fa-circle-check", "الحالة", "متاح"],
    ...Object.entries(listing.attributes)
      .filter(([key, value]) => Boolean(attributeLabels[key]) && value !== null && String(value).trim() !== "")
      .map(([key, value]) => ["fa-list-check", attributeLabels[key], String(value)]),
  ];

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: listing.title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      setCopied(false);
    }
  };

  const requireLogin = (message: string) => {
    setHint(message);
    navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
  };

  const toggleFavorite = async () => {
    if (!getAuthToken()) return requireLogin("سجّل الدخول لحفظ الإعلان.");
    if (favoriteBusy) return;
    setFavoriteBusy(true);
    setHint("");
    try {
      const result = await marketplaceApi.toggleFavorite(listing.id, !favorite);
      setFavorite(result.is_favorite);
    } catch (favoriteError) {
      setHint(favoriteError instanceof Error ? favoriteError.message : "تعذر تحديث المفضلة.");
    } finally {
      setFavoriteBusy(false);
    }
  };

  const openOffer = () => {
    if (!getAuthToken()) return requireLogin("سجّل الدخول لتقديم عرض على الإعلان.");
    setOfferSent(false);
    setOfferError("");
    offerDialog.current?.showModal();
  };

  const submitOffer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(offerAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setOfferError("اكتب مبلغ عرض صحيح.");
      return;
    }
    setOfferBusy(true);
    setOfferError("");
    try {
      await marketplaceApi.submitOffer(listing.id, amount);
      setOfferSent(true);
    } catch (submitError) {
      setOfferError(submitError instanceof Error ? submitError.message : "تعذر إرسال العرض.");
    } finally {
      setOfferBusy(false);
    }
  };

  const sellerName = listing.seller?.name || "معلن على لقطة";
  const sellerPhone = listing.whatsapp ? listing.seller?.phone : null;
  const whatsappNumber = sellerPhone?.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "20") || "";
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`مرحبًا، أستفسر عن إعلان: ${listing.title} - ${window.location.href}`)}`
    : null;
  const loginHint = hint && <p className="ld__hint" role="status">{hint}</p>;

  return (
    <main className="ld" dir="rtl">
      <nav className="ld__crumbs" aria-label="مسار الصفحة">
        <Link to="/">الرئيسية</Link>
        <i className="fa-solid fa-chevron-left" />
        <Link to={`/search?category=${encodeURIComponent(listing.categorySlug)}`}>{listing.category}</Link>
        <i className="fa-solid fa-chevron-left" />
        <span>{listing.title}</span>
      </nav>

      <div className="ld__layout">
        <div className="ld__main">
          <section className="ld__card ld__gallery">
            <div className="ld__stage">
              <button type="button" className="ld__photo" onClick={() => zoom.current?.showModal()} aria-label="تكبير الصورة">
                <img src={photo} alt={listing.title} />
              </button>
              {listing.isFeatured && <span className="ld__featured"><i className="fa-solid fa-bolt" /> إعلان مميز</span>}
              {images.length > 1 && <>
                <button type="button" className="ld__round ld__prev" onClick={() => move(-1)} aria-label="الصورة السابقة"><i className="fa-solid fa-chevron-right" /></button>
                <button type="button" className="ld__round ld__next" onClick={() => move(1)} aria-label="الصورة التالية"><i className="fa-solid fa-chevron-left" /></button>
                <span className="ld__count" dir="ltr">{index + 1} / {images.length}</span>
              </>}
            </div>
            {images.length > 1 && <div className="ld__thumbs">
              {images.map((src, imageIndex) => (
                <button type="button" key={`${src}-${imageIndex}`} aria-current={imageIndex === index} aria-label={`عرض الصورة ${imageIndex + 1}`} onClick={() => setIndex(imageIndex)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>}
          </section>

          <section className="ld__card">
            <h2>تفاصيل الإعلان</h2>
            <dl className="ld__facts">
              {facts.map(([icon, label, value]) => (
                <div key={label}>
                  <i className={`fa-solid ${icon}`} />
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="ld__card">
            <h2>الوصف</h2>
            <p className="ld__description">{listing.description}</p>
          </section>
        </div>

        <aside className="ld__side">
          <div className="ld__card">
            <div className="ld__side-gallery">
              <button type="button" className="ld__side-photo" onClick={() => zoom.current?.showModal()} aria-label="عرض صورة الإعلان كاملة">
                <img src={photo} alt={listing.title} />
                {images.length > 1 && <span><i className="fa-regular fa-images" /> {images.length.toLocaleString("ar-EG")} صور</span>}
              </button>
              {images.length > 1 && (
                <div className="ld__side-thumbs" aria-label="صور الإعلان">
                  {images.map((src, imageIndex) => (
                    <button type="button" key={`${src}-side-${imageIndex}`} aria-current={imageIndex === index} aria-label={`عرض الصورة ${imageIndex + 1}`} onClick={() => setIndex(imageIndex)}>
                      <img src={src} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="ld__seller">
              <span className="ld__seller-avatar" aria-hidden="true">
                {listing.sellerAvatar ? <img src={listing.sellerAvatar} alt="" /> : sellerName.trim().charAt(0) || "م"}
              </span>
              {listing.seller?.id ? (
                <Link to={`/profile/${listing.seller.id}`} className="ld__seller-copy">
                  <strong>{sellerName}</strong>
                  <small>صاحب الإعلان · عضو على لقطة</small>
                </Link>
              ) : (
                <div className="ld__seller-copy"><strong>{sellerName}</strong><small>صاحب الإعلان</small></div>
              )}
              <span className="ld__seller-badge"><i className={`fa-solid ${listing.isVerified ? "fa-circle-check" : "fa-user"}`} /> {listing.isVerified ? "موثّق" : "معلن"}</span>
            </div>
            <h1>{listing.title}</h1>
            <p className="ld__place"><i className="fa-solid fa-location-dot" /> {place}</p>
            <div className="ld__price">{formatPrice(listing)} <small>{unit(listing)}</small></div>
            {whatsappHref ? <a href={whatsappHref} className="ld__cta ld__cta--whatsapp" target="_blank" rel="noreferrer"><i className="fa-brands fa-whatsapp" /> تواصل مع المعلن عبر واتساب</a> : listing.seller?.id ? <Link to={`/profile/${listing.seller.id}`} className="ld__cta"><i className="fa-regular fa-comments" /> عرض ملف المعلن</Link> : <button type="button" className="ld__cta" onClick={() => setHint("المعلن لم يضف وسيلة تواصل لهذا الإعلان.")}><i className="fa-regular fa-comments" /> تواصل مع المعلن</button>}
            <button type="button" className="ld__offer-cta" onClick={openOffer}><i className="fa-solid fa-tag" /> تقديم عرض</button>
            {loginHint}
            <div className="ld__actions">
              <button type="button" aria-pressed={favorite} disabled={favoriteBusy} onClick={() => void toggleFavorite()}>
                <i className={`fa-${favorite ? "solid" : "regular"} fa-heart`} /> {favoriteBusy ? "جارٍ الحفظ" : favorite ? "محفوظ" : "حفظ"}
              </button>
              <button type="button" onClick={() => void share()}><i className="fa-solid fa-share-nodes" /> {copied ? "تم النسخ" : "مشاركة"}</button>
            </div>
          </div>
          <div className="ld__card ld__safety">
            <h2><i className="fa-solid fa-shield-halved" /> تعامل بأمان</h2>
            <ul><li>قابل البائع في مكان عام.</li><li>عاين المنتج كويس قبل الدفع.</li><li>ما تحوّلش أي مبلغ مقدمًا.</li></ul>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="ld__similar">
          <header>
            <h2>إعلانات ممكن تعجبك</h2>
            <Link to={`/search?category=${encodeURIComponent(listing.categorySlug)}`}>عرض الكل</Link>
            <button type="button" className="ld__round" onClick={() => slide(1)} aria-label="السابق"><i className="fa-solid fa-arrow-right" /></button>
            <button type="button" className="ld__round" onClick={() => slide(-1)} aria-label="التالي"><i className="fa-solid fa-arrow-left" /></button>
          </header>
          <div className="ld__track" ref={track}>
            {similar.map((item) => (
              <Link key={item.id} to={`/listings/${item.id}`}>
                <img src={item.image} alt={item.title} loading="lazy" />
                <strong>{formatPrice(item)} {unit(item)}</strong>
                <span>{item.title}</span>
                <small>{item.governorate}</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="ld__bar">
        {loginHint}
        <strong>{formatPrice(listing)} {unit(listing)}</strong>
        {listing.seller?.id && <Link to={`/profile/${listing.seller.id}`} className="ld__cta">عرض ملف المعلن</Link>}
        <button type="button" className="ld__offer-cta" onClick={openOffer}>تقديم عرض</button>
      </div>

      <dialog ref={offerDialog} className="ld__offer" aria-labelledby="ld-offer-title" onClick={(event) => { if (event.target === offerDialog.current) offerDialog.current?.close(); }}>
        <button type="button" className="ld__offer-close" onClick={() => offerDialog.current?.close()} aria-label="إغلاق"><i className="fa-solid fa-xmark" /></button>
        {offerSent ? (
          <div className="ld__offer-success" role="status">
            <i className="fa-solid fa-circle-check" />
            <h2 id="ld-offer-title">تم إرسال عرضك</h2>
            <p>تم تسجيل عرضك بقيمة {Number(offerAmount).toLocaleString("ar-EG")} {unit(listing)}، ويمكنك متابعة حالته من حسابك.</p>
            <button type="button" className="ld__offer-submit" onClick={() => offerDialog.current?.close()}>حسنًا</button>
          </div>
        ) : (
          <form onSubmit={(event) => void submitOffer(event)}>
            <h2 id="ld-offer-title">تقديم عرض</h2>
            <p className="ld__offer-listing">{listing.title}</p>
            <label className="ld__offer-field">
              <span>قيمة العرض</span>
              <span className="ld__offer-input-wrap">
                <input autoFocus type="number" min="1" step="1" required value={offerAmount} onChange={(event) => setOfferAmount(event.target.value)} placeholder="0" aria-label={`قيمة العرض بـ ${unit(listing)}`} />
                <span>{unit(listing)}</span>
              </span>
            </label>
            <p className="ld__offer-price">السعر المعلن: {formatPrice(listing)} {unit(listing)}</p>
            {offerError && <p className="ld__hint" role="alert">{offerError}</p>}
            <button type="submit" className="ld__offer-submit" disabled={offerBusy}>{offerBusy ? "جارٍ إرسال العرض…" : "إرسال العرض"}</button>
          </form>
        )}
      </dialog>

      <dialog ref={zoom} className="ld__zoom" onClick={() => zoom.current?.close()}>
        <img src={photo} alt={listing.title} />
        <button type="button" className="ld__round" aria-label="إغلاق"><i className="fa-solid fa-xmark" /></button>
      </dialog>
    </main>
  );
}
