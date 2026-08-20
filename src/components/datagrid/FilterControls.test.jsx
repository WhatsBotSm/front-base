/**
 * PATRÓN: componente con lógica de UI compleja (filtros, responsive, collapse)
 * — mockear useMediaQuery para controlar la vista desktop/mobile sin ventana real
 * — mockear los subcomponentes de filtro para evitar dependencias de MUI DatePicker
 * — verificar: conteo de filtros activos, botón reset, tipo de filtro → componente correcto
 * — en mobile: el panel de filtros empieza colapsado, se expande al hacer clic en el botón
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// ── stubs de subcomponentes ───────────────────────────────────────────────────
vi.mock("./filters/FilterTextField", () => ({
  default: ({ label }) => <input data-testid="filter-text" placeholder={label} />,
}));
vi.mock("./filters/FilterSelect", () => ({
  default: ({ label }) => <select data-testid="filter-select" aria-label={label} />,
}));
vi.mock("./filters/FilterDatePicker", () => ({
  default: ({ label }) => <input data-testid="filter-date" placeholder={label} />,
}));
vi.mock("./filters/FilterDatePickerGroup", () => ({
  default: ({ label }) => <input data-testid="filter-date-group" placeholder={label} />,
}));

// ── mock de useMediaQuery ─────────────────────────────────────────────────────
const mockUseMediaQuery = vi.fn(() => false); // desktop por defecto
vi.mock("@mui/material/useMediaQuery", () => ({
  default: () => mockUseMediaQuery(),
}));

import FilterControls from "./FilterControls";

const noop = vi.fn();

const textFilter = (value = "") => ({ field: "buscar", label: "Buscar", type: "text", value });
const selectFilter = (value = "") => ({
  field: "estado",
  label: "Estado",
  type: "select",
  value,
  options: [{ value: "activo", label: "Activo" }],
});
const dateFilter = (value = "") => ({ field: "fecha", label: "Fecha", type: "date", value });

// ── conteo de filtros activos ─────────────────────────────────────────────────
describe("FilterControls — conteo de filtros activos", () => {
  it("no muestra conteo cuando ningún filtro tiene valor", () => {
    render(
      <FilterControls filters={[textFilter("")]} onFilterChange={noop} onResetFilters={noop} />,
    );
    const btn = screen.queryByText(/Filtros \(\d+\)/);
    expect(btn).toBeNull();
  });

  it('muestra "Filtros (N)" en mobile con N filtros activos', () => {
    mockUseMediaQuery.mockReturnValue(true);
    render(
      <FilterControls
        filters={[textFilter("hola"), selectFilter("activo"), dateFilter("")]}
        onFilterChange={noop}
        onResetFilters={noop}
      />,
    );
    expect(screen.getByText("Filtros (2)")).toBeInTheDocument();
    mockUseMediaQuery.mockReturnValue(false);
  });

  it("filtra correctamente nulls y undefined como inactivos", () => {
    mockUseMediaQuery.mockReturnValue(true);
    render(
      <FilterControls
        filters={[
          { field: "a", label: "A", type: "text", value: null },
          { field: "b", label: "B", type: "text", value: undefined },
          { field: "c", label: "C", type: "text", value: "activo" },
        ]}
        onFilterChange={noop}
        onResetFilters={noop}
      />,
    );
    expect(screen.getByText("Filtros (1)")).toBeInTheDocument();
    mockUseMediaQuery.mockReturnValue(false);
  });
});

// ── botón reset ───────────────────────────────────────────────────────────────
describe("FilterControls — botón Limpiar", () => {
  it("llama a onResetFilters al hacer clic en Limpiar (desktop)", () => {
    const onReset = vi.fn();
    render(
      <FilterControls
        filters={[textFilter("valor")]}
        onFilterChange={noop}
        onResetFilters={onReset}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /limpiar/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("muestra Limpiar en mobile cuando hay filtros", () => {
    mockUseMediaQuery.mockReturnValue(true);
    render(<FilterControls filters={[textFilter()]} onFilterChange={noop} onResetFilters={noop} />);
    expect(screen.getByRole("button", { name: /limpiar/i })).toBeInTheDocument();
    mockUseMediaQuery.mockReturnValue(false);
  });
});

// ── routing de tipos de filtro ────────────────────────────────────────────────
describe("FilterControls — renderizado por tipo de filtro", () => {
  it("type=text → renderiza FilterTextField", () => {
    render(<FilterControls filters={[textFilter()]} onFilterChange={noop} onResetFilters={noop} />);
    expect(screen.getByTestId("filter-text")).toBeInTheDocument();
  });

  it("type=select → renderiza FilterSelect", () => {
    render(
      <FilterControls filters={[selectFilter()]} onFilterChange={noop} onResetFilters={noop} />,
    );
    expect(screen.getByTestId("filter-select")).toBeInTheDocument();
  });

  it("type=date → renderiza FilterDatePicker", () => {
    render(<FilterControls filters={[dateFilter()]} onFilterChange={noop} onResetFilters={noop} />);
    expect(screen.getByTestId("filter-date")).toBeInTheDocument();
  });

  it("type=date-group → renderiza FilterDatePickerGroup", () => {
    render(
      <FilterControls
        filters={[
          { field: "fecha_inicio", label: "Desde", type: "date-group", value: "" },
          { field: "fecha_fin", label: "Hasta", type: "date-group", value: "" },
        ]}
        onFilterChange={noop}
        onResetFilters={noop}
      />,
    );
    expect(screen.getAllByTestId("filter-date-group")).toHaveLength(2);
  });

  it("type desconocido → no renderiza nada", () => {
    const { container } = render(
      <FilterControls
        filters={[{ field: "x", label: "X", type: "unknown", value: "" }]}
        onFilterChange={noop}
        onResetFilters={noop}
      />,
    );
    expect(container.querySelectorAll("[data-testid]")).toHaveLength(0);
  });

  it("elimina duplicados de campo (mismo field → solo un filtro)", () => {
    render(
      <FilterControls
        filters={[textFilter("a"), textFilter("b")]} // mismo field 'buscar'
        onFilterChange={noop}
        onResetFilters={noop}
      />,
    );
    expect(screen.getAllByTestId("filter-text")).toHaveLength(1);
  });
});

// ── mobile collapse ───────────────────────────────────────────────────────────
describe("FilterControls — mobile collapse", () => {
  it("los campos de filtro están ocultos al inicio en mobile", () => {
    mockUseMediaQuery.mockReturnValue(true);
    render(<FilterControls filters={[textFilter()]} onFilterChange={noop} onResetFilters={noop} />);
    // El input está en el DOM (Collapse unmountOnExit=true) pero no visible
    expect(screen.queryByTestId("filter-text")).not.toBeInTheDocument();
    mockUseMediaQuery.mockReturnValue(false);
  });

  it("expande los filtros al hacer clic en el botón Filtros en mobile", () => {
    mockUseMediaQuery.mockReturnValue(true);
    render(<FilterControls filters={[textFilter()]} onFilterChange={noop} onResetFilters={noop} />);
    fireEvent.click(screen.getByRole("button", { name: /filtros/i }));
    expect(screen.getByTestId("filter-text")).toBeInTheDocument();
    mockUseMediaQuery.mockReturnValue(false);
  });

  it("renderiza customFilters y children sin colapsar en desktop", () => {
    render(
      <FilterControls
        filters={[]}
        onFilterChange={noop}
        onResetFilters={noop}
        customFilters={<div data-testid="custom">Custom</div>}
      >
        <button>Acción</button>
      </FilterControls>,
    );
    expect(screen.getByTestId("custom")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Acción" })).toBeInTheDocument();
  });
});
