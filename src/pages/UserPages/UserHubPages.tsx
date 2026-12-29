import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import WalletSection from "./UserPages";
import {
  apiAssetUrl,
  getAuthToken,
  getAuthUser,
  marketplaceApi,
  notificationsApi,
  type AccountNotification,
  type MarketplaceCategory,
  type MarketplaceListing,
  type MarketplaceOffer,
} from "../../services/auth";
import "./UserPages.css";

const price = (value: number) => value.toLocaleString("ar-EG");
const listingStatusLabels: Record<string, string> = {
  active: "نشط",
  pending: "بانتظار المراجعة",
  awaiting_payment: "بانتظار الدفع",
  rejected: "مرفوض",
};

function UserPageFrame({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}) {
  const currentUser = getAuthUser();
  const profileHref = currentUser ? `/profile/${currentUser.id}` : "/login";
  return (
    <main className={`user-page ${className}`} dir="rtl">
      <div className="user-page__inner">
        <nav className="user-page__crumbs">
          <Link to="/">الرئيسية</Link>
          <i className="fa-solid fa-chevron-left" />
          <span>{title}</span>
        </nav>
        <header className="user-page__heading">
          <div>
            <span>حسابي</span>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <Link to={profileHref}>
            <i className="fa-solid fa-arrow-right" /> الملف الشخصي
          </Link>
        </header>
        {children}
      </div>
    </main>
  );
}

function Cards({
  items,
  empty,
  onRemove,
  onEdit,
  onDelete,
  showStatus = false,
}: {
  items: MarketplaceListing[];
  empty: string;
  onRemove?: (id: string) => void;
  onEdit?: (item: MarketplaceListing) => void;
  onDelete?: (item: MarketplaceListing) => void;
  showStatus?: boolean;
}) {
  if (!items.length)
    return (
      <div className="user-empty">
        <i className="fa-regular fa-folder-open" />
        <h2>{empty}</h2>
        <p>الإعلانات هتظهر هنا لما تتوفر.</p>
      </div>
    );
  return (
    <div className="user-listing-grid">
      {items.map((item) => {
        const imageUrl = apiAssetUrl(item.image);
        const content = (
          <>
            <div className="user-listing-card__image">
              {imageUrl ? (
                <img src={imageUrl} alt={item.title} loading="lazy" />
              ) : (
                <div className="user-listing-card__no-image">
                  <i className="fa-regular fa-image" />
                </div>
              )}
              {item.isFeatured && (
                <span>
                  <i className="fa-solid fa-bolt" /> مميز
                </span>
              )}
            </div>
            <div className="user-listing-card__body">
              <small>{item.category || "إعلان"}</small>
              <h3>{item.title}</h3>
              <strong>
                {price(item.price)} <small>ج.م</small>
              </strong>
              {showStatus && "status" in item && item.status && (
                <small className={`my-ad-status is-${item.status}`}>
                  {listingStatusLabels[item.status] ?? item.status}
                </small>
              )}
              <p>
                <i className="fa-solid fa-location-dot" />{" "}
                {item.area ? `${item.area}، ` : ""}
                {item.governorate || "مصر"}
              </p>
            </div>
          </>
        );
        return onRemove ? (
          <article className="user-listing-card user-listing-card--removable" key={item.id}>
            <Link to={"/listings/" + item.id}>{content}</Link>
            <button type="button" className="user-listing-card__remove" aria-label={"Remove " + item.title + " from favorites"} onClick={() => onRemove(item.id)}><i className="fa-solid fa-heart-crack" /></button>
          </article>
        ) : onEdit || onDelete ? (
          <article className="user-listing-card user-listing-card--removable" key={item.id}>
            <Link to={"/listings/" + item.id}>{content}</Link>
            <div className="my-ad-actions">
              {onEdit && <button type="button" onClick={() => onEdit(item)} aria-label={"Edit " + item.title}><i className="fa-solid fa-pen" /> تعديل</button>}
              {onDelete && <button type="button" onClick={() => onDelete(item)} aria-label={"Delete " + item.title}><i className="fa-solid fa-trash" /> حذف</button>}
            </div>
          </article>
        ) : (
          <Link className="user-listing-card" to={"/listings/" + item.id} key={item.id}>{content}</Link>
        );
      })}
    </div>
  );
}

