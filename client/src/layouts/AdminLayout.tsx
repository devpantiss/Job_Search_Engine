/**
 * AdminLayout.tsx — Red-themed Admin Control Center shell
 */
import React from "react";
import ResponsivePortalLayout from "./ResponsivePortalLayout";
import {
  LayoutDashboard,
  Users,
  Building2,
  FileStack,
  ShieldAlert,
  BarChart3,
  ScrollText,
} from "lucide-react";

export const AdminLayout: React.FC = () => {
  const navItems = [
    { label: "Home", desktopLabel: "Overview", icon: LayoutDashboard, path: "/admin/dashboard" },
    { label: "Manage Workers", shortLabel: "Workers", icon: Users, path: "/admin/workers" },
    { label: "Manage Employers", shortLabel: "Companies", icon: Building2, path: "/admin/employers" },
    { label: "Job Listings", shortLabel: "Jobs", icon: FileStack, path: "/admin/jobs" },
    { label: "Verification Queue",  icon: ShieldAlert,     path: "/admin/verifications" },
    { label: "Platform Analytics",  icon: BarChart3,       path: "/admin/analytics" },
    { label: "Audit Log",           icon: ScrollText,      path: "/admin/audit-log" },
  ];

  return (
    <ResponsivePortalLayout
      items={navItems}
      theme="red"
      mobileRoleLabel="Admin app"
      desktopRoleLabel="Admin Center"
      roleBadgeText="Admin"
      roleBadgeColor="bg-red-500/10 text-red-400 border-red-500/20"
    />
  );
};

export default AdminLayout;
