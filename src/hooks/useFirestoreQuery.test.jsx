/**
 * PATRÓN: hook con Firebase onSnapshot + getDocs
 * — mockear firebase/firestore por completo (collection, query, onSnapshot, getDocs, etc.)
 * — mockear fsdb y firestorePaths para controlar la activación del hook (active = enabled && validPath)
 * — capturar el callback que onSnapshot recibe y llamarlo en act() para simular datos en tiempo real
 * — verificar cleanup: el unsubscribe se invoca al desmontar o al cambiar dependencias
 * — para getDocs (one-time), devolver Promise.resolve con snapshot fake
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useFirestoreQuery from "./useFirestoreQuery";

// ── mocks de firebase/firestore ───────────────────────────────────────────────
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(() => "collRef"),
  query: vi.fn((_col, ...constraints) => ({ constraints })),
  where: vi.fn((f, op, v) => ({ type: "where", f, op, v })),
  orderBy: vi.fn((f, d) => ({ type: "orderBy", f, d })),
  limit: vi.fn((n) => ({ type: "limit", n })),
  startAfter: vi.fn((cursor) => ({ type: "startAfter", cursor })),
  onSnapshot: vi.fn(),
  getDocs: vi.fn(),
}));

vi.mock("@/servicios/firebase/config.js", () => ({ fsdb: {} }));

vi.mock("@/utils/firestorePaths.js", () => ({
  isValidFirestoreCollectionPath: vi.fn(),
  normalizeFirestorePath: vi.fn((p) => p),
}));

import { getDocs, onSnapshot } from "firebase/firestore";
import { isValidFirestoreCollectionPath } from "@/utils/firestorePaths.js";

// helper: construye un snapshot fake de Firestore
const fakeSnapshot = (docs = []) => ({
  forEach: (cb) => docs.forEach((d) => cb({ id: d.id, data: () => d.data })),
  docs: docs.map((d) => ({ id: d.id })),
});

const VALID = true;
const INVALID = false;

beforeEach(() => {
  isValidFirestoreCollectionPath.mockReturnValue(VALID);
});

afterEach(() => {
  vi.clearAllMocks();
});

// ── colección inactiva ────────────────────────────────────────────────────────
describe("useFirestoreQuery — colección inactiva (enabled=false)", () => {
  it("no llama a getDocs ni onSnapshot cuando enabled es false", () => {
    isValidFirestoreCollectionPath.mockReturnValue(INVALID);
    renderHook(() => useFirestoreQuery({ collectionName: "bots", enabled: false }));
    expect(getDocs).not.toHaveBeenCalled();
    expect(onSnapshot).not.toHaveBeenCalled();
  });

  it("rows está vacío cuando el hook está inactivo", () => {
    isValidFirestoreCollectionPath.mockReturnValue(INVALID);
    const { result } = renderHook(() => useFirestoreQuery({ collectionName: "", enabled: false }));
    expect(result.current.rows).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });
});

// ── getDocs (one-time) ────────────────────────────────────────────────────────
describe("useFirestoreQuery — getDocs (realTime=false)", () => {
  it("carga rows desde getDocs y los expone como array", async () => {
    getDocs.mockResolvedValue(
      fakeSnapshot([
        { id: "doc1", data: { name: "Alpha" } },
        { id: "doc2", data: { name: "Beta" } },
      ]),
    );

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "items", realTime: false }),
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.rows).toHaveLength(2);
    expect(result.current.rows[0]).toMatchObject({ id: "doc1", name: "Alpha" });
    expect(result.current.rows[1]).toMatchObject({ id: "doc2", name: "Beta" });
  });

  it("hasMore es true cuando el snapshot retorna exactamente pageSize documentos", async () => {
    const docs = Array.from({ length: 5 }, (_, i) => ({ id: `d${i}`, data: {} }));
    getDocs.mockResolvedValue(fakeSnapshot(docs));

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "items", pageSize: 5 }),
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasMore).toBe(true);
  });

  it("hasMore es false cuando el snapshot retorna menos de pageSize", async () => {
    getDocs.mockResolvedValue(fakeSnapshot([{ id: "only", data: {} }]));

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "items", pageSize: 25 }),
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasMore).toBe(false);
  });

  it("llama a updateContext con el nuevo Map cuando los datos llegan", async () => {
    const updateContext = vi.fn();
    getDocs.mockResolvedValue(fakeSnapshot([{ id: "x", data: { v: 1 } }]));

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "items", updateContext }),
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(updateContext).toHaveBeenCalledWith(expect.any(Map));
    const [map] = updateContext.mock.calls[updateContext.mock.calls.length - 1];
    expect(map.get("x")).toMatchObject({ id: "x", v: 1 });
  });

  it("expone error cuando getDocs falla", async () => {
    const err = new Error("Firestore timeout");
    getDocs.mockRejectedValue(err);

    const { result } = renderHook(() => useFirestoreQuery({ collectionName: "items" }));

    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.error.message).toBe("Firestore timeout");
    expect(result.current.isLoading).toBe(false);
  });
});

// ── onSnapshot (realTime) ─────────────────────────────────────────────────────
describe("useFirestoreQuery — onSnapshot (realTime=true)", () => {
  it("suscribe a onSnapshot y actualiza rows al recibir datos", async () => {
    let capturedCallback;
    const unsub = vi.fn();
    onSnapshot.mockImplementation((_q, onNext) => {
      capturedCallback = onNext;
      return unsub;
    });

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "bots", realTime: true }),
    );

    // simular que Firestore envía datos
    act(() => {
      capturedCallback(fakeSnapshot([{ id: "bot1", data: { active: true } }]));
    });

    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(result.current.rows[0]).toMatchObject({ id: "bot1", active: true });
    expect(result.current.isLoading).toBe(false);
  });

  it("llama al unsubscribe al desmontar el hook", async () => {
    const unsub = vi.fn();
    onSnapshot.mockImplementation((_q, onNext) => {
      onNext(fakeSnapshot([]));
      return unsub;
    });

    const { unmount } = renderHook(() =>
      useFirestoreQuery({ collectionName: "bots", realTime: true }),
    );

    unmount();
    expect(unsub).toHaveBeenCalled();
  });

  it("propaga el error del snapshot a result.current.error", async () => {
    const err = new Error("permission-denied");
    onSnapshot.mockImplementation((_q, _onNext, onError) => {
      onError(err);
      return vi.fn();
    });

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "bots", realTime: true }),
    );

    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.error.message).toBe("permission-denied");
  });

  it("acumula filas al llamar loadMore (getDocs en modo one-time)", async () => {
    const firstBatch = fakeSnapshot([
      { id: "a", data: { n: 1 } },
      { id: "b", data: { n: 2 } },
    ]);
    const secondBatch = fakeSnapshot([{ id: "c", data: { n: 3 } }]);

    getDocs.mockResolvedValueOnce(firstBatch).mockResolvedValueOnce(secondBatch);

    const { result } = renderHook(() =>
      useFirestoreQuery({ collectionName: "items", realTime: false, pageSize: 2 }),
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.rows).toHaveLength(2);

    act(() => result.current.loadMore());

    await waitFor(() => expect(result.current.rows).toHaveLength(3));
    expect(result.current.rows.map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
});

// ── updateContextRef: evita stale closure ────────────────────────────────────
describe("useFirestoreQuery — updateContextRef no genera stale closure", () => {
  it("siempre llama a la versión más reciente de updateContext", async () => {
    const v1 = vi.fn();
    const v2 = vi.fn();

    getDocs.mockResolvedValue(fakeSnapshot([{ id: "x", data: {} }]));

    const { rerender, result } = renderHook(
      ({ cb }) => useFirestoreQuery({ collectionName: "items", updateContext: cb }),
      { initialProps: { cb: v1 } },
    );

    await waitFor(() => expect(v1).toHaveBeenCalled());

    // Cambiar el callback — el hook NO re-fetcha automáticamente (updateContext no está en deps)
    // porque usa updateContextRef.current para evitar stale closure
    getDocs.mockResolvedValue(fakeSnapshot([{ id: "y", data: {} }]));
    rerender({ cb: v2 });

    // Al hacer reload manualmente, el callback actualizado (v2) debe ser el que se invoca
    act(() => result.current.reload());
    await waitFor(() => expect(v2).toHaveBeenCalled());
    // v1 solo fue llamado en la carga inicial, no en el reload
    expect(v1).toHaveBeenCalledTimes(1);
  });
});
