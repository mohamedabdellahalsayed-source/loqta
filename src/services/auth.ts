const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1"
).replace(/\/$/, "");

export function apiAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const origin = new URL(API_BASE).origin;
  if (path.startsWith("/")) return `${origin}${path}`;
  const storagePath = path.replace(/^storage\//, "").replace(/^\/+/, "");
  return `${origin}/storage/${storagePath}`;
}

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  phone: string;
  account_type: "individual" | "company";
  location: string | null;
  avatar_url?: string | null;
};

export class ApiError extends Error {
  errors?: Record<string, string[]>;
  status?: number;

  constructor(
    message: string,
    errors?: Record<string, string[]>,
    status?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.errors = errors;
    this.status = status;
  }
}

async function request<T>(
  path: string,
  body?: FormData | Record<string, unknown>,
  options: { method?: string; authenticated?: boolean } = {},
): Promise<T> {
  const isForm = body instanceof FormData;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body && !isForm) headers["Content-Type"] = "application/json";
  const token = options.authenticated ? getAuthToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? "POST",
    headers,
    ...(body ? { body: isForm ? body : JSON.stringify(body) } : {}),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      "تعذر قراءة رد الخادم. تأكد أن Laravel يعمل وأن رابط API مضبوط.",
    );
  }

  if (!response.ok) {
    const errorPayload = payload as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    throw new ApiError(
      errorPayload.message ?? "تعذر تنفيذ الطلب.",
      errorPayload.errors,
      response.status,
    );
  }

  if (Array.isArray(payload)) return payload as T;
  return (payload as { data?: T }).data as T;
}

export function getApiValidationErrors(
  error: unknown,
  fieldMap: Record<string, string>,
): Record<string, string> {
  if (!(error instanceof ApiError))
    return {
      form: error instanceof Error ? error.message : "حدث خطأ غير متوقع.",
    };

  const mapped: Record<string, string> = {};
  for (const [field, messages] of Object.entries(error.errors ?? {})) {
    mapped[fieldMap[field] ?? "form"] = messages[0] ?? error.message;
  }
  if (!Object.keys(mapped).length) mapped.form = error.message;
  return mapped;
}

export const authApi = {
  login: (emailOrPhone: string, password: string) =>
    request<{ user: AuthUser; token: string }>("/auth/login", {
      email: emailOrPhone,
      password,
    }),

  adminLogin: (email: string, password: string) =>
    request<{ user: AuthUser; token: string }>("/auth/admin-login", {
      email,
      password,
    }),

  me: () =>
    request<AuthUser>("/me", undefined, { method: "GET", authenticated: true }),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    return request<AuthUser>("/me/avatar", form, {
      method: "POST",
      authenticated: true,
    });
  },

  register: (form: FormData) =>
    request<{ message: string; dev_code?: string }>("/auth/register", form),

  verifyPhone: (phone: string, code: string) =>
    request<{ user: AuthUser; token: string }>("/auth/verify-phone", {
      phone,
      code,
    }),

  resendCode: (phone: string) =>
    request<{ message: string; dev_code?: string }>("/auth/resend-code", {
      phone,
    }),
};

export function saveAuthSession(
  token: string,
  remember: boolean,
  user: AuthUser,
) {
  sessionStorage.removeItem("laqd_auth_token");
  sessionStorage.removeItem("laqd_auth_user");
  localStorage.removeItem("laqd_auth_token");
  localStorage.removeItem("laqd_auth_user");
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem("laqd_auth_token", token);
  storage.setItem("laqd_auth_user", JSON.stringify(user));
  window.dispatchEvent(new Event("laqd:auth-changed"));
}

export function getAuthToken() {
  return (
    localStorage.getItem("laqd_auth_token") ??
    sessionStorage.getItem("laqd_auth_token")
  );
}

export function clearAuthSession() {
  localStorage.removeItem("laqd_auth_token");
  localStorage.removeItem("laqd_auth_user");
  sessionStorage.removeItem("laqd_auth_token");
  sessionStorage.removeItem("laqd_auth_user");
  window.dispatchEvent(new Event("laqd:auth-changed"));
}

