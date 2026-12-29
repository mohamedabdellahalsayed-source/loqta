import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  adminApi,
  ApiError,
  apiAssetUrl,
  clearAuthSession,
  getAuthToken,
} from "../../services/auth";
import { syncHomeCategory } from "../../services/marketplace";
import { AdminBannersPanel } from "./AdminBannersPanel";
import { AdminFooterSettingsPanel } from "./AdminFooterSettingsPanel";
import { AdminWalletTransactionsPanel } from "./AdminWalletTransactionsPanel";
import "./AdminDashboard.css";

const metrics = [
  { key: "users", label: "إجمالي المستخدمين", icon: "fa-users", tone: "blue" },
  {
    key: "listings_active",
    label: "الإعلانات النشطة",
    icon: "fa-bullhorn",
    tone: "green",
  },
  {
    key: "listings_pending",
    label: "إعلانات بانتظار المراجعة",
    icon: "fa-clipboard-check",
    tone: "orange",
  },
  {
    key: "business_applications_pending",
    label: "طلبات الشركات المعلقة",
    icon: "fa-building",
    tone: "purple",
  },
  {
    key: "wallet_transactions_pending",
    label: "معاملات المحفظة المعلقة",
    icon: "fa-wallet",
    tone: "teal",
  },
  {
    key: "invoices_pending",
    label: "فواتير بانتظار الإجراء",
    icon: "fa-file-invoice",
    tone: "red",
  },
] as const;

const categoryIcons = [
  { value: "fa-car", label: "سيارات" },
  { value: "fa-building", label: "عقارات ومبانٍ" },
  { value: "fa-mobile-screen-button", label: "هواتف" },
  { value: "fa-laptop", label: "إلكترونيات" },
  { value: "fa-couch", label: "أثاث ومنزل" },
  { value: "fa-shirt", label: "ملابس وأزياء" },
  { value: "fa-screwdriver-wrench", label: "خدمات" },
  { value: "fa-briefcase", label: "أعمال" },
  { value: "fa-utensils", label: "مطاعم" },
  { value: "fa-industry", label: "معدات صناعية" },
  { value: "fa-baby-carriage", label: "أطفال" },
  { value: "fa-futbol", label: "رياضة وهوايات" },
  { value: "fa-book", label: "كتب" },
  { value: "fa-paw", label: "حيوانات" },
] as const;

