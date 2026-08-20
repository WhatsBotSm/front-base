import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSignOut } from "react-auth-kit";
import { useFirebase } from "@/contexts/FirebaseContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import SessionInactivityDialog from "@/components/guards/SessionInactivityDialog.jsx";
import { clearPendingAuthSession } from "@/views/authentication/auth/pendingAuthSession.js";
import {
  SESSION_ACTIVITY_STORAGE_KEY,
  SESSION_IDLE_LOGOUT_MS,
  SESSION_IDLE_WARNING_MS,
  getSessionLifecycleState,
  readAuthKitSessionWindow,
  readStoredSessionActivity,
} from "./sessionLifecycle.js";

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart", "focus"];
const TICK_INTERVAL_MS = 30 * 1000;

const getCurrentActivity = (fallback) => readStoredSessionActivity() ?? fallback ?? Date.now();

export const useSessionInactivity = () => {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const { logoutFb } = useFirebase();
  const { App, clearSessionState, markSessionActivity, lastActivityAt } = useApp();
  const [sessionView, setSessionView] = useState({
    open: false,
    phase: "active",
    canRecover: false,
    idleTimeMs: 0,
    secondsUntilClose: null,
    reason: "active",
  });
  const logoutLockRef = useRef(false);

  const activitySnapshot = useMemo(
    () => getCurrentActivity(lastActivityAt),
    [lastActivityAt],
  );

  const closeSession = useCallback(
    async () => {
      if (logoutLockRef.current) return;
      logoutLockRef.current = true;

      try {
        clearPendingAuthSession();
        clearSessionState();
        await logoutFb();
        signOut();
      } catch (error) {
        console.error("No fue posible cerrar la sesión de forma segura:", error);
      } finally {
        logoutLockRef.current = false;
        navigate("/auth/login", { replace: true });
      }
    },
    [clearSessionState, logoutFb, navigate, signOut],
  );

  const keepSessionAlive = useCallback(() => {
    markSessionActivity();
    setSessionView((current) => ({
      ...current,
      open: false,
      phase: "active",
      reason: "activity-resumed",
    }));
  }, [markSessionActivity]);

  const refreshLifecycleState = useCallback(() => {
    if (!App) return;

    const sessionWindow = readAuthKitSessionWindow();
    const lifecycleState = getSessionLifecycleState({
      lastActivityAt: getCurrentActivity(activitySnapshot),
      authExpiresAt: sessionWindow.authExpiresAt,
      refreshExpiresAt: sessionWindow.refreshExpiresAt,
      hasAuthToken: sessionWindow.hasAuthToken,
      idleWarningMs: SESSION_IDLE_WARNING_MS,
      idleLogoutMs: SESSION_IDLE_LOGOUT_MS,
    });

    if (lifecycleState.shouldClose) {
      closeSession(lifecycleState.reason);
      return;
    }

    setSessionView({
      open: lifecycleState.shouldWarn || lifecycleState.phase === "recoverable",
      phase: lifecycleState.phase,
      canRecover: lifecycleState.canRecover,
      idleTimeMs: lifecycleState.idleTimeMs,
      secondsUntilClose: lifecycleState.secondsUntilClose,
      reason: lifecycleState.reason,
    });
  }, [App, activitySnapshot, closeSession]);

  useEffect(() => {
    if (!App) return;

    if (!readStoredSessionActivity()) {
      markSessionActivity();
    }
  }, [App, markSessionActivity]);

  useEffect(() => {
    if (!App) return undefined;

    const handleActivity = () => {
      if (logoutLockRef.current) return;
      markSessionActivity();
      setSessionView((current) =>
        current.open
          ? {
              ...current,
              open: false,
              phase: "active",
              reason: "activity-resumed",
            }
          : current,
      );
    };

    const handleStorage = (event) => {
      if (event.key === SESSION_ACTIVITY_STORAGE_KEY || event.key === "App") {
        refreshLifecycleState();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        handleActivity();
      }
    };

    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, handleActivity, { passive: true }));
    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) =>
        window.removeEventListener(eventName, handleActivity, { passive: true }),
      );
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [App, markSessionActivity, refreshLifecycleState]);

  useEffect(() => {
    if (!App) return undefined;

    refreshLifecycleState();
    const intervalId = window.setInterval(refreshLifecycleState, TICK_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [App, refreshLifecycleState]);

  const sessionDialog = (
    <SessionInactivityDialog
      open={sessionView.open}
      phase={sessionView.phase}
      idleTimeMs={sessionView.idleTimeMs}
      secondsUntilClose={sessionView.secondsUntilClose}
      canRecover={sessionView.canRecover}
      onKeepAlive={keepSessionAlive}
      onLogout={() => closeSession()}
    />
  );

  return {
    sessionDialog,
    sessionView,
    refreshLifecycleState,
    keepSessionAlive,
    closeSession,
  };
};

export default useSessionInactivity;
