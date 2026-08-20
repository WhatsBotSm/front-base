/**
 * PATRÓN: componente MUI simple (sin mocks)
 * — MUI renderiza al DOM normalmente en jsdom, solo verificar texto y roles.
 * — No mockear MUI a menos que sea necesario; los overrides de CSS vars en App.css no afectan jsdom.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DataGridState from "./DataGridState";

describe("DataGridState", () => {
  it("muestra mensaje vacío por defecto cuando no hay loading ni error", () => {
    render(<DataGridState />);
    expect(screen.getByText("No se encontraron registros")).toBeInTheDocument();
  });

  it("muestra un mensaje vacío personalizado", () => {
    render(<DataGridState emptyMessage="Sin datos disponibles" />);
    expect(screen.getByText("Sin datos disponibles")).toBeInTheDocument();
  });

  it("muestra CircularProgress cuando loading es true", () => {
    const { container } = render(<DataGridState loading />);
    // MUI CircularProgress renderiza role="progressbar"
    expect(container.querySelector('[role="progressbar"]')).toBeInTheDocument();
  });

  it("no muestra el mensaje vacío cuando loading es true", () => {
    render(<DataGridState loading />);
    expect(screen.queryByText("No se encontraron registros")).not.toBeInTheDocument();
  });

  it("muestra el mensaje de error cuando se provee un Error", () => {
    render(<DataGridState error={new Error("Error de conexión")} />);
    expect(screen.getByText("Error de conexión")).toBeInTheDocument();
  });

  it("muestra el error como string cuando no es instancia de Error", () => {
    render(<DataGridState error="Falló la consulta" />);
    expect(screen.getByText("Falló la consulta")).toBeInTheDocument();
  });

  it("el error tiene prioridad sobre loading", () => {
    render(<DataGridState loading error={new Error("Error")} />);
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
