import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import ForgotPassword from "../pages/ForgotPassword";
import EmployeeRegister from "../pages/register/EmployeeRegister";
import EmployerRegister from "../pages/register/EmployerRegister";
import AdminRegister from "../pages/register/AdminRegister";

// Employee Dashboard Pages
import EmployeeDashboard from "../pages/employee/Dashboard";
import EmployeeBrowseJobs from "../pages/employee/BrowseJobs";
import EmployeeApplications from "../pages/employee/MyApplications";
import ApplicationDetail from "../pages/employee/ApplicationDetail";
import EmployeeSavedJobs from "../pages/employee/SavedJobs";
import EmployeeProfilePage from "../pages/employee/Profile";
import EmployeeDocumentsPage from "../pages/employee/Documents";
import EmployeeCompanies from "../pages/employee/Companies";
import EmployeeCompanyDetail from "../pages/employee/CompanyDetail";
import PortalMessages from "../pages/portal/Messages";

// Employer Dashboard Pages
import EmployerDashboard from "../pages/employer/Dashboard";
import EmployerPostJob from "../pages/employer/PostJob";
import EmployerActiveJobs from "../pages/employer/ActiveJobs";
import EmployerCandidatePool from "../pages/employer/CandidatePool";
import EmployerApplicationsInbox from "../pages/employer/ApplicationsInbox";
import EmployerAnalytics from "../pages/employer/Analytics";

// Admin Dashboard Pages
import AdminDashboard from "../pages/admin/Dashboard";
import AdminManageWorkers from "../pages/admin/ManageWorkers";
import AdminManageEmployers from "../pages/admin/ManageEmployers";
import AdminJobPostings from "../pages/admin/JobPostings";
import AdminVerificationQueue from "../pages/admin/VerificationQueue";
import AdminPlatformAnalytics from "../pages/admin/PlatformAnalytics";
import AdminAuditLog from "../pages/admin/AuditLog";

// Route guard & Layouts
import ProtectedRoute from "../components/auth/ProtectedRoute";
import EmployeeLayout from "../layouts/EmployeeLayout";
import EmployerLayout from "../layouts/EmployerLayout";
import AdminLayout from "../layouts/AdminLayout";
import { useAuth } from "../hooks/useAuth";
import PublicLayout from "../layouts/PublicLayout";
import LandingPage from "../pages/job-engine/LandingPage";
import SearchEnginePage from "../pages/job-engine/SearchEnginePage";
import JobDetailPage from "../pages/job-engine/JobDetailPage";
import Spinner from "../components/ui/Spinner";

const AudienceOverviewPage = lazy(() => import("../pages/public/AudienceOverviewPage"));

const AudiencePageFallback = () => (
  <div className="flex min-h-[70dvh] items-center justify-center bg-background" role="status" aria-label="Loading page">
    <div className="flex flex-col items-center gap-3">
      <Spinner size="lg" />
      <span className="text-xs font-semibold text-text-muted">Preparing your experience…</span>
    </div>
  </div>
);

export const AppRouter: React.FC = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <span className="text-sm font-bold text-text-secondary animate-pulse uppercase tracking-widest">
          Loading Application...
        </span>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/for-employees" element={<Suspense fallback={<AudiencePageFallback />}><AudienceOverviewPage audience="employee" /></Suspense>} />
        <Route path="/for-employers" element={<Suspense fallback={<AudiencePageFallback />}><AudienceOverviewPage audience="employer" /></Suspense>} />
        <Route path="/jobs" element={<SearchEnginePage />} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register/employee" element={<EmployeeRegister />} />
      <Route path="/register/employer" element={<EmployerRegister />} />
      <Route path="/register/admin" element={<AdminRegister />} />

      {/* Employee Dashboard Routes */}
      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRoles={["employee"]}>
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="browse-jobs" element={<EmployeeBrowseJobs />} />
        <Route path="companies" element={<EmployeeCompanies />} />
        <Route path="companies/:id" element={<EmployeeCompanyDetail />} />
        <Route path="applications" element={<EmployeeApplications />} />
        <Route path="applications/:id" element={<ApplicationDetail />} />
        <Route path="saved" element={<EmployeeSavedJobs />} />
        <Route path="profile" element={<EmployeeProfilePage />} />
        <Route path="documents" element={<EmployeeDocumentsPage />} />
        <Route path="messages" element={<PortalMessages />} />
      </Route>

      {/* Employer Dashboard Routes */}
      <Route
        path="/employer"
        element={
          <ProtectedRoute allowedRoles={["employer"]}>
            <EmployerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<EmployerDashboard />} />
        <Route path="post-job" element={<EmployerPostJob />} />
        <Route path="jobs" element={<EmployerActiveJobs />} />
        <Route path="candidates" element={<EmployerCandidatePool />} />
        <Route path="applications" element={<EmployerApplicationsInbox />} />
        <Route path="analytics" element={<EmployerAnalytics />} />
        <Route path="messages" element={<PortalMessages />} />
      </Route>

      {/* Admin Dashboard Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="workers" element={<AdminManageWorkers />} />
        <Route path="employers" element={<AdminManageEmployers />} />
        <Route path="jobs" element={<AdminJobPostings />} />
        <Route path="verifications" element={<AdminVerificationQueue />} />
        <Route path="analytics" element={<AdminPlatformAnalytics />} />
        <Route path="audit-log" element={<AdminAuditLog />} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
export default AppRouter;