export function WalletPage() {
  return (
    <UserPageFrame
      title="المحفظة"
      subtitle="تابع رصيدك وسجل المعاملات في حسابك."
      className="user-page--wallet"
    >
      <WalletSection />
    </UserPageFrame>
  );
}

export function BrowsePage() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("all");
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [results, setResults] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    void marketplaceApi
      .categories()
      .then((items) => {
        if (current) setCategories(items);
      })
      .catch((cause: unknown) => {
        if (current)
          setError(
            cause instanceof Error ? cause.message : "تعذر تحميل التصنيفات.",
          );
      });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    void marketplaceApi
      .listings({
        q: search || undefined,
        category: selected === "all" ? undefined : selected,
        per_page: 60,
      })
      .then((items) => {
        if (current) setResults(items);
      })
      .catch((cause: unknown) => {
        if (current) {
          setResults([]);
          setError(
            cause instanceof Error ? cause.message : "تعذر تحميل الإعلانات.",
          );
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [search, selected]);

  return (
    <UserPageFrame
      title="التصفح"
      subtitle="اكتشف أحدث الإعلانات وابحث عن اللي يناسبك."
    >
      <form
        className="browse-search"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(query.trim());
        }}
      >
        <i className="fa-solid fa-magnifying-glass" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="بتدور على إيه؟ اكتب اسم المنتج أو القسم"
        />
        <button type="submit">بحث</button>
      </form>
      <nav className="browse-categories" aria-label="التصنيفات">
        <button
          type="button"
          className={selected === "all" ? "is-active" : ""}
          aria-pressed={selected === "all"}
          onClick={() => setSelected("all")}
        >
          الكل
        </button>
        {categories.map((item) => (
          <button
            type="button"
            key={item.id}
            className={selected === item.slug ? "is-active" : ""}
            aria-pressed={selected === item.slug}
            onClick={() => setSelected(item.slug)}
          >
            <i className={`fa-solid ${item.icon || "fa-tag"}`} /> {item.name}
          </button>
        ))}
      </nav>
      <section className="user-panel" aria-busy={loading}>
        <header className="user-panel__heading">
          <div>
            <span>لقطة مختارة</span>
            <h2>{search ? `نتائج البحث عن «${search}»` : "أحدث الإعلانات"}</h2>
          </div>
          <small>{loading ? "جارٍ التحميل…" : `${results.length} إعلان`}</small>
        </header>
        {error && (
          <p className="favorites-error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="user-empty">
            <p>جارٍ تحميل الإعلانات…</p>
          </div>
        ) : (
          <Cards items={results} empty="مفيش نتائج مطابقة" />
        )}
      </section>
    </UserPageFrame>
  );
}

