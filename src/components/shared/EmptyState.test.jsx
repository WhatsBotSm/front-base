import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import EmptyState from "./EmptyState";

const IconMock = (props) => <svg data-testid="icon" {...props} />;

describe("EmptyState", () => {
  it("muestra el título por defecto", () => {
    render(<EmptyState />);
    expect(screen.getByText("Sin resultados")).toBeInTheDocument();
  });

  it("muestra título y descripción personalizados", () => {
    render(<EmptyState title="No hay datos" description="Intenta con otros filtros" />);
    expect(screen.getByText("No hay datos")).toBeInTheDocument();
    expect(screen.getByText("Intenta con otros filtros")).toBeInTheDocument();
  });

  it("renderiza el ícono cuando se provee", () => {
    render(<EmptyState icon={IconMock} />);
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("no renderiza el ícono cuando no se provee", () => {
    render(<EmptyState />);
    expect(screen.queryByTestId("icon")).not.toBeInTheDocument();
  });

  it("no renderiza descripción cuando no se provee", () => {
    render(<EmptyState title="Solo título" />);
    // The description <p> has class text-muted-foreground; the title has text-foreground
    expect(document.querySelector(".text-muted-foreground")).not.toBeInTheDocument();
  });

  it("renderiza el action cuando se provee", () => {
    render(<EmptyState action={<button>Agregar</button>} />);
    expect(screen.getByRole("button", { name: "Agregar" })).toBeInTheDocument();
  });

  it("aplica className adicional", () => {
    const { container } = render(<EmptyState className="custom-class" />);
    expect(container.firstChild).toHaveClass("custom-class");
  });
});
