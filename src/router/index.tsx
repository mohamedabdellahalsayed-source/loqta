import { Suspense, lazy, useEffect, useLayoutEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import type { ComponentType, ReactNode } from "react";
import { Header, Footer } from "../components";
import { LoadingScreen } from "../components/common";
import { getAuthToken } from "../services/auth";

// ─── Scroll to top on route change ───────────────────────────────────────────
function ScrollToTop() {
  const { pathname, search, hash, key } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname, search, hash, key]);
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);
  return null;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [authenticated, setAuthenticated] = useState(() => Boolean(getAuthToken()));
  useEffect(() => {
    const syncAuth = () => setAuthenticated(Boolean(getAuthToken()));
    window.addEventListener("laqd:auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("laqd:auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);
  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return children;
}

// ─── Helper ───────────────────────────────────────────────────────────────────
const load = <T extends ComponentType>(
  importer: () => Promise<{ [k: string]: T }>,
  name: string,
): ReturnType<typeof lazy> =>
  lazy(() => importer().then((m) => ({ default: m[name] as ComponentType })));

// ─── Page components ─────────────────────────────────────────────────────────
const Home = load(() => import("../pages/Home/Home"), "Home");
const About = load(() => import("../pages/About/About"), "About");
const Listings = load(() => import("../pages/Listings/Listings"), "Listings");
const ListingDetails = load(
  () => import("../pages/ListingDetails/ListingDetails"),
  "ListingDetails",
);
const Category = load(() => import("../pages/Category/Category"), "Category");
const Search = load(() => import("../pages/Search/Search"), "Search");
const PostAd = load(() => import("../pages/PostAd/PostAd"), "PostAd");
const Profile = load(() => import("../pages/Profile/Profile"), "Profile");
const InvoiceHistory = load(
  () => import("../pages/Profile/AccountPages"),
  "InvoiceHistory",
);
const BusinessConversion = load(
  () => import("../pages/Profile/AccountPages"),
  "BusinessConversion",
);
const WalletPage = load(
  () => import("../pages/UserPages/UserHubPages"),
  "WalletPage",
);
const BrowsePage = load(
  () => import("../pages/UserPages/UserHubPages"),
  "BrowsePage",
);
const MyAdsPage = load(
  () => import("../pages/UserPages/UserHubPages"),
  "MyAdsPage",
);
const FavoritesPage = load(
  () => import("../pages/UserPages/UserHubPages"),
  "FavoritesPage",
);
const NotificationsPage = load(
  () => import("../pages/UserPages/UserHubPages"),
  "NotificationsPage",
);
const Login = load(() => import("../pages/Login/Login"), "Login");
const Register = load(() => import("../pages/Register/Register"), "Register");
const AdminDashboard = load(
  () => import("../pages/Admin/AdminDashboard"),
  "AdminDashboard",
);
const NotFound = load(() => import("../pages/NotFound/NotFound"), "NotFound");

// ─── Layouts ─────────────────────────────────────────────────────────────────
function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

// ─── App Router ───────────────────────────────────────────────────────────────
export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <ScrollToTop />
        <Routes>
          {/* Auth pages — بدون Header/Footer */}
          <Route
            path="/login"
            element={
              <AuthLayout>
                <Login />
              </AuthLayout>
            }
          />
          <Route
            path="/register"
            element={
              <AuthLayout>
                <Register />
              </AuthLayout>
            }
          />
          <Route
            path="/admin/login"
            element={
              <AuthLayout>
                <Login adminOnly />
              </AuthLayout>
            }
          />
          <Route
            path="/admin/*"
            element={
              <AuthLayout>
                <AdminDashboard />
              </AuthLayout>
            }
          />
          <Route
            path="*"
            element={
              <MainLayout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/listings" element={<Listings />} />
                  <Route path="/listings/:id" element={<ListingDetails />} />
                  <Route path="/category/:slug" element={<Category />} />
                  <Route
                    path="/profile/invoices"
                    element={<InvoiceHistory />}
                  />
                  <Route
                    path="/profile/business"
                    element={<BusinessConversion />}
                  />
                  <Route path="/profile/:id" element={<Profile />} />
                  <Route path="/wallet" element={<WalletPage />} />
                  <Route path="/browse" element={<BrowsePage />} />
                  <Route path="/my-ads" element={<MyAdsPage />} />
                  <Route path="/favorites" element={<FavoritesPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/post-ad" element={<RequireAuth><PostAd /></RequireAuth>} />
                  <Route path="/listing/create" element={<RequireAuth><PostAd /></RequireAuth>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </MainLayout>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