export function AdminDashboard() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof adminApi.dashboard>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [showPendingListings, setShowPendingListings] = useState(false);
  const [showBusinessApplications, setShowBusinessApplications] =
    useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [users, setUsers] = useState<
    Awaited<ReturnType<typeof adminApi.users>>
  >([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [usersPage, setUsersPage] = useState(0);
  const [usersHaveMore, setUsersHaveMore] = useState(false);
  const [pendingListings, setPendingListings] = useState<
    Awaited<ReturnType<typeof adminApi.pendingListings>>
  >([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [pendingError, setPendingError] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewNotice, setReviewNotice] = useState("");
  const [businessApplications, setBusinessApplications] = useState<
    Awaited<ReturnType<typeof adminApi.businessApplications>>
  >([]);
  const [businessLoading, setBusinessLoading] = useState(false);
  const [businessError, setBusinessError] = useState("");
  const [businessNotice, setBusinessNotice] = useState("");
  const [reviewingBusinessId, setReviewingBusinessId] = useState<number | null>(
    null,
  );
  const [categories, setCategories] = useState<
    Awaited<ReturnType<typeof adminApi.categories>>
  >([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState("");
  const [savingCategoryId, setSavingCategoryId] = useState<number | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null,
  );
  const [categoryDraft, setCategoryDraft] = useState("");
  const [categoryDraftIcon, setCategoryDraftIcon] = useState("fa-layer-group");
  const [openPhotos, setOpenPhotos] = useState<{
    images: string[];
    index: number;
    title: string;
  } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const activeSection = location.pathname.split("/")[2] || "overview";
  const sectionTitles: Record<string, string> = {
    overview: "نظرة عامة",
    listings: "مراجعة الإعلانات",
    businesses: "طلبات الشركات",
    wallet: "معاملات المحفظة",
    users: "المستخدمون",
    categories: "أقسام الإعلانات",
    banners: "البانرات",
    footer: "بيانات التواصل",
  };

  const loadDashboard = useCallback(async () => {
    setError("");
    setNeedsLogin(false);
    if (!getAuthToken()) {
      setNeedsLogin(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setPendingLoading(true);
    setBusinessLoading(true);
    setPendingError("");
    setBusinessError("");
    try {
      const [dashboard, queue, applications] = await Promise.all([
        adminApi.dashboard(),
        adminApi.pendingListings(),
        adminApi.businessApplications(),
      ]);
      setData(dashboard);
      setPendingListings(queue);
      setBusinessApplications(
        applications.filter((application) => application.status === "pending"),
      );
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        clearAuthSession();
        setNeedsLogin(true);
        setError("جلسة الدخول غير صالحة. سجّل الدخول بحساب مشرف للمتابعة.");
      } else if (cause instanceof ApiError && cause.status === 403) {
        setError("الحساب الحالي لا يملك صلاحية دخول لوحة الإدارة.");
      } else {
        setError(
          cause instanceof Error
            ? cause.message
            : "تعذر تحميل بيانات لوحة الإدارة.",
        );
      }
    } finally {
      setLoading(false);
      setPendingLoading(false);
      setBusinessLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    setShowUsers(activeSection === "users");
    setShowPendingListings(activeSection === "listings");
    setShowBusinessApplications(activeSection === "businesses");
    setShowCategories(activeSection === "categories");
    if (!getAuthToken()) return;
    if (activeSection === "users" && usersPage === 0) void loadUsers(1);
    if (activeSection === "categories" && !categoriesLoaded) {
      setCategoriesLoading(true);
      setCategoriesError("");
      void adminApi
        .categories()
        .then((result) => {
          setCategories(result);
          setCategoriesLoaded(true);
        })
        .catch((cause: unknown) => {
          setCategoriesError(
            cause instanceof Error ? cause.message : "تعذر تحميل الأقسام.",
          );
        })
        .finally(() => setCategoriesLoading(false));
    }
  }, [activeSection]);

  useEffect(() => {
    if (!openPhotos) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPhotos(null);
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        setOpenPhotos((current) => {
          if (!current || current.images.length < 2) return current;
          const direction = event.key === "ArrowRight" ? 1 : -1;
          return {
            ...current,
            index:
              (current.index + direction + current.images.length) %
              current.images.length,
          };
        });
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openPhotos]);

  async function loadUsers(page: number, append = false) {
    setUsersLoading(true);
    setUsersError("");
    try {
      const result = await adminApi.users(page);
      setUsers((current) => (append ? [...current, ...result] : result));
      setUsersPage(page);
      setUsersHaveMore(result.length === 30);
    } catch (cause) {
      setUsersError(
        cause instanceof Error ? cause.message : "تعذر تحميل المستخدمين.",
      );
    } finally {
      setUsersLoading(false);
    }
  }

  function signIn() {
    navigate("/admin/login", {
      state: { from: `${location.pathname}${location.search}` },
    });
  }

  async function reviewListing(id: string, status: "active" | "rejected") {
    if (status === "rejected" && !window.confirm("هل تريد رفض هذا الإعلان؟"))
      return;
    setReviewingId(id);
    setPendingError("");
    setReviewNotice("");
    try {
      await adminApi.reviewListing(id, status);
      setPendingListings((current) =>
        current.filter((listing) => listing.id !== id),
      );
      setData((current) =>
        current
          ? {
              ...current,
              listings_pending: Math.max(0, current.listings_pending - 1),
              listings_active:
                current.listings_active + (status === "active" ? 1 : 0),
            }
          : current,
      );
      setReviewNotice(
        status === "active" ? "تم اعتماد الإعلان ونشره." : "تم رفض الإعلان.",
      );
    } catch (cause) {
      setPendingError(
        cause instanceof Error ? cause.message : "تعذر تحديث حالة الإعلان.",
      );
    } finally {
      setReviewingId(null);
    }
  }

  async function reviewBusinessApplication(
    id: number,
    status: "approved" | "rejected",
  ) {
    if (
      status === "rejected" &&
      !window.confirm("هل تريد رفض طلب إنشاء حساب الشركة؟")
    )
      return;
    setReviewingBusinessId(id);
    setBusinessError("");
    setBusinessNotice("");
    try {
      await adminApi.reviewBusinessApplication(id, status);
      setBusinessApplications((current) =>
        current.filter((application) => application.id !== id),
      );
      setData((current) =>
        current
          ? {
              ...current,
              business_applications_pending: Math.max(
                0,
                current.business_applications_pending - 1,
              ),
            }
          : current,
      );
      setBusinessNotice(
        status === "approved" ? "تم اعتماد طلب الشركة." : "تم رفض طلب الشركة.",
      );
    } catch (cause) {
      setBusinessError(
        cause instanceof Error ? cause.message : "تعذر تحديث طلب الشركة.",
      );
    } finally {
      setReviewingBusinessId(null);
    }
  }

  async function updateCategory(
    id: number,
    changes: { name?: string; icon?: string | null; is_active?: boolean },
  ) {
    setSavingCategoryId(id);
    setCategoriesError("");
    try {
      const updated = await adminApi.updateCategory(id, changes);
      setCategories((current) =>
        current.map((category) => (category.id === id ? updated : category)),
      );
      syncHomeCategory(updated);
      if (changes.name !== undefined) setEditingCategoryId(null);
      window.dispatchEvent(new Event("laqd:categories-changed"));
      try {
        localStorage.setItem("laqd_categories_updated", String(Date.now()));
      } catch {
        // The same-tab event still refreshes the form when storage is unavailable.
      }
    } catch (cause) {
      setCategoriesError(
        cause instanceof Error ? cause.message : "تعذر حفظ القسم.",
      );
    } finally {
      setSavingCategoryId(null);
    }
  }

  return (
    <main className="admin-dashboard" dir="rtl">
      <div className="admin-dashboard__wrap">
        <aside className="admin-sidebar" aria-label="قائمة لوحة الإدارة">
          <Link
            className="admin-sidebar__brand"
            to="/"
            aria-label="لقطة، العودة للموقع"
          >
            <span className="admin-sidebar__brand-mark">
              <i className="fa-solid fa-layer-group" aria-hidden="true" />
            </span>
            <span>
              <strong>لقطة</strong>
              <small>إدارة المنصة</small>
            </span>
          </Link>
          <p className="admin-sidebar__caption">القائمة الرئيسية</p>
          <nav className="admin-sidebar__nav">
            {[
              {
                id: "overview",
                label: "نظرة عامة",
                icon: "fa-chart-pie",
                to: "/admin",
              },
              {
                id: "listings",
                label: "مراجعة الإعلانات",
                icon: "fa-clipboard-check",
                to: "/admin/listings",
              },
              {
                id: "businesses",
                label: "طلبات الشركات",
                icon: "fa-building",
                to: "/admin/businesses",
              },
              {
                id: "wallet",
                label: "معاملات المحفظة",
                icon: "fa-wallet",
                to: "/admin/wallet",
              },
              {
                id: "users",
                label: "المستخدمون",
                icon: "fa-users",
                to: "/admin/users",
              },
              {
                id: "categories",
                label: "أقسام الإعلانات",
                icon: "fa-layer-group",
                to: "/admin/categories",
              },
              {
                id: "banners",
                label: "البانرات",
                icon: "fa-images",
                to: "/admin/banners",
              },
              {
                id: "footer",
                label: "بيانات التواصل",
                icon: "fa-address-card",
                to: "/admin/footer",
              },
            ].map((item) => (
              <Link
                className={`admin-sidebar__link${activeSection === item.id ? " is-active" : ""}`}
                to={item.to}
                key={item.id}
                aria-current={activeSection === item.id ? "page" : undefined}
              >
                <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === "listings" && data?.listings_pending ? (
                  <b>{data.listings_pending}</b>
                ) : null}
                {item.id === "businesses" &&
                data?.business_applications_pending ? (
                  <b>{data.business_applications_pending}</b>
                ) : null}
              </Link>
            ))}
          </nav>
          <Link className="admin-sidebar__back" to="/">
            <i
              className="fa-solid fa-arrow-right-from-bracket"
              aria-hidden="true"
            />{" "}
            العودة للموقع
          </Link>
        </aside>
        <div className="admin-dashboard__main">
          <header className="admin-dashboard__header">
            <div>
              <Link className="admin-dashboard__back" to="/">
                العودة للموقع
              </Link>
              <p className="admin-dashboard__eyebrow">إدارة لقطة</p>
              <h1>{sectionTitles[activeSection] ?? "لوحة الإدارة"}</h1>
              <p className="admin-dashboard__subtitle">
                نظرة سريعة على نشاط المنصة والطلبات التي تحتاج متابعة.
              </p>
            </div>
            <div className="admin-dashboard__header-actions">
              {activeSection === "overview" && (
                <button
                  className="admin-dashboard__manage-categories"
                  type="button"
                  onClick={() => navigate("/admin/categories")}
                  aria-label="إدارة أقسام الإعلانات"
                >
                  <i className="fa-solid fa-layer-group" aria-hidden="true" />
                  {showCategories ? "إخفاء الأقسام" : "إدارة أقسام الإعلانات"}
                </button>
              )}
              <button
                className="admin-dashboard__refresh"
                type="button"
                onClick={() => void loadDashboard()}
                disabled={loading}
              >
                <i
                  className={`fa-solid fa-rotate${loading ? " fa-spin" : ""}`}
                  aria-hidden="true"
                />
                تحديث البيانات
              </button>
            </div>
          </header>

          {needsLogin ? (
            <section className="admin-dashboard__message" aria-live="polite">
              <i className="fa-solid fa-lock" aria-hidden="true" />
              <h2>سجّل الدخول للمتابعة</h2>
              <p>{error || "تحتاج إلى حساب مشرف لعرض بيانات الإدارة."}</p>
              <button type="button" onClick={signIn}>
                تسجيل الدخول
              </button>
            </section>
          ) : error ? (
            <section
              className="admin-dashboard__message admin-dashboard__message--error"
              role="alert"
            >
              <i
                className="fa-solid fa-circle-exclamation"
                aria-hidden="true"
              />
              <h2>تعذر فتح لوحة الإدارة</h2>
              <p>{error}</p>
              <button type="button" onClick={() => void loadDashboard()}>
                حاول مرة أخرى
              </button>
            </section>
          ) : activeSection === "overview" ? (
            <section
              className="admin-dashboard__grid"
              id="admin-section-overview"
              aria-label="إحصائيات المنصة"
              aria-busy={loading}
            >
              {metrics.map((metric) => {
                const card = (
                  <>
                    <div className="admin-metric__top">
                      <span className="admin-metric__icon">
                        <i
                          className={`fa-solid ${metric.icon}`}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="admin-metric__label">
                        {metric.label}
                      </span>
                    </div>
                    <strong className="admin-metric__value">
                      {loading
                        ? "—"
                        : (data?.[metric.key].toLocaleString("ar-EG") ?? "0")}
                    </strong>
                  </>
                );
                return metric.key === "users" ||
                  metric.key === "listings_pending" ||
                  metric.key === "business_applications_pending" ||
                  metric.key === "wallet_transactions_pending" ? (
                  <button
                    className={`admin-metric admin-metric--${metric.tone} admin-metric--clickable`}
                    key={metric.key}
                    type="button"
                    onClick={() =>
                      navigate(
                        metric.key === "users"
                          ? "/admin/users"
                          : metric.key === "listings_pending"
                            ? "/admin/listings"
                            : metric.key === "business_applications_pending"
                              ? "/admin/businesses"
                              : "/admin/wallet",
                      )
                    }
                  >
                    {card}
                    <span className="admin-metric__hint">
                      {metric.key === "users"
                        ? showUsers
                          ? "إخفاء القائمة"
                          : "عرض المستخدمين"
                        : metric.key === "listings_pending"
                          ? showPendingListings
                            ? "إخفاء الإعلانات"
                            : "عرض الإعلانات"
                          : showBusinessApplications
                            ? "إخفاء الطلبات"
                            : "عرض الطلبات"}
                    </span>
                  </button>
                ) : (
                  <article
                    className={`admin-metric admin-metric--${metric.tone}`}
                    key={metric.key}
                  >
                    {card}
                  </article>
                );
              })}
            </section>
          ) : null}

          {activeSection === "categories" &&
            showCategories &&
            !needsLogin &&
            !error && (
              <section
                className="admin-categories"
                id="admin-section-categories"
                aria-busy={categoriesLoading}
              >
                <header className="admin-categories__header">
                  <div>
                    <p>تحكم في أقسام الموقع والإعلان</p>
                    <h2>أقسام الإعلانات</h2>
                  </div>
                  <span>{categories.length.toLocaleString("ar-EG")} أقسام</span>
                </header>
                <p className="admin-categories__hint">
                  تعديل الاسم والأيقونة يظهر في الهوم ونموذج إضافة الإعلان.
                  إخفاء القسم يشيله من الاثنين ولا يحذف إعلاناته الحالية.
                </p>
                {categoriesError && (
                  <p className="admin-reviews__error" role="alert">
                    {categoriesError}
                  </p>
                )}
                {categoriesLoading ? (
                  <p className="admin-reviews__empty">جاري تحميل الأقسام…</p>
                ) : (
                  <div className="admin-categories__grid">
                    {categories.map((category) => (
                      <article
                        className={`admin-category${category.is_active ? " is-active" : " is-inactive"}`}
                        key={category.id}
                      >
                        <span className="admin-category__icon">
                          <i
                            className={`fa-solid ${editingCategoryId === category.id ? categoryDraftIcon : category.icon || "fa-layer-group"}`}
                            aria-hidden="true"
                          />
                        </span>
                        <div className="admin-category__body">
                          {editingCategoryId === category.id ? (
                            <input
                              aria-label="اسم القسم"
                              maxLength={120}
                              value={categoryDraft}
                              onChange={(event) =>
                                setCategoryDraft(event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (
                                  event.key === "Enter" &&
                                  categoryDraft.trim()
                                )
                                  void updateCategory(category.id, {
                                    name: categoryDraft.trim(),
                                    icon: categoryDraftIcon,
                                  });
                                if (event.key === "Escape")
                                  setEditingCategoryId(null);
                              }}
                            />
                          ) : (
                            <strong>{category.name}</strong>
                          )}
                          <small>
                            {Number(
                              category.listings_count ?? 0,
                            ).toLocaleString("ar-EG")}{" "}
                            إعلان · {category.slug}
                          </small>
                          {editingCategoryId === category.id && (
                            <label className="admin-category__icon-picker">
                              <span>أيقونة القسم</span>
                              <select
                                value={categoryDraftIcon}
                                onChange={(event) =>
                                  setCategoryDraftIcon(event.target.value)
                                }
                              >
                                {categoryIcons.map((icon) => (
                                  <option value={icon.value} key={icon.value}>
                                    {icon.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                          )}
                        </div>
                        <span className="admin-category__status">
                          {category.is_active ? "ظاهر للمستخدمين" : "مخفي"}
                        </span>
                        <div className="admin-category__actions">
                          {editingCategoryId === category.id ? (
                            <>
                              <button
                                type="button"
                                className="is-save"
                                disabled={
                                  savingCategoryId === category.id ||
                                  !categoryDraft.trim()
                                }
                                onClick={() =>
                                  void updateCategory(category.id, {
                                    name: categoryDraft.trim(),
                                    icon: categoryDraftIcon,
                                  })
                                }
                              >
                                {savingCategoryId === category.id
                                  ? "جارٍ الحفظ…"
                                  : "حفظ الاسم والأيقونة"}
                              </button>
                              <button
                                type="button"
                                className="is-cancel"
                                onClick={() => setEditingCategoryId(null)}
                              >
                                إلغاء
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="is-edit"
                              onClick={() => {
                                setCategoryDraft(category.name);
                                setCategoryDraftIcon(
                                  category.icon || "fa-layer-group",
                                );
                                setEditingCategoryId(category.id);
                              }}
                            >
                              تعديل الاسم والأيقونة
                            </button>
                          )}
                          <button
                            type="button"
                            className={
                              category.is_active ? "is-hide" : "is-show"
                            }
                            disabled={savingCategoryId === category.id}
                            onClick={() =>
                              void updateCategory(category.id, {
                                is_active: !category.is_active,
                              })
                            }
                          >
                            {category.is_active ? "إخفاء القسم" : "إظهار القسم"}
                          </button>
                        </div>
                      </article>
                    ))}
                    {!categories.length && (
                      <p className="admin-reviews__empty">
                        لا توجد أقسام قابلة للإدارة.
                      </p>
                    )}
                  </div>
                )}
              </section>
            )}

          {activeSection === "banners" && !needsLogin && !error && (
            <div id="admin-section-banners">
              <AdminBannersPanel />
            </div>
          )}
          {activeSection === "footer" && !needsLogin && !error && (
            <div id="admin-section-footer">
              <AdminFooterSettingsPanel />
            </div>
          )}
          {activeSection === "wallet" && !needsLogin && !error && (
            <AdminWalletTransactionsPanel />
          )}

          {activeSection === "listings" &&
            showPendingListings &&
            !needsLogin &&
            !error && (
              <section
                className="admin-reviews"
                id="admin-section-listings"
                aria-live="polite"
                aria-busy={pendingLoading}
              >
                <span
                  id="admin-pending-list"
                  className="admin-reviews__anchor"
                />
                <header className="admin-reviews__header">
                  <div>
                    <p>مراجعة المحتوى</p>
                    <h2>الإعلانات بانتظار المراجعة</h2>
                  </div>
                  <span>
                    {pendingListings.length.toLocaleString("ar-EG")} إعلان
                  </span>
                </header>
                {reviewNotice && (
                  <p className="admin-reviews__notice" role="status">
                    <i className="fa-solid fa-circle-check" />
                    {reviewNotice}
                  </p>
                )}
                {pendingError && (
                  <p className="admin-reviews__error" role="alert">
                    {pendingError}
                  </p>
                )}
                {pendingLoading && pendingListings.length === 0 ? (
                  <p className="admin-reviews__empty">جاري تحميل الإعلانات…</p>
                ) : pendingListings.length === 0 && !pendingError ? (
                  <p className="admin-reviews__empty">
                    لا توجد إعلانات معلّقة حاليًا.
                  </p>
                ) : (
                  <div className="admin-reviews__list">
                    {pendingListings.map((listing) => {
                      const imageUrls = listing.images
                        .map(apiAssetUrl)
                        .filter((url): url is string => Boolean(url));
                      const imageUrl =
                        apiAssetUrl(listing.image) ?? imageUrls[0] ?? null;
                      return (
                        <article className="admin-review-card" key={listing.id}>
                          <button
                            className="admin-review-card__image"
                            type="button"
                            disabled={!imageUrl}
                            onClick={() =>
                              imageUrl &&
                              setOpenPhotos({
                                images: imageUrls.length
                                  ? imageUrls
                                  : [imageUrl],
                                index: 0,
                                title: listing.title,
                              })
                            }
                            aria-label={`عرض صور إعلان ${listing.title}`}
                          >
                            {imageUrl ? (
                              <img src={imageUrl} alt={listing.title} />
                            ) : (
                              <i
                                className="fa-regular fa-image"
                                aria-hidden="true"
                              />
                            )}
                            {listing.images.length > 1 && (
                              <small>
                                <i className="fa-regular fa-images" />{" "}
                                {listing.images.length}
                              </small>
                            )}
                            {imageUrl && (
                              <span className="admin-review-card__zoom">
                                <i className="fa-solid fa-magnifying-glass-plus" />{" "}
                                عرض الصورة
                              </span>
                            )}
                          </button>
                          <div className="admin-review-card__content">
                            <div className="admin-review-card__meta">
                              <span>
                                {listing.category || "تصنيف غير محدد"}
                              </span>
                              <span className="admin-review-card__pending">
                                <i /> بانتظار المراجعة
                              </span>
                            </div>
                            <h3>{listing.title}</h3>
                            {listing.description && (
                              <p className="admin-review-card__description">
                                {listing.description}
                              </p>
                            )}
                            <div className="admin-review-card__facts">
                              <strong>
                                {listing.price
                                  ? `${listing.price.toLocaleString("ar-EG")} ${listing.currency}`
                                  : "قابل للتفاوض"}
                              </strong>
                              <span>
                                <i className="fa-solid fa-location-dot" />{" "}
                                {[listing.area, listing.governorate]
                                  .filter(Boolean)
                                  .join("، ") || "الموقع غير محدد"}
                              </span>
                              <span>
                                <i className="fa-solid fa-user" />{" "}
                                {listing.seller?.name || "مستخدم"}
                              </span>
                            </div>
                          </div>
                          <div className="admin-review-card__actions">
                            <button
                              type="button"
                              className="is-approve"
                              disabled={reviewingId === listing.id}
                              onClick={() =>
                                void reviewListing(listing.id, "active")
                              }
                            >
                              {reviewingId === listing.id ? (
                                <i className="fa-solid fa-spinner fa-spin" />
                              ) : (
                                <i className="fa-solid fa-check" />
                              )}{" "}
                              اعتماد ونشر
                            </button>
                            <button
                              type="button"
                              className="is-reject"
                              disabled={reviewingId === listing.id}
                              onClick={() =>
                                void reviewListing(listing.id, "rejected")
                              }
                            >
                              <i className="fa-solid fa-xmark" /> رفض الإعلان
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

          {activeSection === "businesses" &&
            showBusinessApplications &&
            !needsLogin &&
            !error && (
              <section
                className="admin-businesses"
                id="admin-section-businesses"
                aria-live="polite"
                aria-busy={businessLoading}
              >
                <header className="admin-businesses__header">
                  <div>
                    <p>مراجعة الحسابات التجارية</p>
                    <h2>طلبات الشركات المعلقة</h2>
                  </div>
                  <span>
                    {businessApplications.length.toLocaleString("ar-EG")} طلب
                  </span>
                </header>
                {businessNotice && (
                  <p className="admin-reviews__notice" role="status">
                    <i className="fa-solid fa-circle-check" />
                    {businessNotice}
                  </p>
                )}
                {businessError && (
                  <p className="admin-reviews__error" role="alert">
                    {businessError}
                  </p>
                )}
                {businessLoading && businessApplications.length === 0 ? (
                  <p className="admin-reviews__empty">
                    جاري تحميل طلبات الشركات…
                  </p>
                ) : businessApplications.length === 0 && !businessError ? (
                  <p className="admin-reviews__empty">
                    لا توجد طلبات شركات معلقة حاليًا.
                  </p>
                ) : (
                  <div className="admin-businesses__list">
                    {businessApplications.map((application) => {
                      const logoUrl = apiAssetUrl(application.logo_path);
                      return (
                        <article
                          className="admin-business-card"
                          key={application.id}
                        >
                          <div className="admin-business-card__logo">
                            {logoUrl ? (
                              <img
                                src={logoUrl}
                                alt={`شعار ${application.company_name}`}
                              />
                            ) : (
                              <i
                                className="fa-solid fa-building"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="admin-business-card__content">
                            <div className="admin-business-card__meta">
                              <span>{application.business_type}</span>
                              <span className="admin-review-card__pending">
                                <i /> بانتظار المراجعة
                              </span>
                            </div>
                            <h3>{application.company_name}</h3>
                            <div className="admin-business-card__facts">
                              {application.email && (
                                <span>
                                  <i className="fa-regular fa-envelope" />
                                  {application.email}
                                </span>
                              )}
                              {application.company_phone && (
                                <span dir="ltr">
                                  <i className="fa-solid fa-phone" />
                                  {application.company_phone}
                                </span>
                              )}
                              {application.address && (
                                <span>
                                  <i className="fa-solid fa-location-dot" />
                                  {application.address}
                                </span>
                              )}
                            </div>
                            {application.about && <p>{application.about}</p>}
                            <small>
                              تاريخ الطلب:{" "}
                              {new Date(
                                application.created_at,
                              ).toLocaleDateString("ar-EG")}
                            </small>
                          </div>
                          <div className="admin-review-card__actions">
                            <button
                              type="button"
                              className="is-approve"
                              disabled={reviewingBusinessId === application.id}
                              onClick={() =>
                                void reviewBusinessApplication(
                                  application.id,
                                  "approved",
                                )
                              }
                            >
                              {reviewingBusinessId === application.id ? (
                                <i className="fa-solid fa-spinner fa-spin" />
                              ) : (
                                <i className="fa-solid fa-check" />
                              )}{" "}
                              اعتماد الشركة
                            </button>
                            <button
                              type="button"
                              className="is-reject"
                              disabled={reviewingBusinessId === application.id}
                              onClick={() =>
                                void reviewBusinessApplication(
                                  application.id,
                                  "rejected",
                                )
                              }
                            >
                              <i className="fa-solid fa-xmark" /> رفض الطلب
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

          {openPhotos && (
            <div
              className="admin-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={`صور إعلان ${openPhotos.title}`}
              onClick={() => setOpenPhotos(null)}
            >
              <button
                className="admin-lightbox__close"
                type="button"
                onClick={() => setOpenPhotos(null)}
                aria-label="إغلاق الصور"
              >
                <i className="fa-solid fa-xmark" />
              </button>
              <div
                className="admin-lightbox__content"
                onClick={(event) => event.stopPropagation()}
              >
                <img
                  src={openPhotos.images[openPhotos.index]}
                  alt={`${openPhotos.title}، صورة ${openPhotos.index + 1}`}
                />
                {openPhotos.images.length > 1 && (
                  <>
                    <button
                      className="admin-lightbox__arrow is-prev"
                      type="button"
                      onClick={() =>
                        setOpenPhotos((current) =>
                          current
                            ? {
                                ...current,
                                index:
                                  (current.index - 1 + current.images.length) %
                                  current.images.length,
                              }
                            : current,
                        )
                      }
                      aria-label="الصورة السابقة"
                    >
                      <i className="fa-solid fa-chevron-right" />
                    </button>
                    <button
                      className="admin-lightbox__arrow is-next"
                      type="button"
                      onClick={() =>
                        setOpenPhotos((current) =>
                          current
                            ? {
                                ...current,
                                index:
                                  (current.index + 1) % current.images.length,
                              }
                            : current,
                        )
                      }
                      aria-label="الصورة التالية"
                    >
                      <i className="fa-solid fa-chevron-left" />
                    </button>
                  </>
                )}
                <div className="admin-lightbox__caption">
                  <strong>{openPhotos.title}</strong>
                  <span>
                    {openPhotos.index + 1} / {openPhotos.images.length}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeSection === "users" && showUsers && !error && !needsLogin && (
            <section
              className="admin-users"
              id="admin-section-users"
              aria-live="polite"
            >
              <header className="admin-users__header">
                <div>
                  <p>إدارة الحسابات</p>
                  <h2>المستخدمون</h2>
                </div>
                <span>{data?.users.toLocaleString("ar-EG") ?? 0} مستخدم</span>
              </header>
              {usersError ? (
                <p className="admin-users__error" role="alert">
                  {usersError}
                </p>
              ) : null}
              {users.length === 0 && usersLoading ? (
                <p className="admin-users__empty">جاري تحميل المستخدمين…</p>
              ) : null}
              {users.length === 0 && !usersLoading && !usersError ? (
                <p className="admin-users__empty">لا يوجد مستخدمون حتى الآن.</p>
              ) : null}
              <div className="admin-users__list">
                {users.map((user) => (
                  <article className="admin-user-row" key={user.id}>
                    <span className="admin-user-row__avatar">
                      <i className="fa-solid fa-user" aria-hidden="true" />
                    </span>
                    <div className="admin-user-row__identity">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                    <span className="admin-user-row__phone" dir="ltr">
                      {user.phone || "—"}
                    </span>
                    <span
                      className={`admin-user-row__badge${user.role === "admin" ? " is-admin" : ""}`}
                    >
                      {user.role === "admin"
                        ? "مشرف"
                        : user.account_type === "company"
                          ? "شركة"
                          : "فرد"}
                    </span>
                    <time dateTime={user.created_at}>
                      {new Date(user.created_at).toLocaleDateString("ar-EG")}
                    </time>
                  </article>
                ))}
              </div>
              {usersHaveMore && (
                <button
                  className="admin-users__more"
                  type="button"
                  disabled={usersLoading}
                  onClick={() => void loadUsers(usersPage + 1, true)}
                >
                  {usersLoading ? "جاري التحميل…" : "عرض المزيد"}
                </button>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
