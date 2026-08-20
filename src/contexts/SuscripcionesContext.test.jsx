/**
 * PATRÓN: contexto con new Map(prev).set(key, value) — actualización inmutable
 * — renderizar el Provider directamente y consumir el contexto con renderHook + wrapper
 * — mockear las llamadas API (servicios/api/suscripciones) para controlar el resultado
 * — verificar que updSuscripcion y updPagoSusc producen NUEVA referencia de Map
 *   (correcto) en lugar de mutar y reusar la misma referencia (incorrecto)
 * — clave: new Map(prev).set(...) siempre crea un objeto nuevo → React re-renderiza
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SuscripcionesProvider, useSuscripciones } from "./SuscripcionesContext";

const mocks = vi.hoisted(() => ({
  updateSuscripcion: vi.fn(),
  updatePagoSusc: vi.fn(),
  createsubscription: vi.fn(),
  createPagoSusc: vi.fn(),
  getSuscripcionesPaginadas: vi.fn(),
  getPagoSuscPaginados: vi.fn(),
}));

vi.mock("@/servicios/api/suscripciones", () => ({
  updateSuscripcion: mocks.updateSuscripcion,
  updatePagoSusc: mocks.updatePagoSusc,
  createsubscription: mocks.createsubscription,
  createPagoSusc: mocks.createPagoSusc,
  getSuscripcionesPaginadas: mocks.getSuscripcionesPaginadas,
  getPagoSuscPaginados: mocks.getPagoSuscPaginados,
}));

const wrapper = ({ children }) => <SuscripcionesProvider>{children}</SuscripcionesProvider>;

describe("SuscripcionesContext — estado inicial", () => {
  it("listaSuscripciones empieza como Map vacío", () => {
    const { result } = renderHook(() => useSuscripciones(), { wrapper });
    expect(result.current.listaSuscripciones).toBeInstanceOf(Map);
    expect(result.current.listaSuscripciones.size).toBe(0);
  });
  it("lanza error si se usa fuera del Provider", () => {
    expect(() => renderHook(() => useSuscripciones())).toThrow(
      "useSuscripciones debe estar dentro del proveedor SuscripcionesContext",
    );
  });
});

describe("SuscripcionesContext — updSuscripcion (new Map(prev).set)", () => {
  it("agrega la suscripción actualizada al Map con nueva referencia", async () => {
    const resultado = { id: "42", estado: "activo" };
    mocks.updateSuscripcion.mockResolvedValue(resultado);

    const { result } = renderHook(() => useSuscripciones(), { wrapper });
    const mapAntes = result.current.listaSuscripciones;

    act(() => {
      result.current.updSuscripcion("token123", 42, { estado: "activo" });
    });

    await waitFor(() => expect(result.current.listaSuscripciones.get("42")).toEqual(resultado));

    // nueva referencia — React puede detectar el cambio
    expect(result.current.listaSuscripciones).not.toBe(mapAntes);
  });

  it("preserva entradas previas al actualizar una sola suscripción", async () => {
    mocks.updateSuscripcion.mockResolvedValue({ id: "2", estado: "vencido" });

    const { result } = renderHook(() => useSuscripciones(), { wrapper });

    // poblar con una entrada inicial
    act(() => {
      result.current.updListaSusc(new Map([["1", { id: "1", estado: "activo" }]]));
    });

    act(() => {
      result.current.updSuscripcion("token", 2, { estado: "vencido" });
    });

    await waitFor(() => expect(result.current.listaSuscripciones.has("2")).toBe(true));

    expect(result.current.listaSuscripciones.get("1")).toMatchObject({ estado: "activo" });
  });

  it("llama a updateSuscripcion con el body correcto", async () => {
    mocks.updateSuscripcion.mockResolvedValue({});

    const { result } = renderHook(() => useSuscripciones(), { wrapper });

    act(() => {
      result.current.updSuscripcion("myToken", 7, { plan: "pro" });
    });

    await waitFor(() => expect(mocks.updateSuscripcion).toHaveBeenCalled());
    expect(mocks.updateSuscripcion).toHaveBeenCalledWith("myToken", 7, {
      updSuscripcionall: { plan: "pro" },
    });
  });
});

describe("SuscripcionesContext — updPagoSusc (new Map(prev).set)", () => {
  it("agrega el pago actualizado al Map con nueva referencia", async () => {
    const resultado = { id: "99", monto: 500 };
    mocks.updatePagoSusc.mockResolvedValue(resultado);

    const { result } = renderHook(() => useSuscripciones(), { wrapper });
    const mapAntes = result.current.listaPagoSusc;

    act(() => {
      result.current.updPagoSusc("token", 99, { monto: 500 });
    });

    await waitFor(() => expect(result.current.listaPagoSusc.get("99")).toEqual(resultado));

    expect(result.current.listaPagoSusc).not.toBe(mapAntes);
  });
});

describe("SuscripcionesContext — updCurrentSusc", () => {
  it("actualiza currentSusc con una copia del objeto", async () => {
    const { result } = renderHook(() => useSuscripciones(), { wrapper });

    await act(async () => {
      await result.current.updCurrentSusc({ id: "1", plan: "basic" });
    });

    expect(result.current.currentSusc).toMatchObject({ id: "1", plan: "basic" });
  });
});