export function getAuthUser(): AuthUser | null {
  const raw =
    localStorage.getItem("laqd_auth_user") ??
    sessionStorage.getItem("laqd_auth_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function saveAuthUser(user: AuthUser) {
  const storage = localStorage.getItem("laqd_auth_token")
    ? localStorage
    : sessionStorage;
  storage.setItem("laqd_auth_user", JSON.stringify(user));
  window.dispatchEvent(new Event("laqd:auth-changed"));
}

export type AdminDashboardData = {
  users: number;
  listings_pending: number;
  listings_active: number;
  business_applications_pending: number;
  wallet_transactions_pending: number;
  invoices_pending: number;
};

export type WalletTransaction = {
  id: number;
  type: "deposit" | "withdrawal" | string;
  amount: number | string;
  currency: string;
  description: string | null;
  status: "pending" | "completed" | "rejected" | string;
  created_at: string;
};

export type WalletData = {
  balance: number;
  currency: string;
  deposits_total: number;
  withdrawals_total: number;
  transactions: {
    data: WalletTransaction[];
    current_page: number;
    last_page: number;
    total: number;
  };
};

export type AdminWalletTransaction = WalletTransaction & {
  user_id: number;
  user_name: string;
  user_email: string;
  user_phone: string | null;
  payment_reference: string | null;
  receipt_path: string | null;
  payout_method: "bank" | "instapay" | "wallet" | null;
  payout_details: string | null;
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  account_type: "individual" | "company";
  role: "user" | "admin" | string;
  phone_verified_at: string | null;
  created_at: string;
};

export type AdminPendingListing = {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  image: string | null;
  images: string[];
  category: string | null;
  governorate: string | null;
  area: string | null;
  publishedAt: string | null;
  packageType: string;
  seller: { id: number; name: string } | null;
};

export type AdminBusinessApplication = {
  id: number;
  user_id: number;
  company_name: string;
  business_type: string;
  email: string | null;
  company_phone: string | null;
  logo_path: string | null;
  address: string | null;
  about: string | null;
  status: string;
  created_at: string;
};

export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  is_active: boolean;
  listings_count: number;
};

export type AdminBanner = {
  id: number;
  title: string;
  alt_text: string | null;
  image: string;
  link_url: string | null;
  position: number;
  is_active: boolean;
};

export type MarketplaceBanner = {
  id: string;
  title: string;
  alt: string;
  image: string;
  href: string | null;
};

export type MarketplaceCategory = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  count: number;
};

export type MarketplaceCategoryDetails = MarketplaceCategory & { subcategories: string[] };

export type MarketplaceListing = {
  id: string;
  title: string;
  description?: string | null;
  price: number;
  currency: string;
  image: string | null;
  images?: string[];
  category: string | null;
  categorySlug: string | null;
  subcategory?: string | null;
  condition?: string | null;
  offerType?: string | null;
  governorate: string | null;
  area: string | null;
  publishedAt: string | null;
  isFeatured: boolean;
  isVerified: boolean;
  isFavorite?: boolean;
  whatsapp?: boolean;
  status?: "awaiting_payment" | "pending" | "active" | "rejected" | string;
  seller?: { id: number | null; name: string; avatar_url?: string | null; phone?: string | null } | null;
  attributes?: Record<string, string | number | null> | null;
};

export type MarketplaceOffer = {
  id: number;
  listing_id: number;
  user_id?: number;
  amount: number | string;
  currency: string;
  status: "sent" | "accepted" | "declined" | string;
  created_at: string;
  listing_title?: string;
  buyer_name?: string;
  listing_status?: string;
};

export type AccountNotification = {
  id: string;
  title: string;
  message: string;
  link: string;
  created_at: string;
  read_at?: string | null;
};

export type MarketplaceCompany = {
  id: number;
  name: string;
  category: string;
  logo: string | null;
  verified: boolean;
};

export type MarketplaceHome = {
  categories: MarketplaceCategory[];
  banners: MarketplaceBanner[];
  featured: MarketplaceListing[];
  latest: MarketplaceListing[];
  companies: MarketplaceCompany[];
};

export type FooterSettings = {
  email: string;
  phone: string;
  location: string;
  facebook: string;
  x: string;
  whatsapp: string;
  instagram: string;
  youtube: string;
  tiktok: string;
};

