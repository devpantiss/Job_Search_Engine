import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import LandingPage from "./pages/job-engine/LandingPage";
import NotFound from "./pages/NotFound";

const AudienceOverviewPage = lazy(() => import("./pages/public/AudienceOverviewPage"));

const PageFallback = () => <div className="min-h-[70dvh] bg-background" role="status" aria-label="Loading page" />;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/for-employees" element={<Suspense fallback={<PageFallback />}><AudienceOverviewPage audience="employee" /></Suspense>} />
          <Route path="/for-employers" element={<Suspense fallback={<PageFallback />}><AudienceOverviewPage audience="employer" /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
