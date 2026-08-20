/**
 * PATRÓN: componente de navegación/layout
 * — verificar semántica HTML (nav, links), renderizado condicional y separadores.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HeaderBreadcrumbs from "./HeaderBreadcrumbs";

describe("HeaderBreadcrumbs", () => {
  it("muestra el heading cuando se provee", () => {
    render(<HeaderBreadcrumbs heading="Usuarios" />);
    expect(screen.getByRole("heading", { name: "Usuarios" })).toBeInTheDocument();
  });

  it("no muestra heading cuando no se provee", () => {
    const { container } = render(<HeaderBreadcrumbs />);
    expect(container.querySelector("h2")).toBeNull();
  });

  it("renderiza los links de breadcrumb", () => {
    render(<HeaderBreadcrumbs links={["Inicio", "Usuarios", "Detalle"]} />);
    expect(screen.getByText("Inicio")).toBeInTheDocument();
    expect(screen.getByText("Usuarios")).toBeInTheDocument();
    expect(screen.getByText("Detalle")).toBeInTheDocument();
  });

  it("el último link tiene estilo activo (text-foreground)", () => {
    const { container } = render(<HeaderBreadcrumbs links={["Inicio", "Activo"]} />);
    const spans = container.querySelectorAll("nav span");
    const lastSpan = spans[spans.length - 1];
    expect(lastSpan).toHaveClass("text-foreground");
    expect(lastSpan).toHaveClass("font-medium");
  });

  it("los links intermedios tienen estilo muted", () => {
    render(<HeaderBreadcrumbs links={["Inicio", "Medio", "Final"]} />);
    // El primer span es "Inicio" → clase text-muted-foreground (no activo)
    expect(screen.getByText("Inicio")).toHaveClass("text-muted-foreground");
  });

  it("renderiza el action cuando se provee", () => {
    render(<HeaderBreadcrumbs heading="Test" action={<button>Nuevo</button>} />);
    expect(screen.getByRole("button", { name: "Nuevo" })).toBeInTheDocument();
  });

  it("renderiza moreLinks como anchors externos", () => {
    render(<HeaderBreadcrumbs moreLink={["https://example.com"]} />);
    const link = screen.getByRole("link", { name: "https://example.com" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("acepta moreLink como string en lugar de array", () => {
    render(<HeaderBreadcrumbs moreLink="https://docs.example.com" />);
    expect(screen.getByRole("link")).toBeInTheDocument();
  });

  it("no crashea con links vacío", () => {
    expect(() => render(<HeaderBreadcrumbs links={[]} />)).not.toThrow();
  });
});
