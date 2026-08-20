/**
 * PATRÓN: componente de sidebar con permisos dinámicos + suscripción
 * — mockear useFirestoreQuery para controlar isLoading, error y rowsMap sin Firestore real
 * — mockear evaluateSubscription para verificar el comportamiento de suscripción bloqueada
 * — mockear NavItem y NavGroup para verificar qué items se renderizan sin UI real
 * — con suscripción locked: solo el módulo "cuenta" debe aparecer (filtra el resto)
 * — con suscripción activa: todos los módulos con is_active=true aparecen
 */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

// ── stubs de NavItem y NavGroup ──────────────────────────────────────────────
vi.mock("./NavItem/index.jsx", () => ({
  default: ({ item }) => (
    <div data-testid="nav-item" data-title={item?.title}>
      {item?.title}
    </div>
  ),
}));
vi.mock("./NavGroup/NavGroup", () => ({
  default: ({ item }) => (
    <div data-testid="nav-group" data-header={item?.subheader}>
      {item?.subheader}
    </div>
  ),
}));

// ── mock de MenuItems con datos controlados ──────────────────────────────────
vi.mock("./MenuItems", () => ({
  default: {
    metricas: {
      id: "metricas",
      routes: [{ title: "Métricas", href: "/panel/metricas" }],
    },
    cuenta: {
      id: "cuenta",
      routes: [
        { navlabel: true, subheader: "Bot" },
        { title: "Configuración", href: "/whtsbsm/cuenta" },
      ],
    },
    productos: {
      id: "productos",
      routes: [
        { navlabel: true, subheader: "Productos" },
        { title: "Ver Productos", href: "/productos/" },
      ],
    },
    sesion: {
      id: "sesion",
      routes: [{ title: "Salir" }],
    },
  },
}));

const mocks = vi.hoisted(() => ({
  useApp: vi.fn(),
  useFirebase: vi.fn(),
  useSignOut: vi.fn(() => vi.fn()),
  useFirestoreQuery: vi.fn(),
  evaluateSubscription: vi.fn(),
}));

vi.mock("@/contexts/AppContext", () => ({ useApp: mocks.useApp }));
vi.mock("@/contexts/FirebaseContext", () => ({
  useFirebase: () => ({ logoutFb: vi.fn() }),
}));
vi.mock("react-auth-kit", () => ({ useSignOut: mocks.useSignOut }));
vi.mock("@/hooks/useFirestoreQuery.jsx", () => ({ default: mocks.useFirestoreQuery }));
vi.mock("@/utils/subscriptionStatus.js", () => ({
  evaluateSubscription: mocks.evaluateSubscription,
}));

// ── helpers ───────────────────────────────────────────────────────────────────
const buildPermisosMap = (activeIds = []) => {
  const map = new Map();
  activeIds.forEach((id, i) => {
    map.set(String(i), { id, is_active: true, name: id });
  });
  return map;
};

const setupApp = () => {
  mocks.useApp.mockReturnValue({
    App: { idbot: 1, perfil_access_id: "perfil1", subscription: {} },
    getCollections: () => ({
      perfil_access_view: { collectionName: "perfiles/{perfil}/accesos" },
    }),
    updAppPermissions: vi.fn(),
    resolveCollectionPath: (col) => col.replace("{perfil}", "perfil1"),
    updApp: vi.fn(),
  });
};

const renderSidebar = () =>
  render(
    <MemoryRouter>
      <SidebarItems collapsed={false} />
    </MemoryRouter>,
  );

import SidebarItems from "./SidebarItems";

// ── estado de carga ───────────────────────────────────────────────────────────
describe("SidebarItems — loading", () => {
  it("muestra skeleton cuando isLoading=true", () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({ rowsMap: new Map(), isLoading: true, error: null });
    const { container } = renderSidebar();
    // El NavSkeleton tiene 9 items
    const skeletons = container.querySelectorAll('[class*="skeleton"], [data-slot="skeleton"]');
    // Al menos hay contenido de skeleton (no NavItem ni NavGroup)
    expect(screen.queryByTestId("nav-item")).not.toBeInTheDocument();
  });

  it("muestra skeleton cuando App no tiene idbot (no isReady)", () => {
    mocks.useApp.mockReturnValue({
      App: { idbot: null, perfil_access_id: null, subscription: {} },
      getCollections: () => null,
      updAppPermissions: vi.fn(),
      resolveCollectionPath: vi.fn(),
      updApp: vi.fn(),
    });
    mocks.useFirestoreQuery.mockReturnValue({ rowsMap: new Map(), isLoading: false, error: null });
    renderSidebar();
    expect(screen.queryByTestId("nav-item")).not.toBeInTheDocument();
  });
});

// ── estado de error ───────────────────────────────────────────────────────────
describe("SidebarItems — error", () => {
  it("muestra mensaje de error cuando Firestore falla", () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: new Map(),
      isLoading: false,
      error: new Error("permission-denied"),
    });
    renderSidebar();
    expect(screen.getByText(/error al cargar los permisos/i)).toBeInTheDocument();
  });
});

// ── permisos vacíos ───────────────────────────────────────────────────────────
describe("SidebarItems — sin permisos", () => {
  it('muestra "No hay permisos disponibles" cuando el Map está vacío', () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: new Map(),
      isLoading: false,
      error: null,
    });
    renderSidebar();
    expect(screen.getByText(/no hay permisos disponibles/i)).toBeInTheDocument();
  });
});

// ── menú con suscripción activa ───────────────────────────────────────────────
describe("SidebarItems — suscripción activa", () => {
  it("renderiza items de módulos con permiso activo (cuenta + productos)", () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: buildPermisosMap(["cuenta", "productos"]),
      isLoading: false,
      error: null,
    });
    mocks.evaluateSubscription.mockReturnValue({ state: "active", locked: false });

    renderSidebar();

    const items = screen.getAllByTestId("nav-item");
    const titles = items.map((el) => el.dataset.title);
    expect(titles).toContain("Configuración");
    expect(titles).toContain("Ver Productos");
  });

  it("siempre incluye métricas y sesión independientemente de permisos", () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: buildPermisosMap(["cuenta"]),
      isLoading: false,
      error: null,
    });
    mocks.evaluateSubscription.mockReturnValue({ state: "active", locked: false });

    renderSidebar();

    const items = screen.getAllByTestId("nav-item");
    const titles = items.map((el) => el.dataset.title);
    expect(titles).toContain("Métricas");
    expect(titles).toContain("Salir");
  });
});

// ── menú con suscripción bloqueada ────────────────────────────────────────────
describe("SidebarItems — suscripción bloqueada (locked=true)", () => {
  it('solo muestra el módulo "cuenta", oculta los demás módulos activos', () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: buildPermisosMap(["cuenta", "productos"]),
      isLoading: false,
      error: null,
    });
    mocks.evaluateSubscription.mockReturnValue({ state: "expired", locked: true });

    renderSidebar();

    const items = screen.getAllByTestId("nav-item");
    const titles = items.map((el) => el.dataset.title);
    expect(titles).toContain("Configuración");
    expect(titles).not.toContain("Ver Productos");
  });

  it("no muestra métricas cuando la suscripción está bloqueada", () => {
    setupApp();
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: buildPermisosMap(["cuenta"]),
      isLoading: false,
      error: null,
    });
    mocks.evaluateSubscription.mockReturnValue({ state: "expired", locked: true });

    renderSidebar();

    const items = screen.getAllByTestId("nav-item");
    const titles = items.map((el) => el.dataset.title);
    expect(titles).not.toContain("Métricas");
    // Salir siempre aparece
    expect(titles).toContain("Salir");
  });
});
