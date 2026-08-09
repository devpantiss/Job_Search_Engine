/**
 * EmployeeLayout.tsx — Blue-themed Worker Portal shell
 */
import React from "react";
import ResponsivePortalLayout from "./ResponsivePortalLayout";
import {
  LayoutDashboard,
  Search,
  FileText,
  Heart,
  UserCircle,
  MessageCircle,
  Building2,
} from "lucide-react";

export const EmployeeLayout: React.FC = () => {
  const navItems = [
    { label: "Home", desktopLabel: "Overview", icon: LayoutDashboard, path: "/employee/dashboard" },
    { label: "Find Jobs", shortLabel: "Jobs", icon: Search, path: "/employee/browse-jobs" },
    { label: "Companies", icon: Building2, path: "/employee/companies" },
    { label: "Applications", shortLabel: "Activity", icon: FileText, path: "/employee/applications" },
    { label: "Saved Jobs", shortLabel: "Saved", icon: Heart, path: "/employee/saved" },
    { label: "Messages", icon: MessageCircle, path: "/employee/messages" },
    { label: "Profile", icon: UserCircle, path: "/employee/profile" },
  ];

  return (
    <ResponsivePortalLayout
      items={navItems}
      theme="blue"
      mobileRoleLabel="Worker app"
      desktopRoleLabel="Worker Portal"
      roleBadgeText="Worker"
      roleBadgeColor="bg-primary/12 text-primary border-primary/25"
    />
  );
};

export default EmployeeLayout;
