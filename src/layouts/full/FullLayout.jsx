import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "./header/Header";
import Sidebar from "./sidebar/Sidebar";
import { useNavigate } from "react-router-dom";
import { useSignOut, useAuthUser, useIsAuthenticated } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext";
// import { useSessionInactivity } from "@/contexts/app/useSessionInactivity.jsx";

const SIDEBAR_W = 288;
const SIDEBAR_W_COLLAPSED = 80;

const FullLayout = () => {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("pw.sidebar") === "collapsed",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const { App } = useApp();
  // const { sessionDialog } = useSessionInactivity();

  useEffect(() => {
    localStorage.setItem("pw.sidebar", collapsed ? "collapsed" : "expanded");
  }, [collapsed]);

  if (!App) {
    return null;
  }

  const sidebarWidth = collapsed ? SIDEBAR_W_COLLAPSED : SIDEBAR_W;

  return (
    <TooltipProvider delayDuration={0}>
      <div className="relative flex min-h-screen overflow-hidden bg-background text-foreground">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-primary/8 blur-3xl" />
          <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-foreground/5 blur-3xl" />
        </div>
        <Sidebar
          collapsed={collapsed}
          width={sidebarWidth}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          onToggleCollapse={() => setCollapsed((v) => !v)}
        />

        <div
          className="relative z-10 flex flex-1 flex-col min-w-0 transition-all duration-300"
          style={{ marginLeft: 0 }}
        >
          <Header
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((v) => !v)}
            onOpenMobile={() => setMobileOpen(true)}
          />
          <main className="flex-1 px-4 md:px-6 pt-6 pb-12 max-w-screen-2xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default FullLayout;
