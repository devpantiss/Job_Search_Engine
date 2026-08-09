/**
 * EmployerLayout.tsx — Amber-themed Employer Hiring Portal shell
 */
import React from "react";
import ResponsivePortalLayout from "./ResponsivePortalLayout";
import {
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Users,
  InboxIcon,
  BarChart3,
  MessageCircle,
} from "lucide-react";

export const EmployerLayout: React.FC = () => {
  const navItems = [
    { label: "Home", desktopLabel: "Overview", icon: LayoutDashboard, path: "/employer/dashboard" },
    { label: "Post a Job", shortLabel: "Post", icon: PlusCircle, path: "/employer/post-job" },
    { label: "Active Jobs", shortLabel: "Jobs", icon: Briefcase, path: "/employer/jobs" },
    { label: "Candidate Pool", shortLabel: "Talent", icon: Users, path: "/employer/candidates" },
    { label: "Applications Inbox", icon: InboxIcon, path: "/employer/applications" },
    { label: "Messages", icon: MessageCircle, path: "/employer/messages" },
    { label: "Analytics", icon: BarChart3, path: "/employer/analytics" },
  ];

  return (
    <ResponsivePortalLayout
      items={navItems}
      theme="amber"
      mobileRoleLabel="Employer app"
      desktopRoleLabel="Employer Portal"
      roleBadgeText="Employer"
      roleBadgeColor="bg-amber-500/12 text-amber-400 border-amber-500/25"
    />
  );
};

export default EmployerLayout;
