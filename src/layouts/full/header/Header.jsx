import React, { useState, useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Bell,
  RefreshCw,
  Moon,
  Sun,
  ChevronRight,
  Search,
  CornerDownLeft,
} from "lucide-react";
import { useTheme as useAppTheme } from "@/contexts/ThemeContext";
import { useApp } from "@/contexts/AppContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import Profile from "./Profile";
import Menuitems from "../sidebar/MenuItems";

const Header = ({ collapsed, onToggleCollapse, onOpenMobile }) => {
  const navigate = useNavigate();
  const { App, permissions } = useApp();
  const { darkMode, toggleDarkMode } = useAppTheme();
  const [bot, setBot] = useState({ namebot: "NameBot" });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const searchBoxRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  useEffect(() => {
    if (App?.configbot) setBot(App.configbot);
  }, [App]);

  const permisos = useMemo(
    () => (permissions instanceof Map ? Array.from(permissions.values()) : []),
    [permissions],
  );

  const fullMenu = useMemo(() => {
    const hasModulePermission = (moduleId) =>
      permisos.find((item) => item.id === moduleId)?.is_active === true;

    const permittedModules = Object.values(Menuitems).flatMap((menu) => {
      if (menu.id === "metricas" || menu.id === "sesion") return menu.routes || [];
      return hasModulePermission(menu.id) ? menu.routes || [] : [];
    });

    return permittedModules.filter((item) => !item.navlabel && (item.href || item.path));
  }, [permisos]);

  const searchResults = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return fullMenu.slice(0, 7);
    return fullMenu
      .filter((item) => {
        const haystack = [item.title, item.name, item.href].filter(Boolean).join(" ").toLowerCase();
        return haystack.includes(term);
      })
      .slice(0, 8);
  }, [fullMenu, searchTerm]);

  const openSearch = () => {
    setSearchOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchTerm("");
  };

  const openMobileSearch = () => {
    setMobileSearchOpen(true);
    setTimeout(() => mobileSearchInputRef.current?.focus(), 0);
  };

  const closeMobileSearch = () => {
    setMobileSearchOpen(false);
    setSearchTerm("");
  };

  const handleSearchNavigate = (item) => {
    navigate(item.href || item.path);
    closeSearch();
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
      if (event.key === "Escape" && searchOpen) closeSearch();
      if (event.key === "Escape" && mobileSearchOpen) closeMobileSearch();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileSearchOpen, searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        closeSearch();
      }
    };
    if (searchOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchOpen]);

  return (
    <header className="layout-header sticky top-0 z-40 h-[60px] bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="mx-auto flex h-full w-full max-w-screen-2xl items-center gap-2 px-4 md:px-6">
        {/* Hamburger / collapse toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground lg:hidden"
          onClick={onOpenMobile}
          aria-label="Abrir menú"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:flex h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={onToggleCollapse}
          aria-label="Toggle sidebar"
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Breadcrumb */}
        <div className="hidden md:flex items-center gap-1.5 text-sm">
          <span className="text-muted-foreground font-medium">Panel</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
          <span className="font-semibold text-foreground">{bot?.namebot || "NameBot"}</span>
        </div>

        <div className="flex-1" />

        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={openMobileSearch}
          aria-label="Buscar módulo o vista"
        >
          <Search className="h-4 w-4" />
        </Button>

        {/* Search bar */}
        <div className="hidden lg:block relative" ref={searchBoxRef}>
          <div
            onClick={openSearch}
            className={cn(
              "flex items-center gap-2 h-9 w-[280px] rounded-full border border-border/15 bg-background/70 px-3 text-sm text-muted-foreground appearance-none shadow-sm cursor-text backdrop-blur-md",
              "hover:border-border/25 transition-colors cursor-text",
              searchOpen && "ring-1 ring-primary/15 border-primary/15",
            )}
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Buscar módulo o vista..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (!searchOpen) setSearchOpen(true);
              }}
              onFocus={openSearch}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults[0]) {
                  e.preventDefault();
                  handleSearchNavigate(searchResults[0]);
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  closeSearch();
                }
              }}
              className="flex-1 min-w-0 appearance-none border-0 bg-transparent outline-none shadow-none ring-0 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-0"
            />
            {/* <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-border/60 bg-muted px-1.5 font-mono text-[10px] text-muted-foreground">
            Ctrl K
          </kbd> */}
          </div>

          {searchOpen && (
            <div className="absolute top-[calc(100%+8px)] left-0 w-[360px] max-w-[calc(100vw-2rem)] rounded-xl border border-border/60 bg-popover/92 backdrop-blur-xl shadow-2xl z-50 py-1">
              <div className="px-3 py-2 text-xs font-semibold text-muted-foreground border-b border-border mb-1">
                Búsqueda rápida
              </div>
              {searchResults.length ? (
                searchResults.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={`${item.href || item.path}-${item.title}`}
                      onClick={() => handleSearchNavigate(item)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-xl border border-border/10 bg-muted/35 hover:bg-accent/70 hover:border-primary/15 transition-colors shadow-none"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border/10 bg-background shrink-0 shadow-none">
                        {Icon ? (
                          <Icon size={14} strokeWidth={1.75} />
                        ) : (
                          <Search className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="flex-1 text-left">
                        <span className="block font-medium text-foreground">
                          {item.title || item.name}
                        </span>
                        <span className="block text-xs text-muted-foreground truncate">
                          {item.href || item.path}
                        </span>
                      </span>
                      <CornerDownLeft className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-2 text-sm text-muted-foreground">
                  No se encontraron resultados
                </p>
              )}
            </div>
          )}
        </div>

        <Dialog open={mobileSearchOpen} onOpenChange={(open) => !open && closeMobileSearch()}>
          <DialogContent className="max-w-sm mx-4 bg-background/95 backdrop-blur-xl border border-border/60">
            <DialogHeader>
              <DialogTitle>Buscar módulo o vista</DialogTitle>
              <DialogDescription>
                Escribe para encontrar rápido pantallas, módulos o vistas del panel.
              </DialogDescription>
            </DialogHeader>

            <div className="px-6 pb-2 space-y-3">
              <Input
                ref={mobileSearchInputRef}
                placeholder="Escribe para filtrar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults[0]) {
                    e.preventDefault();
                    handleSearchNavigate(searchResults[0]);
                    closeMobileSearch();
                  }
                  if (e.key === "Escape") {
                    e.preventDefault();
                    closeMobileSearch();
                  }
                }}
                className="rounded-lg"
              />

              <div className="max-h-[50vh] overflow-auto space-y-1">
                {searchResults.length ? (
                  searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        type="button"
                        key={`${item.href || item.path}-${item.title}`}
                        onClick={() => {
                          handleSearchNavigate(item);
                          closeMobileSearch();
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-muted shrink-0">
                          {Icon ? (
                            <Icon size={14} strokeWidth={1.75} />
                          ) : (
                            <Search className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-medium text-foreground truncate">
                            {item.title || item.name}
                          </span>
                          <span className="block text-xs text-muted-foreground truncate">
                            {item.href || item.path}
                          </span>
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <p className="py-4 text-center text-sm text-muted-foreground">Sin resultados</p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="ghost" size="sm" onClick={closeMobileSearch}>
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-8 w-8 text-muted-foreground hover:text-foreground"
              aria-label="Notificaciones"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive border border-background" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[340px]">
            <DropdownMenuLabel>Notificaciones</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-3 py-4 text-sm text-muted-foreground text-center">
              No hay notificaciones
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Reload */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={() => window.location.reload()}
          aria-label="Recargar página"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={toggleDarkMode}
          aria-label={darkMode ? "Modo claro" : "Modo oscuro"}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <Separator orientation="vertical" className="h-6 opacity-40" />

        {/* Bot chip */}
        <div className="hidden md:flex items-center gap-2 rounded-md border border-border/60 bg-card px-2.5 py-1.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
            {(bot?.namebot || "NB").slice(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[12px] font-semibold text-foreground leading-none">
              {bot?.namebot || "NameBot"}
            </span>
            <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
              {bot?.info?.phoneBot || "—"}
            </span>
          </div>
        </div>

        {/* Profile */}
        <Profile />
      </div>
    </header>
  );
};

Header.propTypes = {
  collapsed: PropTypes.bool,
  onToggleCollapse: PropTypes.func,
  onOpenMobile: PropTypes.func,
};

export default Header;
