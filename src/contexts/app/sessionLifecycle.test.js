import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import {
  SESSION_ACTIVITY_STORAGE_KEY,
  readAuthKitSessionWindow,
  readStoredSessionActivity,
  writeSessionActivity,
  clearStoredSessionActivity,
  getSessionActivityStorageKey,
  getSessionLifecycleState,
} from "./sessionLifecycle.js";

describe("sessionLifecycle", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-26T12:00:00.000Z"));
    window.localStorage.clear();
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get: () => "",
      set: vi.fn(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("guarda y lee la última actividad", () => {
    writeSessionActivity(1234567890);
    expect(readStoredSessionActivity()).toBe(1234567890);
    expect(window.localStorage.getItem(SESSION_ACTIVITY_STORAGE_KEY)).toBe("1234567890");
  });

  it("usa la key global cuando no se provee idbot", () => {
    expect(getSessionActivityStorageKey()).toBe(SESSION_ACTIVITY_STORAGE_KEY);
    expect(getSessionActivityStorageKey(undefined)).toBe(SESSION_ACTIVITY_STORAGE_KEY);
    expect(getSessionActivityStorageKey(null)).toBe(SESSION_ACTIVITY_STORAGE_KEY);
  });

  it("namespacea la key de actividad por idbot", () => {
    expect(getSessionActivityStorageKey(42)).toBe(`${SESSION_ACTIVITY_STORAGE_KEY}.42`);

    writeSessionActivity(1111, 42);
    writeSessionActivity(2222, 99);

    expect(readStoredSessionActivity(42)).toBe(1111);
    expect(readStoredSessionActivity(99)).toBe(2222);
    expect(window.localStorage.getItem(`${SESSION_ACTIVITY_STORAGE_KEY}.42`)).toBe("1111");
    expect(window.localStorage.getItem(`${SESSION_ACTIVITY_STORAGE_KEY}.99`)).toBe("2222");
  });

  it("no mezcla la actividad namespaced con la key global", () => {
    writeSessionActivity(5000); // global (sin idbot)
    writeSessionActivity(7000, 7); // namespaced

    expect(readStoredSessionActivity()).toBe(5000);
    expect(readStoredSessionActivity(7)).toBe(7000);
  });

  it("limpia solo la actividad del idbot indicado", () => {
    writeSessionActivity(1000);
    writeSessionActivity(2000, 7);

    clearStoredSessionActivity(7);

    expect(readStoredSessionActivity(7)).toBeNull();
    expect(readStoredSessionActivity()).toBe(1000);
  });

  it("lee las cookies de auth-kit para detectar expiración y refresh", () => {
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get: () =>
        "_auth=token123; _auth_storage=2026-05-26T13:00:00.000Z; _auth_refresh=refresh123; _auth_refresh_time=2026-05-26T14:00:00.000Z",
    });

    const snapshot = readAuthKitSessionWindow();
    expect(snapshot.authToken).toBe("token123");
    expect(snapshot.hasAuthToken).toBe(true);
    expect(snapshot.refreshToken).toBe("refresh123");
    expect(snapshot.refreshExpiresAt?.toISOString()).toBe("2026-05-26T14:00:00.000Z");
  });

  it("emite warning cuando la inactividad cruza el umbral", () => {
    const state = getSessionLifecycleState({
      lastActivityAt: new Date("2026-05-26T11:45:00.000Z").getTime(),
      authExpiresAt: new Date("2026-05-26T13:00:00.000Z"),
      refreshExpiresAt: new Date("2026-05-26T14:00:00.000Z"),
      hasAuthToken: true,
      now: new Date("2026-05-26T12:00:00.000Z").getTime(),
      idleWarningMs: 5 * 60 * 1000,
      idleLogoutMs: 20 * 60 * 1000,
    });

    expect(state.phase).toBe("warning");
    expect(state.shouldWarn).toBe(true);
    expect(state.shouldClose).toBe(false);
    expect(state.canRecover).toBe(true);
  });

  it("mantiene la sesión recuperable si el refresh sigue vivo aunque el límite de inactividad se supere", () => {
    const state = getSessionLifecycleState({
      lastActivityAt: new Date("2026-05-26T11:30:00.000Z").getTime(),
      authExpiresAt: new Date("2026-05-26T11:59:00.000Z"),
      refreshExpiresAt: new Date("2026-05-26T14:00:00.000Z"),
      hasAuthToken: true,
      now: new Date("2026-05-26T12:00:00.000Z").getTime(),
      idleWarningMs: 5 * 60 * 1000,
      idleLogoutMs: 20 * 60 * 1000,
    });

    expect(state.phase).toBe("recoverable");
    expect(state.canRecover).toBe(true);
    expect(state.shouldClose).toBe(false);
  });

  it("cierra la sesión cuando no hay refresh ni auth válido", () => {
    const state = getSessionLifecycleState({
      lastActivityAt: new Date("2026-05-26T11:30:00.000Z").getTime(),
      authExpiresAt: new Date("2026-05-26T11:31:00.000Z"),
      refreshExpiresAt: null,
      hasAuthToken: false,
      now: new Date("2026-05-26T12:00:00.000Z").getTime(),
      idleWarningMs: 5 * 60 * 1000,
      idleLogoutMs: 20 * 60 * 1000,
    });

    expect(state.phase).toBe("expired");
    expect(state.shouldClose).toBe(true);
    expect(state.canRecover).toBe(false);
  });
});
