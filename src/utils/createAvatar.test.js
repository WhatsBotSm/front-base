/**
 * PATRÓN: util con lógica de mapeo
 * — probar cada grupo de letras → color, y casos límite (vacío, número).
 */
import { describe, expect, it } from "vitest";
import createAvatar from "./createAvatar";

describe("createAvatar", () => {
  it("retorna la inicial en mayúscula", () => {
    expect(createAvatar("ana").name).toBe("A");
    expect(createAvatar("BEATRIZ").name).toBe("B");
  });

  it("asigna color primary a letras del grupo PRIMARY", () => {
    // PRIMARY_NAME = ["A","N","H","L","Q","9","8"]
    expect(createAvatar("Arturo").color).toBe("primary");
    expect(createAvatar("Norma").color).toBe("primary");
  });

  it("asigna color info a letras del grupo INFO", () => {
    // INFO_NAME = ["F","G","T","I","J","1","2","3"]
    expect(createAvatar("Fernando").color).toBe("info");
    expect(createAvatar("Gabriela").color).toBe("info");
  });

  it("asigna color success a letras del grupo SUCCESS", () => {
    // SUCCESS_NAME = ["K","D","Y","B","O","4","5"]
    expect(createAvatar("Diana").color).toBe("success");
  });

  it("asigna color warning a letras del grupo WARNING", () => {
    // WARNING_NAME = ["P","E","R","S","C","U","6","7"]
    expect(createAvatar("Pedro").color).toBe("warning");
  });

  it("asigna color warning a letras del grupo ERROR (V,W,X,M,Z)", () => {
    // Nota: el código mapea ERROR_NAME → "warning" (no "error"), comportamiento documentado
    expect(createAvatar("Valentina").color).toBe("warning");
    expect(createAvatar("Miguel").color).toBe("warning");
  });

  it("retorna default cuando el nombre está vacío", () => {
    expect(createAvatar("").color).toBe("default");
    expect(createAvatar("").name).toBe("");
  });

  it("maneja undefined sin lanzar error", () => {
    expect(() => createAvatar(undefined)).not.toThrow();
  });
});
