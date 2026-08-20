export const SESSION_ACTIVITY_STORAGE_KEY = "whtsbt.session.lastActivityAt";

export const SESSION_IDLE_WARNING_MS = 2 * 60 * 1000;
export const SESSION_IDLE_LOGOUT_MS = 5 * 60 * 1000;
export const SESSION_WARNING_LEAD_MS = 2 * 60 * 1000;

const DEFAULT_AUTH_COOKIE_NAME = "_auth";
const DEFAULT_REFRESH_COOKIE_SUFFIX = "_refresh";
const DEFAULT_AUTH_TIME_SUFFIX = "_storage";
const DEFAULT_REFRESH_TIME_SUFFIX = "_time";

const toDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
};

const parseCookie = (cookieString, cookieName) => {
  if (!cookieString || !cookieName) return null;

  const escapedName = cookieName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = cookieString.match(new RegExp(`(?:^|;\\s*)${escapedName}=([^;]*)`));
  if (!match) return null;

  return decodeURIComponent(match[1]);
};

// Namespacea la key de actividad por idbot (bot activo). Si no se provee idbot,
// cae a la key global (compatibilidad con el comportamiento previo).
export const getSessionActivityStorageKey = (idbot) => {
  if (idbot === undefined || idbot === null || idbot === "") {
    return SESSION_ACTIVITY_STORAGE_KEY;
  }
  return `${SESSION_ACTIVITY_STORAGE_KEY}.${idbot}`;
};

export const readStoredSessionActivity = (idbot) => {
  if (typeof window === "undefined") return null;

  const storageKey = getSessionActivityStorageKey(idbot);
  const storedValue = window.localStorage.getItem(storageKey);
  if (!storedValue) return null;

  const parsedValue = Number(storedValue);
  return Number.isFinite(parsedValue) ? parsedValue : null;
};

export const writeSessionActivity = (timestamp = Date.now(), idbot) => {
  if (typeof window === "undefined") return null;

  const parsedTimestamp = Number(timestamp);
  if (!Number.isFinite(parsedTimestamp)) return null;

  const storageKey = getSessionActivityStorageKey(idbot);
  window.localStorage.setItem(storageKey, String(parsedTimestamp));
  return parsedTimestamp;
};

export const clearStoredSessionActivity = (idbot) => {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(getSessionActivityStorageKey(idbot));
};

export const readAuthKitSessionWindow = ({
  cookieString = typeof document !== "undefined" ? document.cookie : "",
  authName = DEFAULT_AUTH_COOKIE_NAME,
} = {}) => {
  const authTokenCookie = parseCookie(cookieString, authName);
  const authTimeCookie = parseCookie(cookieString, `${authName}${DEFAULT_AUTH_TIME_SUFFIX}`);
  const refreshTokenCookie = parseCookie(cookieString, `${authName}${DEFAULT_REFRESH_COOKIE_SUFFIX}`);
  const refreshTimeCookie = parseCookie(cookieString, `${authName}${DEFAULT_REFRESH_COOKIE_SUFFIX}${DEFAULT_REFRESH_TIME_SUFFIX}`);

  return {
    authToken: authTokenCookie,
    authExpiresAt: toDate(authTimeCookie),
    refreshToken: refreshTokenCookie,
    refreshExpiresAt: toDate(refreshTimeCookie),
    hasAuthToken: Boolean(authTokenCookie),
    hasRefreshToken: Boolean(refreshTokenCookie && refreshTimeCookie),
  };
};

export const getSessionLifecycleState = ({
  now = Date.now(),
  lastActivityAt,
  authExpiresAt,
  refreshExpiresAt,
  hasAuthToken = true,
  idleWarningMs = SESSION_IDLE_WARNING_MS,
  idleLogoutMs = SESSION_IDLE_LOGOUT_MS,
} = {}) => {
  const safeLastActivityAt = Number(lastActivityAt);
  const safeNow = Number(now);
  const idleAnchor = Number.isFinite(safeLastActivityAt) ? safeLastActivityAt : safeNow;
  const idleTimeMs = Math.max(0, safeNow - idleAnchor);
  const authExpiryTime = toDate(authExpiresAt)?.getTime() ?? null;
  const refreshExpiryTime = toDate(refreshExpiresAt)?.getTime() ?? null;
  const authIsAlive = authExpiryTime ? authExpiryTime > safeNow : Boolean(hasAuthToken);
  const refreshIsAlive = refreshExpiryTime ? refreshExpiryTime > safeNow : false;
  const canRecover = refreshIsAlive;
  const warningThreshold = Math.min(idleWarningMs, Math.max(0, idleLogoutMs - SESSION_WARNING_LEAD_MS));
  const shouldWarn = idleTimeMs >= warningThreshold && idleTimeMs < idleLogoutMs;
  const shouldClose = idleTimeMs >= idleLogoutMs;
  const tokenWindowExpired = (!hasAuthToken || !authIsAlive) && !canRecover;

  if (tokenWindowExpired || (!canRecover && shouldClose)) {
    return {
      phase: "expired",
      idleTimeMs,
      canRecover,
      shouldWarn: true,
      shouldClose: true,
      reason: "no-refresh-token",
      secondsUntilClose: 0,
    };
  }

  if (canRecover && (shouldClose || !authIsAlive)) {
    return {
      phase: "recoverable",
      idleTimeMs,
      canRecover: true,
      shouldWarn: true,
      shouldClose: false,
      reason: !authIsAlive ? "auth-expired-refresh-valid" : "idle-limit-reached-refresh-valid",
      secondsUntilClose: null,
    };
  }

  if (shouldWarn) {
    return {
      phase: "warning",
      idleTimeMs,
      canRecover,
      shouldWarn: true,
      shouldClose: false,
      reason: "inactivity-warning",
      secondsUntilClose: Math.max(0, Math.ceil((idleLogoutMs - idleTimeMs) / 1000)),
    };
  }

  return {
    phase: "active",
    idleTimeMs,
    canRecover,
    shouldWarn: false,
    shouldClose: false,
    reason: "active",
    secondsUntilClose: Math.max(0, Math.ceil((idleLogoutMs - idleTimeMs) / 1000)),
  };
};

export const formatSessionCountdown = (seconds) => {
  const safeSeconds = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;

  if (minutes <= 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${String(remainingSeconds).padStart(2, "0")}s`;
};
