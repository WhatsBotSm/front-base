import React from "react";
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { AsesorProvider, AsesorContext, useAsesor } from "./AsesorContext";
import * as asesorApi from "@/servicios/api/asesor";

// Mock del módulo de API
vi.mock("@/servicios/api/asesor", () => ({
  addAsesor: vi.fn(),
  updateAsesor: vi.fn(),
  cierraSol: vi.fn(),
  reasignaAsesor: vi.fn(),
  reasignaSol: vi.fn(),
}));

// Componente auxiliar para usar el contexto en los tests
function TestComponent() {
  const context = useAsesor();
  return (
    <div>
      <span data-testid="has-registra-asesor">{typeof context.registraAsesor}</span>
      <span data-testid="has-actualiza-asesor">{typeof context.actualizaAsesor}</span>
      <span data-testid="has-cerrar-solicitud">{typeof context.cerrarSolicitud}</span>
      <span data-testid="has-reasignar-asesor">{typeof context.reasignarAsesor}</span>
      <span data-testid="has-reasignar-solicitud">{typeof context.reasignarSolicitud}</span>
    </div>
  );
}

describe("AsesorContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("AsesorProvider", () => {
    it("debe renderizar correctamente", () => {
      render(
        <AsesorProvider>
          <TestComponent />
        </AsesorProvider>,
      );
      expect(screen.getByTestId("has-registra-asesor")).toBeInTheDocument();
    });

    it("debe proporcionar todas las funciones en el contexto", () => {
      render(
        <AsesorProvider>
          <TestComponent />
        </AsesorProvider>,
      );

      expect(screen.getByTestId("has-registra-asesor")).toHaveTextContent("function");
      expect(screen.getByTestId("has-actualiza-asesor")).toHaveTextContent("function");
      expect(screen.getByTestId("has-cerrar-solicitud")).toHaveTextContent("function");
      expect(screen.getByTestId("has-reasignar-asesor")).toHaveTextContent("function");
      expect(screen.getByTestId("has-reasignar-solicitud")).toHaveTextContent("function");
    });

    it("debe proporcionar el contexto a través de props", () => {
      const TestConsumer = () => {
        const value = React.useContext(AsesorContext);
        const keys = Object.keys(value).sort();
        return (
          <div>
            <span data-testid="has-registra">{keys.includes("registraAsesor") ? "si" : "no"}</span>
            <span data-testid="has-actualiza">
              {keys.includes("actualizaAsesor") ? "si" : "no"}
            </span>
            <span data-testid="has-cerrar">{keys.includes("cerrarSolicitud") ? "si" : "no"}</span>
            <span data-testid="has-reasignar">
              {keys.includes("reasignarAsesor") ? "si" : "no"}
            </span>
            <span data-testid="has-reasignar-sol">
              {keys.includes("reasignarSolicitud") ? "si" : "no"}
            </span>
          </div>
        );
      };

      render(
        <AsesorProvider>
          <TestConsumer />
        </AsesorProvider>,
      );

      expect(screen.getByTestId("has-registra")).toHaveTextContent("si");
      expect(screen.getByTestId("has-actualiza")).toHaveTextContent("si");
      expect(screen.getByTestId("has-cerrar")).toHaveTextContent("si");
      expect(screen.getByTestId("has-reasignar")).toHaveTextContent("si");
      expect(screen.getByTestId("has-reasignar-sol")).toHaveTextContent("si");
    });
  });

  describe("registraAsesor", () => {
    it("debe llamar a addAsesor con token y datos correctos", async () => {
      const mockResponse = { codigo: "200", mensaje: "Éxito" };
      asesorApi.addAsesor.mockResolvedValueOnce(mockResponse);

      let registraAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        registraAsesor = context.registraAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const asesor = { nombre: "Juan", apellido: "Pérez" };

      await waitFor(async () => {
        const result = await registraAsesor(token, asesor);
        expect(asesorApi.addAsesor).toHaveBeenCalledWith(token, {
          datos: asesor,
        });
        expect(result).toEqual(mockResponse);
      });
    });

    it("debe retornar error cuando addAsesor falla", async () => {
      const mockError = new Error("Error de red");
      asesorApi.addAsesor.mockRejectedValueOnce(mockError);

      let registraAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        registraAsesor = context.registraAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const asesor = { nombre: "Juan" };

      const result = await registraAsesor(token, asesor);
      expect(result).toEqual({
        codigo: "500",
        mensaje: "Error al guardar el evento",
        resultado: null,
        errores: [mockError],
      });
      expect(asesorApi.addAsesor).toHaveBeenCalledWith(token, {
        datos: asesor,
      });
    });

    it("debe preservar propiedades adicionales del asesor", async () => {
      const mockResponse = { codigo: "200" };
      asesorApi.addAsesor.mockResolvedValueOnce(mockResponse);

      let registraAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        registraAsesor = context.registraAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const asesor = {
        nombre: "Juan",
        apellido: "Pérez",
        email: "juan@test.com",
        estado: "activo",
      };

      await waitFor(async () => {
        await registraAsesor(token, asesor);
        expect(asesorApi.addAsesor).toHaveBeenCalledWith(token, {
          datos: asesor,
        });
      });
    });
  });

  describe("actualizaAsesor", () => {
    it("debe llamar a updateAsesor con token, id y datos correctos", async () => {
      const mockResponse = { codigo: "200", mensaje: "Actualizado" };
      asesorApi.updateAsesor.mockResolvedValueOnce(mockResponse);

      let actualizaAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        actualizaAsesor = context.actualizaAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const id_asesor = "123";
      const asesor = { nombre: "Carlos", apellido: "Rivas" };

      const result = await actualizaAsesor(token, id_asesor, asesor);

      expect(asesorApi.updateAsesor).toHaveBeenCalledWith(token, id_asesor, {
        updAsesor: asesor,
      });
      expect(result).toEqual(mockResponse);
    });

    it("debe enviarse con la estructura updAsesor en el body", async () => {
      const mockResponse = { codigo: "200" };
      asesorApi.updateAsesor.mockResolvedValueOnce(mockResponse);

      let actualizaAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        actualizaAsesor = context.actualizaAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const id_asesor = "456";
      const asesor = { nombre: "Ana", estado: "inactivo" };

      await actualizaAsesor(token, id_asesor, asesor);

      expect(asesorApi.updateAsesor).toHaveBeenCalledWith(token, id_asesor, {
        updAsesor: asesor,
      });
    });
  });

  describe("cerrarSolicitud", () => {
    it("debe llamar a cierraSol con token, id_solicitud_asesor y payload correctos", async () => {
      const mockResponse = { codigo: "200", mensaje: "Solicitud cerrada" };
      asesorApi.cierraSol.mockResolvedValueOnce(mockResponse);

      let cerrarSolicitud;
      const TestWrapper = () => {
        const context = useAsesor();
        cerrarSolicitud = context.cerrarSolicitud;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "789";

      const result = await cerrarSolicitud(token, idSolicitudAsesor);

      expect(asesorApi.cierraSol).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it("debe incluir payload adicional cuando se proporciona", async () => {
      const mockResponse = { codigo: "200" };
      asesorApi.cierraSol.mockResolvedValueOnce(mockResponse);

      let cerrarSolicitud;
      const TestWrapper = () => {
        const context = useAsesor();
        cerrarSolicitud = context.cerrarSolicitud;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "101";
      const payload = { motivo: "Resuelto", comentario: "Exitoso" };

      await cerrarSolicitud(token, idSolicitudAsesor, payload);

      expect(asesorApi.cierraSol).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
          motivo: "Resuelto",
          comentario: "Exitoso",
        },
      });
    });

    it("debe funcionar con payload vacío por defecto", async () => {
      const mockResponse = { codigo: "200" };
      asesorApi.cierraSol.mockResolvedValueOnce(mockResponse);

      let cerrarSolicitud;
      const TestWrapper = () => {
        const context = useAsesor();
        cerrarSolicitud = context.cerrarSolicitud;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "202";

      await cerrarSolicitud(token, idSolicitudAsesor);

      expect(asesorApi.cierraSol).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
        },
      });
    });
  });

  describe("reasignarAsesor", () => {
    it("debe llamar a reasignaAsesor con parámetros correctos", async () => {
      const mockResponse = { codigo: "200", mensaje: "Asesor reasignado" };
      asesorApi.reasignaAsesor.mockResolvedValueOnce(mockResponse);

      let reasignarAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        reasignarAsesor = context.reasignarAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "303";
      const idAsesor = "456";

      const result = await reasignarAsesor(token, idSolicitudAsesor, idAsesor);

      expect(asesorApi.reasignaAsesor).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
          id_asesor: idAsesor,
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it("debe incluir payload adicional cuando se proporciona", async () => {
      const mockResponse = { codigo: "200" };
      asesorApi.reasignaAsesor.mockResolvedValueOnce(mockResponse);

      let reasignarAsesor;
      const TestWrapper = () => {
        const context = useAsesor();
        reasignarAsesor = context.reasignarAsesor;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "404";
      const idAsesor = "567";
      const payload = { motivo: "Cambio de disponibilidad" };

      await reasignarAsesor(token, idSolicitudAsesor, idAsesor, payload);

      expect(asesorApi.reasignaAsesor).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
          id_asesor: idAsesor,
          motivo: "Cambio de disponibilidad",
        },
      });
    });
  });

  describe("reasignarSolicitud", () => {
    it("debe llamar a reasignaSol con parámetros correctos", async () => {
      const mockResponse = { codigo: "200", mensaje: "Solicitud reasignada" };
      asesorApi.reasignaSol.mockResolvedValueOnce(mockResponse);

      let reasignarSolicitud;
      const TestWrapper = () => {
        const context = useAsesor();
        reasignarSolicitud = context.reasignarSolicitud;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "505";

      const result = await reasignarSolicitud(token, idSolicitudAsesor);

      expect(asesorApi.reasignaSol).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it("debe incluir payload adicional cuando se proporciona", async () => {
      const mockResponse = { codigo: "200" };
      asesorApi.reasignaSol.mockResolvedValueOnce(mockResponse);

      let reasignarSolicitud;
      const TestWrapper = () => {
        const context = useAsesor();
        reasignarSolicitud = context.reasignarSolicitud;
        return null;
      };

      render(
        <AsesorProvider>
          <TestWrapper />
        </AsesorProvider>,
      );

      const token = "test-token";
      const idSolicitudAsesor = "606";
      const payload = { estado: "pendiente", prioridad: "alta" };

      await reasignarSolicitud(token, idSolicitudAsesor, payload);

      expect(asesorApi.reasignaSol).toHaveBeenCalledWith(token, {
        datos: {
          id_solicitud_asesor: idSolicitudAsesor,
          estado: "pendiente",
          prioridad: "alta",
        },
      });
    });
  });

  describe("useAsesor hook", () => {
    it("debe lanzar error cuando se usa fuera del proveedor", () => {
      const TestComponent = () => {
        useAsesor();
        return null;
      };

      expect(() => {
        render(<TestComponent />);
      }).toThrow("useAsesor debe estar dentro del proveedor AsesorContext");
    });

    it("debe retornar el contexto cuando se usa dentro del proveedor", () => {
      const TestComponent = () => {
        const context = useAsesor();
        return <span data-testid="context-exists">{context ? "existe" : "no existe"}</span>;
      };

      render(
        <AsesorProvider>
          <TestComponent />
        </AsesorProvider>,
      );

      expect(screen.getByTestId("context-exists")).toHaveTextContent("existe");
    });
  });

  describe("useMemo optimization", () => {
    it("debe mantener referencia estable de las funciones", () => {
      const references = [];

      const TestComponent = () => {
        const context = useAsesor();
        references.push({
          registraAsesor: context.registraAsesor,
          actualizaAsesor: context.actualizaAsesor,
          cerrarSolicitud: context.cerrarSolicitud,
          reasignarAsesor: context.reasignarAsesor,
          reasignarSolicitud: context.reasignarSolicitud,
        });
        return null;
      };

      const { rerender } = render(
        <AsesorProvider>
          <TestComponent />
        </AsesorProvider>,
      );

      const firstReference = references[0];

      rerender(
        <AsesorProvider>
          <TestComponent />
        </AsesorProvider>,
      );

      const secondReference = references[1];

      expect(firstReference.registraAsesor).toBe(secondReference.registraAsesor);
      expect(firstReference.actualizaAsesor).toBe(secondReference.actualizaAsesor);
      expect(firstReference.cerrarSolicitud).toBe(secondReference.cerrarSolicitud);
      expect(firstReference.reasignarAsesor).toBe(secondReference.reasignarAsesor);
      expect(firstReference.reasignarSolicitud).toBe(secondReference.reasignarSolicitud);
    });
  });
});
