import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import type { ComponentType } from "react";
import { Header, Footer } from "./components";
import { LoadingScreen } from "./components/common";

// ─── Helper ───────────────────────────────────────────────────────────────────
const load = <T extends ComponentType>(
  importer: () => Promise<{ [k: string]: T }>,
  name: string,
): ReturnType<typeof lazy> =>
  lazy(() => importer().then((m) => ({ default: m[name] as ComponentType })));

// ─── Routes ───────────────────────────────────────────────────────────────────
const routes = [
  // عامة
  { path: "/", component: load(() => import("./pages/Home"), "Home") },
  { path: "/about", component: load(() => import("./pages/About"), "About") },
  // إعلانات
  {
    path: "/listings",
    component: load(() => import("./pages/Listings"), "Listings"),
  },
  {
    path: "/listings/:id",
    component: load(() => import("./pages/ListingDetails"), "ListingDetails"),
  },
  // فئات
  {
    path: "/category/:slug",
    component: load(() => import("./pages/Category"), "Category"),
  },
  // بحث
  {
    path: "/search",
    component: load(() => import("./pages/Search"), "Search"),
  },
  // نشر إعلان
  {
    path: "/post-ad",
    component: load(() => import("./pages/PostAd"), "PostAd"),
  },
  // حساب المستخدم
  { path: "/login", component: load(() => import("./pages/Login"), "Login") },
  {
    path: "/register",
    component: load(() => import("./pages/Register"), "Register"),
  },
  // 404
  { path: "*", component: load(() => import("./pages/NotFound"), "NotFound") },
];

// ─── Layout ───────────────────────────────────────────────────────────────────
function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

// ─── App Router ───────────────────────────────────────────────────────────────
export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Layout>
          <Routes>
            {routes.map(({ path, component: Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
          </Routes>
        </Layout>
      </Suspense>
    </BrowserRouter>
  );
}
