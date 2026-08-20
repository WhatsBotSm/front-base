import { describe, expect, it } from "vitest";
import { normalizeAppState } from "./appState.js";

// Construye un JWT "fake" (sin firma válida) solo para que jwt-decode pueda
// leer su payload, igual que con un token real emitido por el backend.
const buildToken = (payload) => {
  const toBase64Url = (obj) =>
    Buffer.from(JSON.stringify(obj)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  const header = toBase64Url({ alg: "HS256", typ: "JWT" });
  const body = toBase64Url(payload);
  return `${header}.${body}.signature`;
};

describe("normalizeAppState", () => {
  it("retorna undefined si no hay objApp", () => {
    expect(normalizeAppState(null)).toBeUndefined();
    expect(normalizeAppState(undefined)).toBeUndefined();
  });

  it("quita password y firma, y mantiene el resto", () => {
    const objApp = {
      idbot: 110,
      password: "secret",
      firma: "firma-secreta",
      token: buildToken({ idbot: 110 }),
    };

    const result = normalizeAppState(objApp);

    expect(result.password).toBeUndefined();
    expect(result.firma).toBeUndefined();
    expect(result.idbot).toBe(110);
  });

  it("usa perfil_access_id resuelto por login/verify (top-level) como fuente principal", () => {
    // Esto es lo que hoy produce src/servicios/api/login.js: perfil_access_id
    // ya viene resuelto desde resultado.perfil_access_id / resultado.configbot.
    const objApp = {
      idbot: 110,
      perfil_access_id: 4,
      token: buildToken({ user_id: 2, idbot: 110, perfil_access_id: 99 }),
      configbot: { idbot: 110, namebot: "WhatsBot", status: true },
    };

    const result = normalizeAppState(objApp);

    expect(result.perfil_access_id).toBe(4);
    expect(result.configbot).toEqual(objApp.configbot);
  });

  it("prioriza perfil_access_id de configbot sobre el del token si no viene en top-level", () => {
    const objApp = {
      idbot: 110,
      token: buildToken({ idbot: 110, perfil_access_id: 4 }),
      configbot: { idbot: 110, perfil_access_id: 9 },
    };

    expect(normalizeAppState(objApp).perfil_access_id).toBe(9);
  });

  it("usa perfil_acess_id (typo) de configbot como fallback si no hay perfil_access_id", () => {
    const objApp = {
      idbot: 110,
      token: buildToken({ idbot: 110, perfil_access_id: 4 }),
      configbot: { idbot: 110, perfil_acess_id: 7 },
    };

    expect(normalizeAppState(objApp).perfil_access_id).toBe(7);
  });

  it("decodifica el JWT como último recurso si no hay dato en top-level ni en configbot", () => {
    const objApp = {
      idbot: 110,
      token: buildToken({ user_id: 2, idbot: 110, perfil_access_id: 4 }),
      configbot: { idbot: 110, namebot: "WhatsBot", status: true },
    };

    expect(normalizeAppState(objApp).perfil_access_id).toBe(4);
  });

  it("perfil_access_id queda undefined si no hay dato en ningún lado", () => {
    const objApp = {
      idbot: 110,
      configbot: { idbot: 110, namebot: "WhatsBot" },
    };

    expect(normalizeAppState(objApp).perfil_access_id).toBeUndefined();
  });

  it("no rompe si el token es inválido", () => {
    const objApp = {
      idbot: 110,
      token: "esto-no-es-un-jwt",
      configbot: { idbot: 110 },
    };

    expect(normalizeAppState(objApp).perfil_access_id).toBeUndefined();
  });
});