export type PublicProfileListing = {
  id: string;
  title: string;
  description?: string | null;
  price: number;
  currency: string;
  image: string | null;
  category: string | null;
  categorySlug: string | null;
  governorate: string | null;
  area: string | null;
  publishedAt: string | null;
  isFeatured: boolean;
  isVerified: boolean;
};

export type PublicProfileData = {
  id: number;
  name: string;
  location: string | null;
  about: string | null;
  member_since: string | null;
  verified: boolean;
  listings: {
    data: PublicProfileListing[];
    total: number;
    current_page: number;
    last_page: number;
  };
};

export const marketplaceApi = {
  home: () => request<MarketplaceHome>("/home", undefined, { method: "GET" }),
  footerSettings: () => request<FooterSettings>("/footer-settings", undefined, { method: "GET" }),
  categories: () =>
    request<MarketplaceCategory[]>("/categories", undefined, { method: "GET" }),
  listings: (
    params: { q?: string; category?: string; subcategory?: string; governorate?: string; city?: string; min_price?: number; max_price?: number; offer_type?: string; brand?: string; condition?: string; year_from?: number; year_to?: number; sort?: "latest" | "price_asc" | "price_desc"; per_page?: number } = {},
  ) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return request<MarketplaceListing[]>(
      `/listings${query.size ? `?${query.toString()}` : ""}`,
      undefined,
      { method: "GET" },
    );
  },
  myListings: (status: "all" | "pending" | "awaiting_payment" | "active" | "rejected" = "all") =>
    request<MarketplaceListing[]>(`/my-listings?status=${status}&per_page=60`, undefined, { method: "GET", authenticated: true }),
  category: (slug: string) =>
    request<MarketplaceCategoryDetails>(`/categories/${encodeURIComponent(slug)}`, undefined, { method: "GET" }),
  listing: (id: string) =>
    request<MarketplaceListing>(`/listings/${encodeURIComponent(id)}`, undefined, { method: "GET" }),
  publicProfile: (userId: string | number) =>
    request<PublicProfileData>(
      `/users/${encodeURIComponent(String(userId))}`,
      undefined,
      { method: "GET" },
    ),
  updateListing: (id: string, data: { title: string; description?: string | null; price: number }) =>
    request<MarketplaceListing>("/listings/" + encodeURIComponent(id), data, { method: "PATCH", authenticated: true }),
  deleteListing: (id: string) =>
    request<unknown>("/listings/" + encodeURIComponent(id), undefined, { method: "DELETE", authenticated: true }),
  createListing: (form: FormData) =>
    request<unknown>("/listings", form, {
      method: "POST",
      authenticated: true,
    }),
  toggleFavorite: (id: string, favorite: boolean) =>
    request<{ is_favorite: boolean }>(`/favorites/${encodeURIComponent(id)}`, undefined, {
      method: favorite ? "PUT" : "DELETE",
      authenticated: true,
    }),
  favoriteListings: (listingId?: string) =>
    request<MarketplaceListing[]>(`/favorites${listingId ? `?listing_id=${encodeURIComponent(listingId)}` : ''}`, undefined, { method: "GET", authenticated: true }),
  submitOffer: (listingId: string, amount: number) =>
    request<{ id: number; listing_id: number; amount: number; currency: string; status: string }>(`/listings/${encodeURIComponent(listingId)}/offers`, { amount }, { method: "POST", authenticated: true }),
  myOffers: () =>
    request<MarketplaceOffer[]>("/my-offers", undefined, { method: "GET", authenticated: true }),
  listingOffers: (listingId: string) =>
    request<MarketplaceOffer[]>(`/listings/${encodeURIComponent(listingId)}/offers`, undefined, { method: "GET", authenticated: true }),
  respondToOffer: (offerId: number, status: "accepted" | "declined") =>
    request<MarketplaceOffer>(`/offers/${offerId}`, { status }, { method: "PATCH", authenticated: true }),
};

