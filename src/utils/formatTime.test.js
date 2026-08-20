/**
 * PATRÓN: utils con dependencias de fecha
 * — usar fechas fijas (no Date.now()) para que los tests sean deterministas.
 * — para funciones relativas (fToNow) verificar estructura, no valor exacto.
 */
import { describe, expect, it } from "vitest";
import { fDate, fDateTime, fDateTimeSuffix, fToNow } from "./formatTime";

const FIXED_DATE = new Date("2024-03-15T10:30:00");

describe("fDate", () => {
  it("formatea fecha en español — dd MMMM yyyy", () => {
    const result = fDate(FIXED_DATE);
    expect(result).toBe("15 marzo 2024");
  });

  it("acepta string ISO con hora para evitar desfase de zona horaria", () => {
    // '2024-01-01' (sin hora) se interpreta como UTC medianoche y puede caer en dic 31 en zonas UTC-
    // Usar noon local para que la fecha sea inequívoca en cualquier zona
    const result = fDate("2024-01-01T12:00:00");
    expect(result).toBe("01 enero 2024");
  });
});

describe("fDateTime", () => {
  it("incluye hora y minutos", () => {
    const result = fDateTime(FIXED_DATE);
    expect(result).toContain("2024");
    expect(result).toContain("10:30");
  });

  it("formatea día correctamente", () => {
    const result = fDateTime(FIXED_DATE);
    expect(result).toMatch(/^15/);
  });
});

describe("fDateTimeSuffix", () => {
  it("incluye segundos en el formato", () => {
    const result = fDateTimeSuffix(FIXED_DATE);
    expect(result).toContain("00"); // segundos
    expect(result).toContain("2024");
  });
});

describe("fToNow", () => {
  it("retorna un string no vacío", () => {
    const result = fToNow(new Date(Date.now() - 60_000));
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("contiene sufijo de pasado", () => {
    const result = fToNow(new Date(Date.now() - 3_600_000));
    // date-fns con locale es añade "hace" para fechas pasadas
    expect(result).toMatch(/hace/i);
  });
});
