import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import Logo from "../shared/logo/LogoSidebar";
import SidebarItems from "./SidebarItems";

const SIDEBAR_W = 288;
const SIDEBAR_W_COLLAPSED = 80;

const SidebarInner = ({ collapsed, onToggleCollapse, onMobileItemClick }) => (
  <div className="layout-sidebar flex h-full flex-col bg-sidebar/88 backdrop-blur-xl border-r border-sidebar-border/60 shadow-sm">
    {/* Logo */}
    <div
      className={cn(
        "flex items-center min-h-[60px] transition-all duration-300",
        collapsed ? "justify-center px-3" : "px-4",
      )}
    >
      <Logo collapsed={collapsed} />
    </div>

    {/* Nav items */}
    <ScrollArea className="flex-1 py-2 overflow-x-hidden">
      <SidebarItems collapsed={collapsed} onMobileItemClick={onMobileItemClick} />
    </ScrollArea>

    {/* Collapse toggle */}
    <div className={cn("p-2 pb-3 flex", collapsed ? "justify-center" : "justify-end")}>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleCollapse}
        className="h-8 w-8 text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </Button>
    </div>
  </div>
);

const Sidebar = ({ collapsed, width, mobileOpen, onMobileClose, onToggleCollapse }) => {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="relative z-10 hidden lg:flex flex-col flex-shrink-0 transition-all duration-300"
        style={{ width }}
      >
        <div className="sticky top-0 h-screen overflow-hidden">
          <SidebarInner
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
            onMobileItemClick={undefined}
          />
        </div>
      </aside>

      {/* Mobile sidebar (Sheet) */}
      <Sheet open={mobileOpen} onOpenChange={(open) => !open && onMobileClose()}>
        <SheetContent
          side="left"
          className="p-0 w-[288px] bg-sidebar/92 backdrop-blur-xl border-r border-sidebar-border/60 shadow-2xl"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Menú de navegación</SheetTitle>
          </SheetHeader>
          <SidebarInner
            collapsed={false}
            onToggleCollapse={() => {}}
            onMobileItemClick={onMobileClose}
          />
        </SheetContent>
      </Sheet>
    </>
  );
};

export default Sidebar;