export const walletApi = {
  index: (page = 1) =>
    request<WalletData>(`/wallet?page=${page}`, undefined, {
      method: "GET",
      authenticated: true,
    }),
  deposit: (form: FormData) =>
    request<WalletTransaction>("/wallet/deposits", form, {
      method: "POST",
      authenticated: true,
    }),
  withdraw: (data: { amount: number; payout_method: "bank" | "instapay" | "wallet"; payout_account: string }) =>
    request<WalletTransaction>("/wallet/withdrawals", data, {
      method: "POST",
      authenticated: true,
    }),
};

export const notificationsApi = {
  list: () =>
    request<AccountNotification[]>("/notifications", undefined, { method: "GET", authenticated: true }),
  markRead: (ids: string[] | "all") =>
    request<unknown>("/notifications/read", ids === "all" ? { all: true } : { ids }, { method: "PATCH", authenticated: true }),
};

export const adminApi = {
  dashboard: () =>
    request<AdminDashboardData>("/admin/dashboard", undefined, {
      method: "GET",
      authenticated: true,
    }),
  users: (page = 1) =>
    request<AdminUser[]>(`/admin/users?page=${page}`, undefined, {
      method: "GET",
      authenticated: true,
    }),
  pendingListings: () =>
    request<AdminPendingListing[]>("/admin/listings/review", undefined, {
      method: "GET",
      authenticated: true,
    }),
  reviewListing: (id: string, status: "active" | "rejected") =>
    request<AdminPendingListing>(
      `/admin/listings/${encodeURIComponent(id)}/review`,
      { status },
      { method: "PATCH", authenticated: true },
    ),
  businessApplications: () =>
    request<AdminBusinessApplication[]>(
      "/admin/business-applications",
      undefined,
      { method: "GET", authenticated: true },
    ),
  reviewBusinessApplication: (id: number, status: "approved" | "rejected") =>
    request<AdminBusinessApplication>(
      `/admin/business-applications/${id}`,
      { status },
      { method: "PATCH", authenticated: true },
    ),
  categories: () =>
    request<AdminCategory[]>("/admin/categories", undefined, {
      method: "GET",
      authenticated: true,
    }),
  updateCategory: (
    id: number,
    data: Partial<Pick<AdminCategory, "name" | "icon" | "is_active">>,
  ) =>
    request<AdminCategory>(`/admin/categories/${id}`, data, {
      method: "PATCH",
      authenticated: true,
    }),
  banners: () =>
    request<AdminBanner[]>("/admin/banners", undefined, { method: "GET", authenticated: true }),
  footerSettings: () =>
    request<FooterSettings>("/admin/footer-settings", undefined, { method: "GET", authenticated: true }),
  updateFooterSettings: (data: FooterSettings) =>
    request<FooterSettings>("/admin/footer-settings", data, { method: "PUT", authenticated: true }),
  createBanner: (form: FormData) =>
    request<AdminBanner>("/admin/banners", form, { method: "POST", authenticated: true }),
  updateBanner: (id: number, form: FormData) =>
    request<AdminBanner>(`/admin/banners/${id}`, form, { method: "POST", authenticated: true }),
  deleteBanner: (id: number) =>
    request<unknown>(`/admin/banners/${id}`, undefined, { method: "DELETE", authenticated: true }),
  walletTransactions: (status: "pending" | "completed" | "rejected" = "pending") =>
    request<AdminWalletTransaction[]>(`/admin/wallet-transactions?status=${status}`, undefined, { method: "GET", authenticated: true }),
  reviewWalletTransaction: (id: number, status: "completed" | "rejected") =>
    request<AdminWalletTransaction>(`/admin/wallet-transactions/${id}`, { status }, { method: "PATCH", authenticated: true }),
};

export async function downloadAdminWalletReceipt(id: number): Promise<Blob> {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE}/admin/wallet-transactions/${id}/receipt`, {
    headers: { Accept: "application/octet-stream", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!response.ok) {
    let message = "تعذر تحميل إيصال التحويل.";
    try {
      const payload = await response.json() as { message?: string };
      message = payload.message ?? message;
    } catch { /* The server may return a non-JSON error page. */ }
    throw new ApiError(message, undefined, response.status);
  }
  return response.blob();
}

export const accountApi = {
  logout: () =>
    request<undefined>("/auth/logout", undefined, {
      method: "POST",
      authenticated: true,
    }),
};
