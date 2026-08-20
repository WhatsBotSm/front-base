// src/lib/analytics.js
import {
  logEvent as fbLogEvent,
  setUserId as fbSetUserId,
  setUserProperties as fbSetUserProperties,
} from "firebase/analytics";
import { analytics } from "./config";

export const logEventSafe = (name, params = {}) => {
  if (!analytics) return;
  try {
    fbLogEvent(analytics, name, params);
  } catch (e) {
    console.warn("Analytics log failed:", e?.message || e);
  }
};

export const identifyUser = (uid, props = {}) => {
  if (!analytics) return;
  try {
    fbSetUserId(analytics, uid);
    fbSetUserProperties(analytics, props);
  } catch (e) {
    console.warn("setUser failed", e);
  }
};

export function getGaClientId() {
  if (typeof document === "undefined") return null;
  const gaCookie = document.cookie.split("; ").find((row) => row.startsWith("_ga="));
  if (!gaCookie) return null;
  const value = decodeURIComponent(gaCookie.split("=")[1] || "");
  const parts = value.split(".");
  if (parts.length >= 4) {
    return `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  }
  return null;
}

export const RegisterScreenViewEvent = (screenName = "", params = {}) => {
  params = {
    screen_name: screenName,
    screen_class: screenName,
    ...params,
  };
  fbLogEvent("screen_view", params);
};
