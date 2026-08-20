import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const AppUiContext = createContext(null);

export const AppUiProvider = ({ children }) => {
  const [permissions, setPermissions] = useState(null);
  const [tabsActive, setTabsActive] = useState({});

  const updAppPermissions = useCallback((objPermisos) => {
    setPermissions((prevPermissions) => {
      if (prevPermissions === objPermisos) return prevPermissions;
      return objPermisos;
    });
  }, []);

  const setTabsActiveApp = useCallback((eventName, event) => {
    setTabsActive((tabsState) => ({
      ...tabsState,
      [eventName]: event,
    }));
  }, []);

  const value = useMemo(
    () => ({
      permissions,
      updAppPermissions,
      tabsActive,
      setTabsActiveApp,
    }),
    [permissions, updAppPermissions, tabsActive, setTabsActiveApp],
  );

  return <AppUiContext.Provider value={value}>{children}</AppUiContext.Provider>;
};

export const useAppUi = () => {
  const context = useContext(AppUiContext);
  if (!context) {
    throw new Error("useAppUi debe estar dentro del proveedor AppUiProvider");
  }
  return context;
};
