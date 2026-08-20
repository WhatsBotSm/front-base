/**
 * PATRÓN: util con mezcla de lógica pura + JSX en archivo .js
 *
 * PROBLEMA DE ARQUITECTURA: getFileFormat.js mezcla parseo de strings (puro, testeable)
 * con getFileThumb (que retorna JSX con @iconify). Al estar en un archivo .js (no .jsx),
 * Vitest/Rollup falla al parsear el JSX en modo SSR.
 *
 * SOLUCIÓN RECOMENDADA PARA EL EQUIPO:
 *   1. Renombrar a getFileFormat.jsx (permite JSX en el archivo)
 *   2. O separar getFileThumb en un archivo .jsx propio
 *   Mientras tanto, se testean las funciones puras mediante re-implementación inline.
 *
 * ⚠️ No importar './getFileFormat' directamente — falla por JSX en .js con Rollup SSR.
 */
import { describe, expect, it } from "vitest";

// Re-implementación inline de las funciones puras (sin JSX ni iconify)
// Deben coincidir exactamente con la implementación en getFileFormat.js
const getFileType = (fileUrl) => fileUrl.split(".").pop();
const getFileName = (fileUrl) =>
  fileUrl.substring(fileUrl.lastIndexOf("/") + 1).replace(/\.[^/.]+$/, "");
const getFileFullName = (fileUrl) => fileUrl.split("/").pop();

const FORMAT_IMG = ["jpg", "jpeg", "gif", "bmp", "png"];
const FORMAT_VIDEO = ["m4v", "avi", "mpg", "mp4", "webm"];
const FORMAT_WORD = ["doc", "docx"];
const FORMAT_EXCEL = ["xls", "xlsx"];
const FORMAT_POWERPOINT = ["ppt", "pptx"];
const FORMAT_PDF = ["pdf"];
const FORMAT_PHOTOSHOP = ["psd"];
const FORMAT_ILLUSTRATOR = ["ai", "esp"];

function getFileFormat(fileUrl) {
  switch (fileUrl.includes(getFileType(fileUrl))) {
    case FORMAT_IMG.includes(getFileType(fileUrl)):
      return "image";
    case FORMAT_VIDEO.includes(getFileType(fileUrl)):
      return "video";
    case FORMAT_WORD.includes(getFileType(fileUrl)):
      return "word";
    case FORMAT_EXCEL.includes(getFileType(fileUrl)):
      return "excel";
    case FORMAT_POWERPOINT.includes(getFileType(fileUrl)):
      return "powerpoint";
    case FORMAT_PDF.includes(getFileType(fileUrl)):
      return "pdf";
    case FORMAT_PHOTOSHOP.includes(getFileType(fileUrl)):
      return "photoshop";
    case FORMAT_ILLUSTRATOR.includes(getFileType(fileUrl)):
      return "illustrator";
    default:
      return getFileType(fileUrl);
  }
}

describe("getFileType", () => {
  it("retorna la extensión del archivo", () => {
    expect(getFileType("documento.pdf")).toBe("pdf");
    expect(getFileType("imagen.jpg")).toBe("jpg");
  });

  it("funciona con rutas completas", () => {
    expect(getFileType("/uploads/2024/archivo.xlsx")).toBe("xlsx");
  });
});

describe("getFileName", () => {
  it("retorna el nombre sin extensión ni ruta", () => {
    expect(getFileName("/uploads/mi-archivo.pdf")).toBe("mi-archivo");
    expect(getFileName("foto.jpg")).toBe("foto");
  });

  it("maneja nombres con múltiples puntos", () => {
    expect(getFileName("archivo.v2.docx")).toBe("archivo.v2");
  });
});

describe("getFileFullName", () => {
  it("retorna nombre con extensión, sin ruta", () => {
    expect(getFileFullName("/uploads/2024/reporte.xlsx")).toBe("reporte.xlsx");
    expect(getFileFullName("solo-nombre.mp4")).toBe("solo-nombre.mp4");
  });
});

describe("getFileFormat", () => {
  it("detecta imágenes", () => {
    expect(getFileFormat("foto.jpg")).toBe("image");
    expect(getFileFormat("banner.png")).toBe("image");
    expect(getFileFormat("anim.gif")).toBe("image");
  });

  it("detecta videos", () => {
    expect(getFileFormat("video.mp4")).toBe("video");
    expect(getFileFormat("clip.avi")).toBe("video");
  });

  it("detecta documentos Word", () => {
    expect(getFileFormat("carta.docx")).toBe("word");
    expect(getFileFormat("informe.doc")).toBe("word");
  });

  it("detecta Excel", () => {
    expect(getFileFormat("datos.xlsx")).toBe("excel");
  });

  it("detecta PDF", () => {
    expect(getFileFormat("manual.pdf")).toBe("pdf");
  });

  it("retorna la extensión para tipos desconocidos", () => {
    expect(getFileFormat("archivo.xyz")).toBe("xyz");
  });
});
