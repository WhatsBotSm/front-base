/**
 * PATRÓN: utils de validación/transformación de strings con reglas de negocio
 * — probar cada función independientemente, documentar las reglas con los tests.
 * — los paths Firestore válidos tienen número IMPAR de segmentos (colección/doc/colección…).
 */
import { describe, expect, it } from "vitest";
import {
  appendFirestorePath,
  hasFirestorePlaceholders,
  isValidFirestoreCollectionPath,
  joinFirestorePath,
  normalizeFirestorePath,
  resolveFirestorePath,
} from "./firestorePaths";

describe("normalizeFirestorePath", () => {
  it("elimina slashes dobles", () => {
    expect(normalizeFirestorePath("a//b")).toBe("a/b");
  });

  it("elimina slash inicial y final", () => {
    expect(normalizeFirestorePath("/users/abc/")).toBe("users/abc");
  });

  it("elimina espacios al inicio y final", () => {
    expect(normalizeFirestorePath("  users/abc  ")).toBe("users/abc");
  });

  it("retorna string vacío para null/undefined", () => {
    expect(normalizeFirestorePath(null)).toBe("");
    expect(normalizeFirestorePath(undefined)).toBe("");
  });
});

describe("hasFirestorePlaceholders", () => {
  it("detecta placeholder :param", () => {
    expect(hasFirestorePlaceholders("users/:userId/orders")).toBe(true);
  });

  it("retorna false sin placeholders", () => {
    expect(hasFirestorePlaceholders("users/abc123")).toBe(false);
  });

  it("retorna false para string vacío", () => {
    expect(hasFirestorePlaceholders("")).toBe(false);
  });
});

describe("isValidFirestoreCollectionPath", () => {
  it("valida paths con número impar de segmentos (colección)", () => {
    expect(isValidFirestoreCollectionPath("users")).toBe(true);
    expect(isValidFirestoreCollectionPath("users/abc/orders")).toBe(true);
  });

  it("invalida paths con número par de segmentos (documento, no colección)", () => {
    expect(isValidFirestoreCollectionPath("users/abc")).toBe(false);
  });

  it("invalida paths vacíos", () => {
    expect(isValidFirestoreCollectionPath("")).toBe(false);
  });

  it("invalida paths con placeholders sin resolver", () => {
    expect(isValidFirestoreCollectionPath("users/:userId/orders")).toBe(false);
  });
});

describe("joinFirestorePath", () => {
  it("une segmentos con slash", () => {
    expect(joinFirestorePath("users", "abc", "orders")).toBe("users/abc/orders");
  });

  it("ignora segmentos vacíos, null y undefined", () => {
    expect(joinFirestorePath("users", null, undefined, "", "abc")).toBe("users/abc");
  });

  it("acepta arrays como argumentos", () => {
    expect(joinFirestorePath(["users", "abc"])).toBe("users/abc");
  });
});

describe("appendFirestorePath", () => {
  it("es equivalente a joinFirestorePath con dos argumentos", () => {
    expect(appendFirestorePath("users/abc", "orders")).toBe("users/abc/orders");
  });
});

describe("resolveFirestorePath", () => {
  it("reemplaza placeholders con los valores provistos", () => {
    const result = resolveFirestorePath("users/:userId/orders/:orderId", {
      userId: "u1",
      orderId: "o99",
    });
    expect(result).toBe("users/u1/orders/o99");
  });

  it("deja el placeholder si no se provee el valor", () => {
    const result = resolveFirestorePath("users/:userId", {});
    expect(result).toBe("users/:userId");
  });

  it("maneja replacements vacíos", () => {
    expect(resolveFirestorePath("users/abc")).toBe("users/abc");
  });

  it("normaliza el path resultante", () => {
    const result = resolveFirestorePath("/users/:id/", { id: "abc" });
    expect(result).toBe("users/abc");
  });
});
