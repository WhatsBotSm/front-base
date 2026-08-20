import React, { useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  PATH_AGENDA,
  PATH_ADMIN,
  PATH_BOT,
  PATH_COLABS,
  PATH_DASHBOARD,
  PATH_DESCUENTO,
  PATH_NOTIFICACION,
  PATH_PAQUETE,
  PATH_PEDIDO,
  PATH_PRODUCTOS,
  PATH_PROVEEDORES,
  PATH_SUSCRIPCIONES,
} from "@/routes/Paths";
import { evaluateSubscription, isModuleAllowedBySubscription } from "@/utils/subscriptionStatus.js";

const allowedPaths = [PATH_BOT.configura.path.nav, PATH_SUSCRIPCIONES.pagos.path.nav];

const routeModuleMatchers = [
  { moduleId: "metricas", roots: [PATH_DASHBOARD.root.path] },
  { moduleId: "cuenta", roots: [PATH_BOT.root.path] },
  { moduleId: "productos", roots: [PATH_PRODUCTOS.root.path] },
  { moduleId: "paquetes", roots: [PATH_PAQUETE.root.path] },
  { moduleId: "pedidos", roots: [PATH_PEDIDO.root.path] },
  { moduleId: "descuento", roots: [PATH_DESCUENTO.root.path] },
  { moduleId: "proveedores", roots: [PATH_PROVEEDORES.root.path] },
  { moduleId: "suscripcion", roots: [PATH_SUSCRIPCIONES.root.path] },
  { moduleId: "notificacion", roots: [PATH_NOTIFICACION.root.path] },
  { moduleId: "agenda", roots: [PATH_AGENDA.root.path] },
  { moduleId: "colabs", roots: [PATH_COLABS.root.path] },
  { moduleId: "admin", roots: [PATH_ADMIN.root.path] },
];

const getRouteModuleId = (pathname = "") =>
  routeModuleMatchers.find(({ roots }) => roots.some((root) => pathname.startsWith(root)))
    ?.moduleId || null;

const SubscriptionGate = ({ children }) => {
  const { App } = useApp();
  const location = useLocation();
  const subscriptionState = useMemo(
    () => evaluateSubscription(App?.subscription),
    [App?.subscription],
  );
  const currentModuleId = useMemo(() => getRouteModuleId(location.pathname), [location.pathname]);
  const moduleAccess = useMemo(
    () => isModuleAllowedBySubscription(App?.subscription, currentModuleId),
    [App?.subscription, currentModuleId],
  );

  const isAllowedPath = allowedPaths.some((path) => location.pathname.startsWith(path));
  if (isAllowedPath) {
    return children;
  }

  if (!subscriptionState.locked && moduleAccess !== false) {
    return children;
  }

  return (
    <Navigate
      to={PATH_BOT.configura.path.nav}
      replace
      state={{ tab: "Suscripcion", source: moduleAccess === false ? "plan" : "subscription" }}
    />
  );
};

export default SubscriptionGate;