export function MyAdsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<
    "all" | "active" | "pending" | "awaiting_payment" | "rejected"
  >("all");
  const [items, setItems] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<MarketplaceListing | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  useEffect(() => {
    if (!getAuthToken()) {
      navigate("/login", { replace: true, state: { from: "/my-ads" } });
      return;
    }
    void marketplaceApi
      .myListings()
      .then(setItems)
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error ? cause.message : "تعذر تحميل إعلاناتك.",
        );
      })
      .finally(() => setLoading(false));
  }, [navigate]);
  function beginEdit(item: MarketplaceListing) {
    setEditing(item); setEditTitle(item.title); setEditDescription(item.description || ""); setEditPrice(String(item.price)); setError("");
  }
  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!editing) return;
    setSavingEdit(true); setError("");
    try { await marketplaceApi.updateListing(editing.id, { title: editTitle.trim(), description: editDescription.trim(), price: Number(editPrice) }); setItems(await marketplaceApi.myListings()); setEditing(null); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تنفيذ الطلب."); }
    finally { setSavingEdit(false); }
  }
  async function deleteAd(item: MarketplaceListing) {
    if (!window.confirm("حذف الإعلان نهائيًا؟")) return;
    setError("");
    try { await marketplaceApi.deleteListing(item.id); setItems((current) => current.filter((entry) => entry.id !== item.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تنفيذ الطلب."); }
  }
  const active = items.filter((item) => item.status === "active");
  const pending = items.filter((item) => item.status === "pending");
  const awaitingPayment = items.filter(
    (item) => item.status === "awaiting_payment",
  );
  const rejected = items.filter((item) => item.status === "rejected");
  const ads =
    tab === "active"
      ? active
      : tab === "pending"
        ? pending
        : tab === "awaiting_payment"
          ? awaitingPayment
          : tab === "rejected"
            ? rejected
            : items;
  return (
    <UserPageFrame
      title="إعلاناتي"
      subtitle="إدارة ومتابعة الإعلانات التي نشرتها."
    >
      <nav className="my-ads-tabs">
        <button
          type="button"
          className={tab === "all" ? "is-active" : ""}
          aria-pressed={tab === "all"}
          onClick={() => setTab("all")}
        >
          كل الإعلانات <b>{items.length}</b>
        </button>
        <button
          type="button"
          className={tab === "active" ? "is-active" : ""}
          aria-pressed={tab === "active"}
          onClick={() => setTab("active")}
        >
          نشطة <b>{active.length}</b>
        </button>
        <button
          type="button"
          className={tab === "pending" ? "is-active" : ""}
          aria-pressed={tab === "pending"}
          onClick={() => setTab("pending")}
        >
          بانتظار المراجعة <b>{pending.length}</b>
        </button>
        <button
          type="button"
          className={tab === "awaiting_payment" ? "is-active" : ""}
          aria-pressed={tab === "awaiting_payment"}
          onClick={() => setTab("awaiting_payment")}
        >
          بانتظار الدفع <b>{awaitingPayment.length}</b>
        </button>
        <button
          type="button"
          className={tab === "rejected" ? "is-active" : ""}
          aria-pressed={tab === "rejected"}
          onClick={() => setTab("rejected")}
        >
          مرفوضة <b>{rejected.length}</b>
        </button>
        <Link to="/post-ad">
          <i className="fa-solid fa-plus" /> إضافة إعلان
        </Link>
      </nav>
      <section className="user-panel" aria-busy={loading}>
        {error && (
          <p className="favorites-error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="user-empty">
            <p>جارٍ تحميل إعلاناتك…</p>
          </div>
        ) : (
          <Cards items={ads} empty="مفيش إعلانات في الحالة دي" showStatus onEdit={beginEdit} onDelete={deleteAd} />
        )}
      </section>
      {editing && <div className="my-ad-edit-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !savingEdit) setEditing(null); }}>
        <form className="my-ad-edit-dialog" dir="rtl" onSubmit={saveEdit} aria-label="تعديل الإعلان">
          <header><h2>تعديل الإعلان</h2><button type="button" onClick={() => setEditing(null)} disabled={savingEdit} aria-label="إغلاق">×</button></header>
          <label>عنوان الإعلان<input required maxLength={180} value={editTitle} onChange={(event) => setEditTitle(event.target.value)} /></label>
          <label>الوصف<textarea maxLength={10000} value={editDescription} onChange={(event) => setEditDescription(event.target.value)} /></label>
          <label>السعر<input required type="number" min="0" step="0.01" value={editPrice} onChange={(event) => setEditPrice(event.target.value)} /></label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={savingEdit || !editTitle.trim() || !editPrice}>{savingEdit ? "جاري الحفظ..." : "حفظ التعديلات"}</button>
        </form>
      </div>}
      {getAuthToken() && !loading && (
        <>
          <IncomingOffersSection listings={active} />
          <SentOffersSection />
        </>
      )}
    </UserPageFrame>
  );
}

function IncomingOffersSection({
  listings,
}: {
  listings: MarketplaceListing[];
}) {
  const [listingId, setListingId] = useState("");
  const [offers, setOffers] = useState<MarketplaceOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!listingId && listings.length) setListingId(listings[0].id);
    if (listingId && !listings.some((listing) => listing.id === listingId))
      setListingId(listings[0]?.id ?? "");
  }, [listingId, listings]);

  useEffect(() => {
    if (!listingId) {
      setOffers([]);
      return;
    }
    let current = true;
    setLoading(true);
    setError("");
    void marketplaceApi
      .listingOffers(listingId)
      .then((items) => {
        if (current) setOffers(items);
      })
      .catch((cause: unknown) => {
        if (current)
          setError(
            cause instanceof Error
              ? cause.message
              : "تعذر تحميل العروض الواردة.",
          );
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [listingId]);

  async function respond(
    offer: MarketplaceOffer,
    status: "accepted" | "declined",
  ) {
    setBusyId(offer.id);
    setError("");
    try {
      const updated = await marketplaceApi.respondToOffer(offer.id, status);
      setOffers((current) =>
        current.map((item) =>
          item.id === offer.id ? { ...item, ...updated } : item,
        ),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تنفيذ الطلب.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="user-panel user-offers" aria-busy={loading}>
      <header className="user-panel__heading">
        <div>
          <span>طلبات المشترين</span>
          <h2>العروض الواردة</h2>
        </div>
        <small>
          {offers.filter((offer) => offer.status === "sent").length} بانتظار
          الرد
        </small>
      </header>
      {listings.length > 0 && (
        <label className="user-offers__listing">
          الإعلان
          <select
            value={listingId}
            onChange={(event) => setListingId(event.target.value)}
          >
            {listings.map((listing) => (
              <option key={listing.id} value={listing.id}>
                {listing.title}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p className="favorites-error" role="alert">
          {error}
        </p>
      )}
      {listings.length === 0 ? (
        <div className="user-empty">
          <p>العروض الواردة هتظهر بعد نشر إعلان نشط.</p>
        </div>
      ) : loading ? (
        <div className="user-empty">
          <p>جارٍ تحميل العروض…</p>
        </div>
      ) : offers.length === 0 ? (
        <div className="user-empty">
          <p>مفيش عروض على الإعلان ده لسه.</p>
        </div>
      ) : (
        <ul className="user-offers__list">
          {offers.map((offer) => (
            <li key={offer.id}>
              <div>
                <strong>{offer.buyer_name || "مستخدم لقطة"}</strong>
                <small>
                  {new Date(offer.created_at).toLocaleString("ar-EG")}
                </small>
                <span className={`user-offer-status is-${offer.status}`}>
                  {offer.status === "sent"
                    ? "بانتظار الرد"
                    : offer.status === "accepted"
                      ? "تم القبول"
                      : "تم الرفض"}
                </span>
              </div>
              <b>
                {Number(offer.amount).toLocaleString("ar-EG")}{" "}
                {offer.currency === "EGP" ? "ج.م" : offer.currency}
              </b>
              {offer.status === "sent" && (
                <div className="user-offers__actions">
                  <button
                    type="button"
                    disabled={busyId === offer.id}
                    onClick={() => void respond(offer, "accepted")}
                  >
                    قبول العرض
                  </button>
                  <button
                    type="button"
                    disabled={busyId === offer.id}
                    onClick={() => void respond(offer, "declined")}
                  >
                    رفض
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SentOffersSection() {
  const [offers, setOffers] = useState<MarketplaceOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    void marketplaceApi
      .myOffers()
      .then(setOffers)
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : "تعذر تحميل العروض التي قدمتها.",
        );
      })
      .finally(() => setLoading(false));
  }, []);
  return (
    <section className="user-panel user-offers" aria-busy={loading}>
      <header className="user-panel__heading">
        <div>
          <span>متابعة الطلبات</span>
          <h2>العروض التي قدمتها</h2>
        </div>
        <small>{offers.length} عرض</small>
      </header>
      {error && (
        <p className="favorites-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <div className="user-empty">
          <p>جارٍ تحميل عروضك…</p>
        </div>
      ) : offers.length === 0 ? (
        <div className="user-empty">
          <p>العروض التي ترسلها هتظهر هنا.</p>
        </div>
      ) : (
        <ul className="user-offers__list">
          {offers.map((offer) => (
            <li key={offer.id}>
              <div>
                <strong>{offer.listing_title || "إعلان"}</strong>
                <small>
                  {new Date(offer.created_at).toLocaleString("ar-EG")}
                </small>
                <span className={`user-offer-status is-${offer.status}`}>
                  {offer.status === "sent"
                    ? "بانتظار رد المعلن"
                    : offer.status === "accepted"
                      ? "المعلن قبل العرض"
                      : "المعلن رفض العرض"}
                </span>
              </div>
              <b>
                {Number(offer.amount).toLocaleString("ar-EG")}{" "}
                {offer.currency === "EGP" ? "ج.م" : offer.currency}
              </b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function FavoritesPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!getAuthToken()) {
      navigate("/login", { replace: true, state: { from: "/favorites" } });
      return;
    }
    void marketplaceApi
      .favoriteListings()
      .then(setItems)
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error ? cause.message : "تعذر تحميل المفضلة.",
        );
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function removeFavorite(id: string) {
    setRemovingId(id);
    setError("");
    try {
      await marketplaceApi.toggleFavorite(id, false);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "تعذر إزالة الإعلان من المفضلة.",
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <UserPageFrame
      title="المفضلة"
      subtitle="الإعلانات التي حفظتها للرجوع إليها لاحقًا."
    >
      <section className="user-panel" aria-busy={loading}>
        <header className="user-panel__heading">
          <div>
            <span>قائمتك الخاصة</span>
            <h2>الإعلانات المحفوظة</h2>
          </div>
          <small>{items.length} إعلانات</small>
        </header>
        {error && (
          <p className="favorites-error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="user-empty">
            <p>جارٍ تحميل الإعلانات المحفوظة…</p>
          </div>
        ) : (
          <Cards
            items={items}
            empty="ما حفظتش إعلانات في المفضلة لسه"
            onRemove={(id) => {
              if (removingId !== id) void removeFavorite(id);
            }}
          />
        )}
      </section>
    </UserPageFrame>
  );
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<AccountNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    if (!getAuthToken()) {
      navigate("/login", { replace: true, state: { from: "/notifications" } });
      return;
    }
    let active = true;
    void notificationsApi.list().then((notifications) => {
      if (active) setItems(notifications);
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تنفيذ الطلب.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [navigate]);

  const unread = items.filter((item) => !item.read_at);
  const visible = filter === "unread" ? unread : items;

  async function markAllRead() {
    if (!unread.length) return;
    try {
      await notificationsApi.markRead("all");
      const readAt = new Date().toISOString();
      setItems((current) => current.map((item) => ({ ...item, read_at: item.read_at || readAt })));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تنفيذ الطلب."); }
  }

  async function markOneRead(id: string) {
    if (items.find((item) => item.id === id)?.read_at) return;
    try {
      await notificationsApi.markRead([id]);
      setItems((current) => current.map((item) => item.id === id ? { ...item, read_at: new Date().toISOString() } : item));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "حدث خطأ أثناء تنفيذ الطلب."); }
  }

  return (
    <UserPageFrame title="الإشعارات" subtitle="تابع العروض وتحديثات محفظتك في مكان واحد.">
      <section className="user-panel notifications-page" aria-busy={loading}>
        <header className="user-panel__heading">
          <div><span>مركز التنبيهات</span><h2>كل الإشعارات</h2></div>
          <button type="button" disabled={loading || unread.length === 0} onClick={markAllRead}>تحديد الكل كمقروء</button>
        </header>
        <nav className="notifications-page__filters" aria-label="تصفية الإشعارات">
          <button type="button" className={filter === "all" ? "is-active" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>الكل <b>{items.length}</b></button>
          <button type="button" className={filter === "unread" ? "is-active" : ""} aria-pressed={filter === "unread"} onClick={() => setFilter("unread")}>غير المقروء <b>{unread.length}</b></button>
        </nav>
        {error && <p className="favorites-error" role="alert">{error}</p>}
        {loading ? <div className="user-empty"><p>جارٍ تحميل الإشعارات…</p></div> : visible.length === 0 ? <div className="user-empty"><span><i className="fa-regular fa-bell-slash" /></span><strong>{filter === "unread" ? "مفيش إشعارات غير مقروءة" : "مفيش إشعارات لسه"}</strong><p>لما يوصلك عرض أو تحديث للمحفظة هتلاقيه هنا.</p></div> : (
          <div className="notifications-page__list">{visible.map((item) => {
            const isUnread = !item.read_at;
            const icon = item.id.startsWith("incoming-offer-") ? "fa-tag" : item.id.startsWith("wallet-") ? "fa-wallet" : "fa-comments";
            return <Link to={item.link} className={`notification-row${isUnread ? " is-unread" : ""}`} key={item.id} onClick={() => { void markOneRead(item.id); }}>
              <span className="notification-row__icon"><i className={`fa-solid ${icon}`} /></span>
              <span className="notification-row__body"><strong>{item.title}</strong><small>{item.message}</small><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString("ar-EG")}</time></span>
              {isUnread && <i className="notification-row__dot" aria-label="غير مقروء" />}
            </Link>;
          })}</div>
        )}
      </section>
    </UserPageFrame>
  );
}
