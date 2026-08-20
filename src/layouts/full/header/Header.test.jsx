/**
 * PATRÓN: componente de header con buscador rápido + shortcuts de teclado
 * — mockear Menuitems con datos controlados para verificar el filtrado de búsqueda
 * — mockear useApp con una permissions Map para controlar qué módulos son visibles
 * — simular Ctrl+K con fireEvent.keyDown en window para verificar apertura del buscador
 * — verificar navegación: handleSearchNavigate llama a navigate con el href del item
 * — el filtrado usa título, href y name como haystack → verificar los tres campos
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// ── stubs y mocks ─────────────────────────────────────────────────────────────
vi.mock("./Profile", () => ({ default: () => <div data-testid="profile-stub" /> }));

// Menuitems con rutas controladas para que los tests sean deterministas
vi.mock("../sidebar/MenuItems", () => ({
  default: {
    metricas: {
      id: "metricas",
      routes: [{ title: "Métricas", href: "/panel/metricas", navlabel: false }],
    },
    cuenta: {
      id: "cuenta",
      routes: [
        { navlabel: true, subheader: "Bot" },
        { title: "Configuración", href: "/whtsbsm/cuenta", navlabel: false },
      ],
    },
    productos: {
      id: "productos",
      routes: [
        { title: "Productos", href: "/productos/", navlabel: false },
        { title: "Inventario", href: "/productos/inventario", navlabel: false },
      ],
    },
    sesion: {
      id: "sesion",
      routes: [{ title: "Salir", href: "/auth/login", navlabel: false }],
    },
  },
}));

const navigateMock = vi.fn();
vi.mock("react-router-dom", () => ({
  useNavigate: () => navigateMock,
}));

const mocks = vi.hoisted(() => ({
  useApp: vi.fn(),
  useAppTheme: vi.fn(),
}));
vi.mock("@/contexts/AppContext", () => ({ useApp: mocks.useApp }));
vi.mock("@/contexts/ThemeContext", () => ({ useTheme: mocks.useAppTheme }));

// Permisos: cuenta y productos activos, metricas/sesion son especiales (siempre aparecen)
const buildPermissions = (activeIds = ["cuenta", "productos"]) => {
  const map = new Map();
  ["cuenta", "productos", "agenda", "suscripcion"].forEach((id, i) => {
    map.set(String(i), { id, is_active: activeIds.includes(id) });
  });
  return map;
};

const renderHeader = (appOverride = {}) => {
  mocks.useApp.mockReturnValue({
    App: { configbot: { namebot: "MiBot", info: { phoneBot: "5219991234567" } } },
    permissions: buildPermissions(),
    ...appOverride,
  });
  mocks.useAppTheme.mockReturnValue({ darkMode: false, toggleDarkMode: vi.fn() });

  return render(<Header collapsed={false} onToggleCollapse={vi.fn()} onOpenMobile={vi.fn()} />);
};

import Header from "./Header";

beforeEach(() => {
  navigateMock.mockClear();
});

// ── renderizado base ──────────────────────────────────────────────────────────
describe("Header — renderizado base", () => {
  it("renderiza el botón de búsqueda en mobile", () => {
    renderHeader();
    expect(screen.getByRole("button", { name: /buscar módulo o vista/i })).toBeInTheDocument();
  });

  it("muestra el input de búsqueda en desktop", () => {
    renderHeader();
    expect(screen.getByPlaceholderText(/buscar módulo o vista/i)).toBeInTheDocument();
  });

  it("muestra el nombre del bot en el breadcrumb", () => {
    renderHeader();
    // El nombre aparece tanto en el breadcrumb como en el chip, de ahí el getAllByText
    expect(screen.getAllByText("MiBot").length).toBeGreaterThanOrEqual(1);
  });

  it("muestra el chip del bot con namebot y teléfono", () => {
    renderHeader();
    // El chip muestra el nombre y teléfono del bot
    const chips = screen.getAllByText("MiBot");
    expect(chips.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("5219991234567")).toBeInTheDocument();
  });

  it("muestra el botón de notificaciones", () => {
    renderHeader();
    expect(screen.getByRole("button", { name: /notificaciones/i })).toBeInTheDocument();
  });

  it("muestra el botón de toggle de tema", () => {
    renderHeader();
    expect(screen.getByRole("button", { name: /modo oscuro/i })).toBeInTheDocument();
  });

  it("muestra el icono de sol cuando darkMode=true", () => {
    mocks.useApp.mockReturnValue({ App: null, permissions: buildPermissions() });
    mocks.useAppTheme.mockReturnValue({ darkMode: true, toggleDarkMode: vi.fn() });
    render(<Header />);
    expect(screen.getByRole("button", { name: /modo claro/i })).toBeInTheDocument();
  });

  it("renderiza el perfil stub", () => {
    renderHeader();
    expect(screen.getByTestId("profile-stub")).toBeInTheDocument();
  });
});

// ── buscador rápido ───────────────────────────────────────────────────────────
describe("Header — buscador rápido (desktop)", () => {
  it("abre el panel de resultados al hacer foco en el input", async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    await waitFor(() => expect(screen.getByText("Búsqueda rápida")).toBeInTheDocument());
  });

  it("muestra resultados filtrados al escribir un término", async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "prod" } });

    await waitFor(() => expect(screen.getByText("Productos")).toBeInTheDocument());
    expect(screen.queryByText("Configuración")).not.toBeInTheDocument();
  });

  it("filtra por href además de título", async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "inventario" } });

    await waitFor(() => expect(screen.getByText("Inventario")).toBeInTheDocument());
  });

  it('muestra "No se encontraron resultados" cuando no hay coincidencias', async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "zzz-no-existe-zzz" } });

    await waitFor(() =>
      expect(screen.getByText("No se encontraron resultados")).toBeInTheDocument(),
    );
  });

  it("excluye módulos sin permiso activo del buscador", async () => {
    // permissions solo con "cuenta" activo — productos inactivo
    mocks.useApp.mockReturnValue({
      App: { configbot: { namebot: "Bot" } },
      permissions: buildPermissions(["cuenta"]),
    });
    mocks.useAppTheme.mockReturnValue({ darkMode: false, toggleDarkMode: vi.fn() });
    render(<Header />);

    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "prod" } });

    await waitFor(() => expect(screen.queryByText("Productos")).not.toBeInTheDocument());
  });

  it("navega al hacer clic en un resultado", async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "configuración" } });

    await waitFor(() => screen.getByText("Configuración"));
    fireEvent.click(screen.getByText("Configuración"));

    expect(navigateMock).toHaveBeenCalledWith("/whtsbsm/cuenta");
  });

  it("cierra el panel y limpia el término tras navegar", async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "configuración" } });

    await waitFor(() => screen.getByText("Configuración"));
    fireEvent.click(screen.getByText("Configuración"));

    await waitFor(() => expect(screen.queryByText("Búsqueda rápida")).not.toBeInTheDocument());
  });
});

// ── atajos de teclado ─────────────────────────────────────────────────────────
describe("Header — atajos de teclado", () => {
  it("Ctrl+K abre el panel de búsqueda", async () => {
    renderHeader();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });

    await waitFor(() => expect(screen.getByText("Búsqueda rápida")).toBeInTheDocument());
  });

  it("Escape cierra el panel de búsqueda cuando está abierto", async () => {
    renderHeader();
    // Abrir
    fireEvent.focus(screen.getByPlaceholderText(/buscar módulo o vista/i));
    await waitFor(() => screen.getByText("Búsqueda rápida"));

    // Cerrar con Escape en el input
    fireEvent.keyDown(screen.getByPlaceholderText(/buscar módulo o vista/i), {
      key: "Escape",
    });

    await waitFor(() => expect(screen.queryByText("Búsqueda rápida")).not.toBeInTheDocument());
  });

  it("Enter en el input navega al primer resultado", async () => {
    renderHeader();
    const input = screen.getByPlaceholderText(/buscar módulo o vista/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "configur" } });

    await waitFor(() => screen.getByText("Configuración"));

    fireEvent.keyDown(input, { key: "Enter" });
    expect(navigateMock).toHaveBeenCalledWith("/whtsbsm/cuenta");
  });
});

// ── search mobile ─────────────────────────────────────────────────────────────
describe("Header — buscador mobile", () => {
  it("abre el dialog de búsqueda mobile al hacer clic en el botón mobile", async () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: /buscar módulo o vista/i }));

    await waitFor(() => expect(screen.getByText("Buscar módulo o vista")).toBeInTheDocument());
  });

  it("el dialog mobile muestra los resultados al filtrar", async () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: /buscar módulo o vista/i }));
    await waitFor(() => screen.getByText("Buscar módulo o vista"));

    const mobileInput = screen.getByPlaceholderText(/escribe para filtrar/i);
    fireEvent.change(mobileInput, { target: { value: "prod" } });

    await waitFor(() => expect(screen.getByText("Productos")).toBeInTheDocument());
  });

  it("cierra el dialog mobile al hacer clic en Cerrar", async () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: /buscar módulo o vista/i }));
    await waitFor(() => screen.getByText("Buscar módulo o vista"));

    // Hay dos botones con /cerrar/i: el del footer y el X del DialogContent (sr-only "Cerrar")
    // El footer es el primero en el DOM, y ambos cierran el diálogo
    const cerrarBtns = screen.getAllByRole("button", { name: /cerrar/i });
    fireEvent.click(cerrarBtns[0]);
    await waitFor(() =>
      expect(screen.queryByText("Buscar módulo o vista")).not.toBeInTheDocument(),
    );
  });
});

// ── bot chip ──────────────────────────────────────────────────────────────────
describe("Header — bot chip", () => {
  it('muestra "NameBot" cuando App no tiene configbot', () => {
    mocks.useApp.mockReturnValue({ App: null, permissions: new Map() });
    mocks.useAppTheme.mockReturnValue({ darkMode: false, toggleDarkMode: vi.fn() });
    render(<Header />);
    expect(screen.getAllByText("NameBot").length).toBeGreaterThanOrEqual(1);
  });

  it("muestra las iniciales del bot en el avatar del chip", () => {
    renderHeader();
    // El chip muestra hasta 2 letras en mayúscula
    expect(screen.getByText("MI")).toBeInTheDocument();
  });
});
