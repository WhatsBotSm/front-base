/**
 * PATRÓN: componente con múltiples modos de renderizado (props booleanas)
 * — un describe por modo: default, cardheading, dense, con action/footer.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DashboardCard from "./DashboardCard";

describe("DashboardCard — modo default (sin cardheading)", () => {
  it("muestra título y children", () => {
    render(
      <DashboardCard title="Ventas">
        <p>Gráfica</p>
      </DashboardCard>,
    );
    expect(screen.getByText("Ventas")).toBeInTheDocument();
    expect(screen.getByText("Gráfica")).toBeInTheDocument();
  });

  it("muestra subtitle cuando se provee", () => {
    render(<DashboardCard title="Ventas" subtitle="Último mes" />);
    expect(screen.getByText("Último mes")).toBeInTheDocument();
  });

  it("muestra action cuando se provee", () => {
    render(<DashboardCard title="X" action={<button>Ver más</button>} />);
    expect(screen.getByRole("button", { name: "Ver más" })).toBeInTheDocument();
  });

  it("no muestra subtitle si no se provee", () => {
    render(<DashboardCard title="Solo título" />);
    expect(screen.queryByText("Solo título").nextSibling).toBeNull();
  });
});

describe("DashboardCard — modo cardheading", () => {
  it("muestra headtitle en lugar de title", () => {
    render(<DashboardCard cardheading headtitle="Encabezado" />);
    expect(screen.getByText("Encabezado")).toBeInTheDocument();
  });

  it("muestra headsubtitle cuando se provee", () => {
    render(<DashboardCard cardheading headtitle="H" headsubtitle="Sub" />);
    expect(screen.getByText("Sub")).toBeInTheDocument();
  });

  it("no muestra headsubtitle si no se provee", () => {
    const { container } = render(<DashboardCard cardheading headtitle="Solo H" />);
    // No debe haber un <p> de subtítulo
    const subtitles = container.querySelectorAll(".text-muted-foreground");
    expect(subtitles).toHaveLength(0);
  });
});

describe("DashboardCard — footer y middlecontent", () => {
  it("renderiza footer al final", () => {
    render(<DashboardCard footer={<div data-testid="footer">Pie</div>} />);
    expect(screen.getByTestId("footer")).toBeInTheDocument();
  });

  it("renderiza middlecontent", () => {
    render(<DashboardCard middlecontent={<div data-testid="middle">Medio</div>} />);
    expect(screen.getByTestId("middle")).toBeInTheDocument();
  });
});

describe("DashboardCard — dense", () => {
  it("aplica p-4 en modo dense en lugar de p-5", () => {
    const { container } = render(<DashboardCard dense />);
    const inner = container.querySelector(".p-4");
    expect(inner).toBeInTheDocument();
  });

  it("aplica p-5 por defecto", () => {
    const { container } = render(<DashboardCard />);
    const inner = container.querySelector(".p-5");
    expect(inner).toBeInTheDocument();
  });
});
