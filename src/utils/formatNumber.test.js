/**
 * PATRÓN: utils puras (sin dependencias externas de UI)
 * — importar la función, describir cada export, probar valores límite.
 */
import { describe, expect, it } from "vitest";
import { fCurrency, fData, fNumber, fPercent, fShortenNumber } from "./formatNumber";

describe("fCurrency", () => {
  it("formatea enteros sin decimales", () => {
    expect(fCurrency(1234)).toBe("$1,234");
  });

  it("formatea decimales con dos dígitos", () => {
    expect(fCurrency(1234.5)).toBe("$1,234.50");
  });

  it("formatea cero", () => {
    expect(fCurrency(0)).toBe("$0");
  });

  it("formatea números negativos", () => {
    expect(fCurrency(-500)).toBe("-$500");
  });
});

describe("fPercent", () => {
  it("convierte 50 a 50.0%", () => {
    expect(fPercent(50)).toBe("50.0%");
  });

  it("convierte 0 a 0.0%", () => {
    expect(fPercent(0)).toBe("0.0%");
  });

  it("convierte 100 a 100.0%", () => {
    expect(fPercent(100)).toBe("100.0%");
  });
});

describe("fNumber", () => {
  it("formatea número con separador de miles", () => {
    expect(fNumber(1234567)).toBe("1,234,567");
  });

  it("formatea cero", () => {
    expect(fNumber(0)).toBe("0");
  });
});

describe("fShortenNumber", () => {
  it("abrevia millones", () => {
    expect(fShortenNumber(1000000)).toBe("1m");
  });

  it("abrevia miles", () => {
    expect(fShortenNumber(4000)).toBe("4k");
  });

  it("deja pasar números pequeños sin sufijo", () => {
    const result = fShortenNumber(999);
    expect(result).toBe("999");
  });
});

describe("fData", () => {
  it("formatea bytes a KB", () => {
    expect(fData(1024)).toBe("1.0 KB");
  });

  it("formatea bytes a MB", () => {
    expect(fData(1024 * 1024)).toBe("1.0 MB");
  });

  it("formatea 0 bytes", () => {
    expect(fData(0)).toBe("0.0 B");
  });
});
