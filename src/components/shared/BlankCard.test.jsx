/**
 * PATRÓN: componentes de presentación simples
 * — verificar que renderiza children, aplica clases base, y acepta className adicional.
 * — no mockear nada: son componentes sin dependencias externas.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlankCard from "./BlankCard";

describe("BlankCard", () => {
  it("renderiza sus children", () => {
    render(
      <BlankCard>
        <p>Contenido</p>
      </BlankCard>,
    );
    expect(screen.getByText("Contenido")).toBeInTheDocument();
  });

  it("aplica las clases base de card", () => {
    const { container } = render(<BlankCard />);
    const el = container.firstChild;
    expect(el).toHaveClass("rounded-xl");
    expect(el).toHaveClass("border");
    expect(el).toHaveClass("bg-card");
    expect(el).toHaveClass("shadow-sm");
  });

  it("fusiona className adicional con clases base", () => {
    const { container } = render(<BlankCard className="p-8" />);
    expect(container.firstChild).toHaveClass("p-8");
    expect(container.firstChild).toHaveClass("rounded-xl");
  });

  it("renderiza sin children sin lanzar error", () => {
    expect(() => render(<BlankCard />)).not.toThrow();
  });
});
