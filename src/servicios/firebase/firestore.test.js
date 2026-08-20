import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  doc: vi.fn(),
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  getDoc: mocks.getDoc,
  getDocs: mocks.getDocs,
  doc: mocks.doc,
  collection: mocks.collection,
  query: mocks.query,
  where: mocks.where,
}));

vi.mock("./config", () => ({ fsdb: {} }));

import { getCollection, getCollectionMap, getDocFirestore } from "./firestore";

const makeDocs = (items) => ({
  forEach: (fn) => items.forEach((item) => fn({ id: item.id, data: () => item })),
});

describe("getDocFirestore", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna el documento con id cuando existe", async () => {
    mocks.doc.mockReturnValue("docRef");
    mocks.getDoc.mockResolvedValue({
      exists: () => true,
      id: "abc",
      data: () => ({ name: "Test" }),
    });

    const result = await getDocFirestore("users", "abc");
    expect(result).toEqual({ id: "abc", name: "Test" });
  });

  it("retorna null cuando el documento no existe", async () => {
    mocks.doc.mockReturnValue("docRef");
    mocks.getDoc.mockResolvedValue({ exists: () => false });

    const result = await getDocFirestore("users", "missing");
    expect(result).toBeNull();
  });

  it("retorna undefined si faltan parámetros", async () => {
    const result = await getDocFirestore(null, null);
    expect(result).toBeUndefined();
    expect(mocks.getDoc).not.toHaveBeenCalled();
  });
});

describe("getCollection", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna array vacío si no se provee collectionName", async () => {
    const result = await getCollection(null);
    expect(result).toEqual([]);
  });

  it("retorna documentos con id incluido", async () => {
    mocks.collection.mockReturnValue("colRef");
    mocks.query.mockReturnValue("q");
    mocks.getDocs.mockResolvedValue(
      makeDocs([
        { id: "1", name: "Alice" },
        { id: "2", name: "Bob" },
      ]),
    );

    const result = await getCollection("users");
    expect(result).toEqual([
      { id: "1", name: "Alice" },
      { id: "2", name: "Bob" },
    ]);
  });

  it("aplica condición where cuando se provee", async () => {
    mocks.collection.mockReturnValue("colRef");
    mocks.where.mockReturnValue("whereClause");
    mocks.query.mockReturnValue("q");
    mocks.getDocs.mockResolvedValue(makeDocs([]));

    await getCollection("users", { field: "active", operator: "==", value: true });
    expect(mocks.where).toHaveBeenCalledWith("active", "==", true);
  });
});

describe("getCollectionMap", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna Map vacío si no se provee collectionName", async () => {
    const result = await getCollectionMap(null);
    expect(result).toBeInstanceOf(Map);
    expect(result.size).toBe(0);
  });

  it("retorna Map con id como clave e id incluido en el valor", async () => {
    mocks.collection.mockReturnValue("colRef");
    mocks.query.mockReturnValue("q");
    mocks.getDocs.mockResolvedValue(makeDocs([{ id: "x1", name: "Carlos" }]));

    const result = await getCollectionMap("users");
    expect(result).toBeInstanceOf(Map);
    expect(result.get("x1")).toEqual({ id: "x1", name: "Carlos" });
  });

  it("incluye el id en el valor (regresión: antes no lo incluía)", async () => {
    mocks.collection.mockReturnValue("colRef");
    mocks.query.mockReturnValue("q");
    mocks.getDocs.mockResolvedValue(makeDocs([{ id: "r1", status: "active" }]));

    const result = await getCollectionMap("records");
    expect(result.get("r1")).toHaveProperty("id", "r1");
  });
});
