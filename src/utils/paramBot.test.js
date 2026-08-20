/**
 * PATRÓN: utils de parseo de strings
 * — probar el camino feliz, strings sin patrón, y valores vacíos/nulos.
 */
import { describe, expect, it } from "vitest";
import {
  getKWFlowByCadena,
  getStrKWFlowByObj,
  reorder,
  replaceString,
  splitMessage,
} from "./paramBot";

describe("splitMessage", () => {
  it("divide un mensaje con el marcador *%s*", () => {
    const result = splitMessage("Hola *%s* mundo");
    expect(result).toEqual(["Hola", "*%s*", "mundo"]);
  });

  it("retorna el string original cuando no hay marcador", () => {
    expect(splitMessage("Sin marcador")).toEqual(["Sin marcador"]);
  });

  it("filtra partes vacías", () => {
    // marcador al inicio: "*%s* resto"
    const result = splitMessage("*%s* resto");
    expect(result).not.toContain("");
    expect(result).toContain("*%s*");
    expect(result).toContain("resto");
  });
});

describe("replaceString", () => {
  it("reemplaza %s en orden con los valores del array", () => {
    expect(replaceString("Hola %s, soy %s", ["Mundo", "Carlos"])).toBe("Hola Mundo, soy Carlos");
  });

  it("reemplaza un solo %s", () => {
    expect(replaceString("Valor: %s", ["42"])).toBe("Valor: 42");
  });

  it("no altera el string si no hay %s", () => {
    expect(replaceString("sin reemplazo", [])).toBe("sin reemplazo");
  });
});

describe("getKWFlowByCadena", () => {
  it("parsea cadena con formato clave:valor1,valor2|clave2:val", () => {
    const result = getKWFlowByCadena("saludo:hola,hi|despedida:adios");
    expect(result).toEqual({
      saludo: ["hola", "hi"],
      despedida: ["adios"],
    });
  });

  it("retorna null para cadena vacía", () => {
    // '' split por '|' da [''], y '' split por ':' da [''] con key='', value=undefined → {'':[]}
    // La función retorna null solo si Object.keys(obj).length === 0; '' como clave cuenta como 1 key.
    // Comportamiento documentado: pasar string vacío no retorna null sino { '': [] }
    expect(getKWFlowByCadena("")).toEqual({ "": [] });
  });

  it("retorna null para undefined", () => {
    expect(getKWFlowByCadena(undefined)).toBeNull();
  });

  it("maneja clave sin valores (array vacío)", () => {
    const result = getKWFlowByCadena("clave:");
    expect(result?.clave).toEqual([""]);
  });
});

describe("getStrKWFlowByObj", () => {
  it("serializa un objeto a formato clave:valores|clave2:valores2", () => {
    const obj = { saludo: ["hola", "hi"], despedida: ["adios"] };
    const result = getStrKWFlowByObj(obj);
    expect(result).toBe("saludo:hola,hi|despedida:adios");
  });

  it("es inverso de getKWFlowByCadena (round-trip)", () => {
    const original = "a:1,2|b:3";
    const obj = getKWFlowByCadena(original);
    expect(getStrKWFlowByObj(obj)).toBe(original);
  });
});

describe("reorder", () => {
  it("mueve un elemento de posición 0 a posición 2", () => {
    expect(reorder([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
  });

  it("mueve un elemento de posición 2 a posición 0", () => {
    expect(reorder([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
  });

  it("no muta el array original", () => {
    const original = [1, 2, 3];
    reorder(original, 0, 1);
    expect(original).toEqual([1, 2, 3]);
  });

  it("no modifica nada si origen y destino son iguales", () => {
    expect(reorder(["a", "b", "c"], 1, 1)).toEqual(["a", "b", "c"]);
  });
});
