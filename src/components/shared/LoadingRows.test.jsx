import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LoadingRows from "./LoadingRows";

describe("LoadingRows", () => {
  it("renderiza el número correcto de filas por defecto (5)", () => {
    const { container } = render(<LoadingRows />);
    const rows = container.querySelectorAll(".flex.items-center");
    expect(rows).toHaveLength(5);
  });

  it("renderiza el número de filas indicado", () => {
    const { container } = render(<LoadingRows rows={3} />);
    const rows = container.querySelectorAll(".flex.items-center");
    expect(rows).toHaveLength(3);
  });

  it("renderiza el número correcto de columnas por fila", () => {
    const { container } = render(<LoadingRows rows={1} cols={4} />);
    const skeletons = container.querySelectorAll(".flex.items-center > *");
    expect(skeletons).toHaveLength(4);
  });

  it("aplica className adicional al wrapper", () => {
    const { container } = render(<LoadingRows className="custom-class" />);
    expect(container.firstChild).toHaveClass("custom-class");
  });

  it("los skeletons tienen flex-grow:1 para distribuirse uniformemente", () => {
    const { container } = render(<LoadingRows rows={1} cols={2} />);
    const skeletons = container.querySelectorAll(".flex.items-center > *");
    skeletons.forEach((el) => {
      // jsdom expands `flex: 1` to `flex-grow: 1; flex-shrink: 1; flex-basis: 0%`
      expect(el.style.flexGrow).toBe("1");
    });
  });
});
