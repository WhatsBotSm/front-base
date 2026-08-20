const PENDING_AUTH_KEY = "pendingAuthSession";

const readStorage = () => {
  if (typeof window === "undefined") return null;

  const rawValue = window.sessionStorage.getItem(PENDING_AUTH_KEY);
  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue);
  } catch (_error) {
    window.sessionStorage.removeItem(PENDING_AUTH_KEY);
    return null;
  }
};

export const isPendingAuthSessionValid = (session) => {
  if (!session) return false;

  const requiredFields = [
    "username",
    "password",
    "countryCode",
    "sessionApp",
    "timeSession",
    "firma",
  ];

  return (
    requiredFields.every((field) => {
      const value = session[field];
      return typeof value === "string" || typeof value === "number";
    }) &&
    typeof session.loginState === "object" &&
    session.loginState !== null
  );
};

export const readPendingAuthSession = () => {
  const session = readStorage();
  return isPendingAuthSessionValid(session) ? session : null;
};

export const savePendingAuthSession = (session) => {
  if (typeof window === "undefined") return;

  window.sessionStorage.setItem(PENDING_AUTH_KEY, JSON.stringify(session));
};

export const clearPendingAuthSession = () => {
  if (typeof window === "undefined") return;

  window.sessionStorage.removeItem(PENDING_AUTH_KEY);
};
