import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Info } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useFirebase } from "@/contexts/FirebaseContext";
import { useSignOut } from "react-auth-kit";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import { Skeleton } from "@/components/ui/skeleton";
import NavItem from "./NavItem";
import NavGroup from "./NavGroup/NavGroup";
import Menuitems from "./MenuItems";
import { evaluateSubscription } from "@/utils/subscriptionStatus.js";

const NavSkeleton = () => (
  <div className="px-3 pt-3 space-y-1">
    {[...Array(9)].map((_, i) => (
      <div key={i} className="flex items-center gap-3 py-1.5 px-2">
        <Skeleton className="h-5 w-5 rounded" />
        <Skeleton className="h-3.5 rounded" style={{ width: `${110 - (i % 3) * 24}px` }} />
      </div>
    ))}
  </div>
);

const SidebarItems = ({ collapsed = false, onMobileItemClick }) => {
  const { App, getCollections, updAppPermissions, resolveCollectionPath } = useApp();
  const { perfil_access_id } = App || {};
  const perfilAccessView = useMemo(() => {
    if (!App?.idbot) return undefined;
    return getCollections(App.idbot)?.perfil_access_view;
  }, [App?.idbot, getCollections]);
  const isReady = Boolean(perfil_access_id && perfilAccessView?.collectionName);

  const dynamicRefPermisos = useMemo(() => {
    if (!isReady) return "";
    return resolveCollectionPath(perfilAccessView.collectionName, {
      perfil: perfil_access_id,
    });
  }, [isReady, perfil_access_id, perfilAccessView?.collectionName, resolveCollectionPath]);

  const collectionPermisos = useMemo(() => {
    if (!dynamicRefPermisos) return { collectionName: "" };
    return {
      ...perfilAccessView,
      collectionName: dynamicRefPermisos,
      realTime: true,
      updateContext: updAppPermissions,
    };
  }, [perfilAccessView, dynamicRefPermisos, updAppPermissions]);

  const { rowsMap: permisosView, isLoading, error } = useFirestoreQuery(collectionPermisos) || {};

  if (!isReady || isLoading) return <NavSkeleton />;

  if (error) {
    return (
      <div className="mx-3 mt-3 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Error al cargar los permisos
      </div>
    );
  }

  if (!permisosView?.size) {
    return (
      <div className="mx-3 mt-3 flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-2 text-xs text-muted-foreground">
        <Info className="h-4 w-4 shrink-0" />
        No hay permisos disponibles
      </div>
    );
  }

  return (
    <SidebarContentView
      permisosView={permisosView}
      collapsed={collapsed}
      onMobileItemClick={onMobileItemClick}
    />
  );
};

export default SidebarItems;

const hasModulePermission = (permissions, moduleId) =>
  permissions.find((p) => p.id === moduleId)?.is_active === true;

const SidebarContentView = ({ permisosView, collapsed, onMobileItemClick }) => {
  const { App, updApp } = useApp();
  const permisos = Array.from(permisosView.values());
  const signOut = useSignOut();
  const { logoutFb } = useFirebase();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const subscriptionState = useMemo(
    () => evaluateSubscription(App?.subscription),
    [App?.subscription],
  );

  const logout = async () => {
    try {
      await updApp(null);
      await logoutFb();
      signOut();
      navigate("/auth/login", { replace: true });
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }
  };

  const handleItemClick = (item) => {
    if (item.title === "Salir") logout();
    else {
      navigate(item.href || item.path);
      onMobileItemClick?.();
    }
  };

  const filteredMenu = useMemo(() => {
    if (!permisos.length) return [];
    const activeModules = Object.values(Menuitems).filter((menu) =>
      hasModulePermission(permisos, menu.id),
    );
    const allowedModules = subscriptionState.locked
      ? activeModules.filter((menu) => menu.id === "cuenta")
      : activeModules;

    return allowedModules.flatMap((menu) => {
      const permisoData = permisos.find((p) => p.id === menu.id) || {};
      const moduleHeader = {
        navlabel: true,
        subheader: permisoData.name || menu.id,
        ...permisoData,
      };
      const moduleItems =
        menu.routes?.filter((r) => !r.navlabel).map((r) => ({ ...r, ...permisoData })) || [];
      return [moduleHeader, ...moduleItems];
    });
  }, [permisos, subscriptionState.locked]);

  const fullMenu = useMemo(
    () => [
      ...(subscriptionState.locked ? [] : Menuitems.metricas?.routes || []),
      ...filteredMenu,
      ...(Menuitems.sesion?.routes || []),
    ],
    [filteredMenu, subscriptionState.locked],
  );

  return (
    <nav className="px-2 pb-2">
      {fullMenu.map((item, index) =>
        item.subheader ? (
          <NavGroup key={`${item.subheader}-${index}`} item={item} collapsed={collapsed} />
        ) : (
          <NavItem
            key={item.id || index}
            item={item}
            pathDirect={pathname}
            collapsed={collapsed}
            onClick={() => (item.title === "Salir" ? logout() : handleItemClick(item))}
          />
        ),
      )}
    </nav>
  );
};
