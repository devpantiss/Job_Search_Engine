import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar, { SidebarTheme } from "../components/ui/Sidebar";
import Topbar from "../components/ui/Topbar";
import { useAuth } from "../hooks/useAuth";
import MobileAppLayout, { MobileNavItem } from "./MobileAppLayout";

interface ResponsivePortalLayoutProps {
  items: MobileNavItem[];
  theme: SidebarTheme;
  mobileRoleLabel: string;
  desktopRoleLabel: string;
  roleBadgeText: string;
  roleBadgeColor: string;
}

const DESKTOP_QUERY = "(min-width: 1024px)";

function useDesktopLayout() {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const handleChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return isDesktop;
}

const ResponsivePortalLayout: React.FC<ResponsivePortalLayoutProps> = ({
  items,
  theme,
  mobileRoleLabel,
  desktopRoleLabel,
  roleBadgeText,
  roleBadgeColor,
}) => {
  const isDesktop = useDesktopLayout();
  const { logout } = useAuth();

  if (!isDesktop) {
    return <MobileAppLayout items={items} theme={theme} roleLabel={mobileRoleLabel} />;
  }

  const desktopItems = items.map(({ desktopLabel, ...item }) => ({
    ...item,
    label: desktopLabel ?? item.label,
  }));

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar
        items={desktopItems}
        onLogout={logout}
        theme={theme}
        roleLabel={desktopRoleLabel}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          theme={theme}
          roleBadgeText={roleBadgeText}
          roleBadgeColor={roleBadgeColor}
        />
        <main
          id="main-content"
          className="flex-1 overflow-y-auto bg-background p-6 md:p-8"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ResponsivePortalLayout;
