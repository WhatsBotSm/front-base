/**
 * PATRÓN: hooks con side effects de tiempo
 * — usar vi.useFakeTimers() para controlar el tiempo sin esperas reales.
 * — restaurar siempre con afterEach para no contaminar otros tests.
 */
import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useInterval from "./useInterval";

describe("useInterval", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("llama al callback cada 1 segundo", () => {
    const callback = vi.fn();
    renderHook(() => useInterval(callback));

    vi.advanceTimersByTime(1000);
    expect(callback).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2000);
    expect(callback).toHaveBeenCalledTimes(3);
  });

  it("no llama al callback antes de 1 segundo", () => {
    const callback = vi.fn();
    renderHook(() => useInterval(callback));

    vi.advanceTimersByTime(999);
    expect(callback).not.toHaveBeenCalled();
  });

  it("limpia el intervalo al desmontar", () => {
    const callback = vi.fn();
    const { unmount } = renderHook(() => useInterval(callback));
    unmount();

    vi.advanceTimersByTime(5000);
    expect(callback).not.toHaveBeenCalled();
  });

  it("usa siempre la versión más reciente del callback (sin stale closure)", () => {
    let counter = 0;
    const getCallback = () => () => counter++;
    const { rerender } = renderHook(({ cb }) => useInterval(cb), {
      initialProps: { cb: getCallback() },
    });

    vi.advanceTimersByTime(1000);
    expect(counter).toBe(1);

    // Actualizar callback con un nuevo closure
    let secondCounter = 0;
    rerender({ cb: () => secondCounter++ });

    vi.advanceTimersByTime(1000);
    // El segundo callback debería haberse usado
    expect(secondCounter).toBe(1);
    expect(counter).toBe(1); // el primero no se llamó de nuevo
  });
});
