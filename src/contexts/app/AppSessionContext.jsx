import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuthHeader, useAuthUser } from "react-auth-kit";
import { ofuscaText } from "@/utils/RSABot.js";
import { normalizeAppState } from "./appState.js";
import {
  clearStoredSessionActivity,
  readStoredSessionActivity,
  writeSessionActivity,
} from "./sessionLifecycle.js";

const AppSessionContext = createContext(null);

export const AppSessionProvider = ({ children }) => {
  const authHeader = useAuthHeader();
  const auth = useAuthUser();
  const [App, setApp] = useState(undefined);
  const [keysAppBot] = useState({});
  const [statusBot, setStatusBot] = useState(false);
  const [lastActivityAt, setLastActivityAt] = useState(() => readStoredSessionActivity());
  const activeIdbot = App?.idbot;

  const token = useMemo(() => {
    const tokenAuth = authHeader()?.replace("Bearer", "").trim();
    const bot = auth();

    if (!bot || !tokenAuth) return null;

    return {
      headers: {
        nombre_aplicativo: bot?.namebot || "whtsbt-dashboard",
        identificador_usuario: bot?.idbot || "user-bot",
        idsession: tokenAuth,
      },
    };
  }, [auth, authHeader]);

  const updApp = useCallback(async (objApp) => {
    if (objApp) {
      const safeApp = normalizeAppState(objApp);
      localStorage.setItem("App", JSON.stringify(safeApp));
      setApp(safeApp);
      return;
    }

    localStorage.removeItem("App");
    setApp(undefined);
  }, []);

  const updStatusBot = useCallback(
    async (stBot) => {
      if (!App) return;
      const configbot = App?.configbot || {};
      return updApp({ ...App, configbot: { ...configbot, status: stBot } });
    },
    [App, updApp],
  );

  const SvcGetKeysApp = useCallback(async () => keysAppBot, [keysAppBot]);

  useEffect(() => {
    const appLocal = JSON.parse(localStorage.getItem("App"));
    if (!App && appLocal?.configbot) {
      setApp(normalizeAppState(appLocal));
    }
  }, [App]);

  useEffect(() => {
    setStatusBot(App?.configbot?.status ?? App?.status ?? false);
  }, [App]);

  // Re-lee la última actividad cuando cambia el idbot activo, para que la
  // sesión por inactividad quede aislada por bot (con fallback a la key
  // global si activeIdbot es undefined).
  useEffect(() => {
    setLastActivityAt(readStoredSessionActivity(activeIdbot));
  }, [activeIdbot]);

  const markSessionActivity = useCallback(
    (timestamp = Date.now()) => {
      const storedTimestamp = writeSessionActivity(timestamp, activeIdbot);
      setLastActivityAt(storedTimestamp);
      return storedTimestamp;
    },
    [activeIdbot],
  );

  const clearSessionState = useCallback(async () => {
    clearStoredSessionActivity(activeIdbot);
    setLastActivityAt(null);
    return updApp(null);
  }, [activeIdbot, updApp]);

  const value = useMemo(
    () => ({
      App,
      token,
      keysAppBot,
      statusBot,
      ofuscaText,
      updApp,
      updStatusBot,
      SvcGetKeysApp,
      lastActivityAt,
      markSessionActivity,
      clearSessionState,
    }),
    [
      App,
      token,
      keysAppBot,
      statusBot,
      updApp,
      updStatusBot,
      SvcGetKeysApp,
      lastActivityAt,
      markSessionActivity,
      clearSessionState,
    ],
  );

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
};

export const useAppSession = () => {
  const context = useContext(AppSessionContext);
  if (!context) {
    throw new Error("useAppSession debe estar dentro del proveedor AppSessionProvider");
  }
  return context;
};
