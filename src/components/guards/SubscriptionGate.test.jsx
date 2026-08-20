/**
 * PATRÓN: componente guard con contexto y router
 * — mockear el contexto externo (AppContext) y react-router.
 * — usar MemoryRouter para controlar la ruta actual.
 * — un describe por rama de comportamiento (libre, bloqueado, path permitido).
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import SubscriptionGate from "./SubscriptionGate";

const mocks = vi.hoisted(() => ({ useApp: vi.fn() }));

vi.mock("@/contexts/AppContext.jsx", () => ({ useApp: mocks.useApp }));

vi.mock("@/routes/Paths.jsx", () => ({
  PATH_DASHBOARD: { root: { path: "/panel" } },
  PATH_BOT: { root: { path: "/whtsbsm" }, configura: { path: { nav: "/whtsbsm/cuenta" } } },
  PATH_PRODUCTOS: { root: { path: "/productos" } },
  PATH_PAQUETE: { root: { path: "/paquetes" } },
  PATH_PEDIDO: { root: { path: "/pedidos" } },
  PATH_DESCUENTO: { root: { path: "/descuento" } },
  PATH_PROVEEDORES: { root: { path: "/proveedores" } },
  PATH_SUSCRIPCIONES: {
    root: { path: "/suscripcion" },
    pagos: { path: { nav: "/suscripcion/pagos" } },
  },
  PATH_NOTIFICACION: { root: { path: "/notificaciones" } },
  PATH_AGENDA: { root: { path: "/agenda" } },
  PATH_COLABS: { root: { path: "/colabs" } },
  PATH_ADMIN: { root: { path: "/admin" } },
}));

// Todas las rutas pasan por SubscriptionGate — el guard decide qué mostrar según el path y el estado
const gate = (testId, label) => (
  <SubscriptionGate>
    <div data-testid={testId}>{label}</div>
  </SubscriptionGate>
);

const renderInRouter = (initialEntry = "/dashboard") =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/panel" element={gate("dashboard-page", "Dashboard")} />
        <Route path="/whtsbsm/cuenta" element={gate("config-page", "Configuración")} />
        <Route path="/suscripcion/pagos" element={gate("pagos-page", "Pagos")} />
        <Route path="*" element={gate("protected-content", "Contenido protegido")} />
      </Routes>
    </MemoryRouter>,
  );

describe("SubscriptionGate — suscripción activa", () => {
  it("muestra el contenido cuando la suscripción no está bloqueada", () => {
    const futureDate = new Date(Date.now() + 30 * 86400_000).toISOString();
    mocks.useApp.mockReturnValue({ App: { subscription: { expiresAt: futureDate } } });

    renderInRouter("/dashboard");
    expect(screen.getByTestId("protected-content")).toBeInTheDocument();
  });
});

describe("SubscriptionGate — suscripción bloqueada", () => {
  it("redirige a /whtsbsm/cuenta cuando la suscripción está bloqueada", () => {
    const pastDate = new Date(Date.now() - 5 * 86400_000).toISOString();
    mocks.useApp.mockReturnValue({ App: { subscription: { expiresAt: pastDate } } });

    renderInRouter("/dashboard");
    // El guard redirige → se muestra la página de configuración, no el contenido protegido
    expect(screen.queryByTestId("protected-content")).not.toBeInTheDocument();
    expect(screen.getByTestId("config-page")).toBeInTheDocument();
  });
});

describe("SubscriptionGate — plan sin acceso al módulo", () => {
  it("redirige a Cuenta cuando el plan no incluye el módulo actual", () => {
    const futureDate = new Date(Date.now() + 30 * 86400_000).toISOString();
    mocks.useApp.mockReturnValue({
      App: {
        subscription: {
          expiresAt: futureDate,
          plan_id: "basic",
          allowedModules: ["cuenta"],
        },
      },
    });

    renderInRouter("/panel");

    expect(screen.queryByTestId("dashboard-page")).not.toBeInTheDocument();
    expect(screen.getByTestId("config-page")).toBeInTheDocument();
  });
});

describe("SubscriptionGate — paths permitidos con suscripción bloqueada", () => {
  it("permite acceso a /suscripcion/pagos aunque esté bloqueada", () => {
    const pastDate = new Date(Date.now() - 5 * 86400_000).toISOString();
    mocks.useApp.mockReturnValue({ App: { subscription: { expiresAt: pastDate } } });

    renderInRouter("/suscripcion/pagos");
    // El guard permite el acceso → muestra los children del route de /suscripcion/pagos
    expect(screen.getByTestId("pagos-page")).toBeInTheDocument();
  });

  it("permite acceso a /whtsbsm/cuenta aunque esté bloqueada", () => {
    const pastDate = new Date(Date.now() - 5 * 86400_000).toISOString();
    mocks.useApp.mockReturnValue({ App: { subscription: { expiresAt: pastDate } } });

    renderInRouter("/whtsbsm/cuenta");
    // El guard permite el acceso → muestra los children del route de /whtsbsm/cuenta
    expect(screen.getByTestId("config-page")).toBeInTheDocument();
  });
});

describe("SubscriptionGate — sin suscripción (App null)", () => {
  it("muestra el contenido cuando App es null (estado unknown no bloquea)", () => {
    mocks.useApp.mockReturnValue({ App: null });
    renderInRouter("/dashboard");
    expect(screen.getByTestId("protected-content")).toBeInTheDocument();
  });
});
