import React, { createContext, useMemo } from "react";
import { AppSessionProvider, useAppSession } from "./app/AppSessionContext.jsx";
import { AppCollectionsProvider, useAppCollections } from "./app/AppCollectionsContext.jsx";
import { AppUiProvider, useAppUi } from "./app/AppUiContext.jsx";

const AppContext = createContext(null);

const AppBridgeProvider = ({ children }) => {
  const session = useAppSession();
  const collections = useAppCollections();
  const ui = useAppUi();

  const value = useMemo(
    () => ({
      ...session,
      ...collections,
      ...ui,
    }),
    [session, collections, ui],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const AppProvider = ({ children }) => {
  return (
    <AppSessionProvider>
      <AppCollectionsProvider>
        <AppUiProvider>
          <AppBridgeProvider>{children}</AppBridgeProvider>
        </AppUiProvider>
      </AppCollectionsProvider>
    </AppSessionProvider>
  );
};

export const useApp = () => {
  const context = React.useContext(AppContext);
  if (!context) {
    throw new Error("useApp debe estar dentro del proveedor AppContext");
  }
  return context;
};

export { useAppSession, useAppCollections, useAppUi };
