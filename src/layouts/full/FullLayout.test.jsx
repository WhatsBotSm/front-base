/**
 * PATRÓN: layout contenedor con estado persistido en localStorage
 * — mockear Sidebar, Header y Outlet para aislar el layout de sus dependencias
 * — verificar la persistencia del estado collapsed en localStorage (pw.sidebar)
 * — verificar que el ancho del sidebar se pasa correctamente (288px ↔ 80px)
 * — verificar el flujo de apertura/cierre del sidebar mobile
 * — el layout debe renderizar las tres regiones: sidebar, header, main (Outlet)
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useApp: vi.fn(),
}));

// ── stubs de sub-layouts ──────────────────────────────────────────────────────
vi.mock("./header/Header", () => ({
  default: ({ collapsed, onToggleCollapse, onOpenMobile }) => (
    <header data-testid="header" data-collapsed={String(collapsed)}>
      <button data-testid="toggle-btn" onClick={onToggleCollapse}>
        Toggle
      </button>
      <button data-testid="open-mobile-btn" onClick={onOpenMobile}>
        Open Mobile
      </button>
    </header>
  ),
}));

vi.mock("./sidebar/Sidebar", () => ({
  default: ({ collapsed, width, mobileOpen, onMobileClose, onToggleCollapse }) => (
    <aside
      data-testid="sidebar"
      data-collapsed={String(collapsed)}
      data-mobile-open={String(mobileOpen)}
      style={{ width }}
    >
      <button data-testid="sidebar-toggle" onClick={onToggleCollapse}>
        Sidebar Toggle
      </button>
      <button data-testid="sidebar-close" onClick={onMobileClose}>
        Close Mobile
      </button>
    </aside>
  ),
}));

vi.mock("@/contexts/AppContext", () => ({
  useApp: mocks.useApp,
}));

vi.mock("react-router-dom", () => ({
  Outlet: () => <main data-testid="outlet">Contenido principal</main>,
}));
vi.mock("@/components/ui/tooltip", () => ({
  TooltipProvider: ({ children }) => <>{children}</>,
}));

import FullLayout from "./FullLayout";

const SIDEBAR_W = 288;
const SIDEBAR_W_COLLAPSED = 80;

beforeEach(() => {
  localStorage.clear();
  mocks.useApp.mockReturnValue({ App: { idbot: 'bot-1' } });
});
afterEach(() => {
  localStorage.clear();
});

// ── estado inicial ────────────────────────────────────────────────────────────
describe("FullLayout — estado inicial", () => {
  it("renderiza sidebar, header y outlet", () => {
    render(<FullLayout />);
    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByTestId("outlet")).toBeInTheDocument();
  });

  it("el sidebar empieza expandido cuando localStorage no tiene nada", () => {
    render(<FullLayout />);
    expect(screen.getByTestId("sidebar").dataset.collapsed).toBe("false");
    expect(screen.getByTestId("header").dataset.collapsed).toBe("false");
  });

  it('el sidebar empieza colapsado cuando localStorage tiene "collapsed"', () => {
    localStorage.setItem("pw.sidebar", "collapsed");
    render(<FullLayout />);
    expect(screen.getByTestId("sidebar").dataset.collapsed).toBe("true");
  });

  it('el sidebar empieza expandido cuando localStorage tiene "expanded"', () => {
    localStorage.setItem("pw.sidebar", "expanded");
    render(<FullLayout />);
    expect(screen.getByTestId("sidebar").dataset.collapsed).toBe("false");
  });
});

// ── sidebar width ─────────────────────────────────────────────────────────────
describe("FullLayout — ancho del sidebar", () => {
  it("pasa width=288 al sidebar cuando está expandido", () => {
    render(<FullLayout />);
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar.style.width).toBe(`${SIDEBAR_W}px`);
  });

  it("pasa width=80 al sidebar cuando está colapsado", () => {
    localStorage.setItem("pw.sidebar", "collapsed");
    render(<FullLayout />);
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar.style.width).toBe(`${SIDEBAR_W_COLLAPSED}px`);
  });
});

// ── toggle collapse ───────────────────────────────────────────────────────────
describe("FullLayout — toggle del sidebar", () => {
  it("colapsa el sidebar al hacer clic en el botón del header", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("toggle-btn")));
    expect(screen.getByTestId("sidebar").dataset.collapsed).toBe("true");
  });

  it("expande el sidebar tras dos clics (toggle)", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("toggle-btn")));
    act(() => fireEvent.click(screen.getByTestId("toggle-btn")));
    expect(screen.getByTestId("sidebar").dataset.collapsed).toBe("false");
  });

  it("persiste el estado colapsado en localStorage al hacer toggle", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("toggle-btn")));
    expect(localStorage.getItem("pw.sidebar")).toBe("collapsed");
  });

  it("persiste el estado expandido en localStorage al hacer toggle doble", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("toggle-btn")));
    act(() => fireEvent.click(screen.getByTestId("toggle-btn")));
    expect(localStorage.getItem("pw.sidebar")).toBe("expanded");
  });

  it("el botón del sidebar también hace toggle", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("sidebar-toggle")));
    expect(screen.getByTestId("sidebar").dataset.collapsed).toBe("true");
  });
});

// ── mobile sidebar ────────────────────────────────────────────────────────────
describe("FullLayout — sidebar mobile", () => {
  it("el sidebar mobile empieza cerrado", () => {
    render(<FullLayout />);
    expect(screen.getByTestId("sidebar").dataset.mobileOpen).toBe("false");
  });

  it("abre el sidebar mobile al hacer clic en el botón del header", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("open-mobile-btn")));
    expect(screen.getByTestId("sidebar").dataset.mobileOpen).toBe("true");
  });

  it("cierra el sidebar mobile al llamar a onMobileClose", () => {
    render(<FullLayout />);
    act(() => fireEvent.click(screen.getByTestId("open-mobile-btn")));
    act(() => fireEvent.click(screen.getByTestId("sidebar-close")));
    expect(screen.getByTestId("sidebar").dataset.mobileOpen).toBe("false");
  });
});
