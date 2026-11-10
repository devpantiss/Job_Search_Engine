import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import LandingPage from "./pages/job-engine/LandingPage";
import NotFound from "./pages/NotFound";
import { LangProvider } from "./lib/i18n";

const AudienceOverviewPage = lazy(() => import("./pages/public/AudienceOverviewPage"));

const PageFallback = () => (
  <div
    className="relative flex min-h-[78dvh] flex-col justify-center overflow-hidden bg-background px-4 sm:px-6 lg:px-8"
    role="status"
    aria-label="Loading page"
  >
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="h-7 w-48 animate-pulse rounded-full border border-white/10 bg-white/[0.04]" />
      <div className="h-16 max-w-2xl animate-pulse rounded-2xl bg-white/[0.05]" />
      <div className="h-16 max-w-xl animate-pulse rounded-2xl bg-white/[0.03]" />
      <div className="mt-4 flex gap-3">
        <div className="h-12 w-40 animate-pulse rounded-xl bg-primary/30" />
        <div className="h-12 w-44 animate-pulse rounded-xl border border-white/10 bg-white/[0.03]" />
      </div>
    </div>
  </div>
);

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/for-employees"
              element={
                <Suspense fallback={<PageFallback />}>
                  <AudienceOverviewPage audience="employee" />
                </Suspense>
              }
            />
            <Route
              path="/for-employers"
              element={
                <Suspense fallback={<PageFallback />}>
                  <AudienceOverviewPage audience="employer" />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LangProvider>
  );
}
