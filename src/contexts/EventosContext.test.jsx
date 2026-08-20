/**
 * PATRÓN: contexto con dos variantes de actualización de Map
 * — updEventoEstatus: usa setListaEventos((prev) => new Map(prev).set(...)) → CORRECTO
 *   siempre ve el estado más reciente, incluso bajo actualizaciones concurrentes
 * — updEvento: usa let map = new Map(listaEventos); map.set(...); setListaEventos(map)
 *   crea nueva referencia pero captura listaEventos del closure → riesgo de stale state
 *   en actualizaciones rápidas consecutivas (documentado aquí como regresión potencial)
 * — mockear las llamadas API para controlar los resultados sin I/O real
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventosProvider, useEventos } from "./EventosContext";

const mocks = vi.hoisted(() => ({
  createEvento: vi.fn(),
  updateEvento: vi.fn(),
  updateEventoEstatus: vi.fn(),
}));

vi.mock("@/servicios/api/eventos", () => ({
  createEvento: mocks.createEvento,
  updateEvento: mocks.updateEvento,
  updateEventoEstatus: mocks.updateEventoEstatus,
}));

const wrapper = ({ children }) => <EventosProvider>{children}</EventosProvider>;

describe("EventosContext — estado inicial", () => {
  it("listaEventos empieza como Map vacío", () => {
    const { result } = renderHook(() => useEventos(), { wrapper });
    expect(result.current.listaEventos).toBeInstanceOf(Map);
    expect(result.current.listaEventos.size).toBe(0);
  });
  it("lanza error si se usa fuera del Provider", () => {
    expect(() => renderHook(() => useEventos())).toThrow(
      "usePersonas debe estar dentro del proveedor EventosContext",
    );
  });
});

describe("EventosContext — updEventoEstatus (new Map(prev).set — actualización funcional)", () => {
  it("agrega el evento al Map con nueva referencia", async () => {
    const resultado = { id: "10", estatus: "cancelado" };
    mocks.updateEventoEstatus.mockResolvedValue(resultado);

    const { result } = renderHook(() => useEventos(), { wrapper });
    const mapAntes = result.current.listaEventos;

    act(() => {
      result.current.updEventoEstatus("tok", 10, "cancelado");
    });

    await waitFor(() => expect(result.current.listaEventos.get("10")).toEqual(resultado));

    expect(result.current.listaEventos).not.toBe(mapAntes);
  });

  it("preserva entradas existentes al actualizar solo el estatus", async () => {
    mocks.updateEventoEstatus.mockResolvedValue({ id: "20", estatus: "activo" });

    const { result } = renderHook(() => useEventos(), { wrapper });

    act(() => {
      result.current.updListaEventos(new Map([["5", { id: "5", nombre: "Evento inicial" }]]));
    });

    act(() => {
      result.current.updEventoEstatus("tok", 20, "activo");
    });

    await waitFor(() => expect(result.current.listaEventos.has("20")).toBe(true));
    expect(result.current.listaEventos.get("5")).toMatchObject({ nombre: "Evento inicial" });
  });
});

describe("EventosContext — updEvento (new Map(closure).set — riesgo stale closure)", () => {
  it("agrega el evento actualizado al Map", async () => {
    const resultado = {
      codigo: "200",
      resultado: { id: "3", nombre: "Actualizado" },
    };
    mocks.updateEvento.mockResolvedValue(resultado);

    const { result } = renderHook(() => useEventos(), { wrapper });

    await act(async () => {
      await result.current.updEvento("tok", 3, { nombre: "Actualizado" });
    });

    expect(result.current.listaEventos.get("3")).toMatchObject({ nombre: "Actualizado" });
  });

  it("no modifica el mapa cuando updateEvento retorna código 400", async () => {
    mocks.updateEvento.mockResolvedValue({ codigo: "400", resultado: null });

    const { result } = renderHook(() => useEventos(), { wrapper });

    await act(async () => {
      await result.current.updEvento("tok", 5, { nombre: "Fallo" });
    });

    expect(result.current.listaEventos.has("5")).toBe(false);
  });

  it("retorna objeto de error 500 cuando la API lanza excepción", async () => {
    mocks.updateEvento.mockRejectedValue(new Error("network"));

    const { result } = renderHook(() => useEventos(), { wrapper });

    let respuesta;
    await act(async () => {
      respuesta = await result.current.updEvento("tok", 9, {});
    });

    expect(respuesta.codigo).toBe("500");
    expect(respuesta.errores).toHaveLength(1);
  });
});

describe("EventosContext — saveEvento", () => {
  it("actualiza currentEvento cuando la creación es exitosa", async () => {
    const nuevoEvento = { id: "1", nombre: "Nuevo" };
    mocks.createEvento.mockResolvedValue({ codigo: "200", resultado: nuevoEvento });

    const { result } = renderHook(() => useEventos(), { wrapper });

    await act(async () => {
      await result.current.saveEvento("tok", { nombre: "Nuevo" });
    });

    expect(result.current.currentEvento).toMatchObject(nuevoEvento);
  });

  it("no modifica currentEvento cuando la creación retorna código 400", async () => {
    mocks.createEvento.mockResolvedValue({ codigo: "400", resultado: null });

    const { result } = renderHook(() => useEventos(), { wrapper });
    const initialEvento = result.current.currentEvento;

    await act(async () => {
      await result.current.saveEvento("tok", { nombre: "X" });
    });

    expect(result.current.currentEvento).toBe(initialEvento);
  });
});
