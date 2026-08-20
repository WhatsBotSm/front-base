import React from "react";
import { useApp } from "@/contexts/AppContext.jsx";

const ProtectedRoute = ({ module, action, children }) => {
  const { App, permissions } = useApp();

  const hasPermission = permissions[module]?.[action]?.is_active === "1";

  return hasPermission ? children : <p>No tienes permiso para acceder a esta sección.</p>;
};

export default ProtectedRoute;
