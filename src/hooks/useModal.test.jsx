/**
 * PATRÓN: hooks con estado local
 * — usar renderHook de @testing-library/react.
 * — actuar con act() cuando se llaman handlers que cambian estado.
 */
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useModal } from "./useModal";

describe("useModal", () => {
  it("inicia cerrado y sin item seleccionado", () => {
    const { result } = renderHook(() => useModal());
    expect(result.current.open).toBe(false);
    expect(result.current.selectedItem).toBeNull();
  });

  it("handleOpen abre el modal y guarda el item", () => {
    const { result } = renderHook(() => useModal());
    act(() => result.current.handleOpen({ id: 1, name: "Test" }));
    expect(result.current.open).toBe(true);
    expect(result.current.selectedItem).toEqual({ id: 1, name: "Test" });
  });

  it("handleClose cierra el modal y limpia el item", () => {
    const { result } = renderHook(() => useModal());
    act(() => result.current.handleOpen({ id: 1 }));
    act(() => result.current.handleClose());
    expect(result.current.open).toBe(false);
    expect(result.current.selectedItem).toBeNull();
  });

  it("handleOpen acepta null como item", () => {
    const { result } = renderHook(() => useModal());
    act(() => result.current.handleOpen(null));
    expect(result.current.open).toBe(true);
    expect(result.current.selectedItem).toBeNull();
  });

  it("puede abrirse y cerrarse múltiples veces", () => {
    const { result } = renderHook(() => useModal());
    act(() => result.current.handleOpen("item-a"));
    act(() => result.current.handleClose());
    act(() => result.current.handleOpen("item-b"));
    expect(result.current.open).toBe(true);
    expect(result.current.selectedItem).toBe("item-b");
  });
});
