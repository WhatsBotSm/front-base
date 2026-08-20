import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("combina clases simples", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("elimina clases undefined/null/false", () => {
    expect(cn("foo", undefined, null, false, "bar")).toBe("foo bar");
  });

  it("resuelve conflictos Tailwind manteniendo la última clase", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-sm", "text-lg")).toBe("text-lg");
  });

  it("soporta objetos condicionales", () => {
    expect(cn({ "font-bold": true, italic: false })).toBe("font-bold");
  });

  it("soporta arrays anidados", () => {
    expect(cn(["foo", "bar"], "baz")).toBe("foo bar baz");
  });

  it("retorna string vacío sin argumentos", () => {
    expect(cn()).toBe("");
  });
});
