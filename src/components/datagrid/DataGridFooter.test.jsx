import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DataGridFooter from "./DataGridFooter";

const defaultProps = {
  count: 50,
  page: 0,
  rowsPerPage: 6,
  rowsPerPageOptions: [6, 10, 25, 50],
  onPageChange: vi.fn(),
  onRowsPerPageChange: vi.fn(),
  isLoading: false,
  hasMore: true,
  onLoadMore: vi.fn(),
};

describe("DataGridFooter", () => {
  it("muestra rango y total correctamente", () => {
    render(<DataGridFooter {...defaultProps} />);
    expect(screen.getByText("1–6 de 50")).toBeInTheDocument();
  });

  it("muestra 0 registros cuando count es 0", () => {
    render(<DataGridFooter {...defaultProps} count={0} />);
    expect(screen.getByText("0 registros")).toBeInTheDocument();
  });

  it("deshabilita prev en primera página", () => {
    render(<DataGridFooter {...defaultProps} page={0} />);
    const buttons = screen.getAllByRole("button");
    const prevBtn = buttons.find((b) => b.querySelector("svg") && buttons.indexOf(b) > 0);
    // El botón prev es el penúltimo (antes del next)
    expect(buttons[buttons.length - 2]).toBeDisabled();
  });

  it("deshabilita next en última página", () => {
    render(<DataGridFooter {...defaultProps} count={6} page={0} rowsPerPage={6} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons[buttons.length - 1]).toBeDisabled();
  });

  it("llama onPageChange con página siguiente al hacer click en next", () => {
    const onPageChange = vi.fn();
    render(<DataGridFooter {...defaultProps} page={1} onPageChange={onPageChange} />);
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 1]);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("llama onPageChange con página anterior al hacer click en prev", () => {
    const onPageChange = vi.fn();
    render(<DataGridFooter {...defaultProps} page={2} onPageChange={onPageChange} />);
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 2]);
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("llama onRowsPerPageChange al cambiar el select de filas", () => {
    const onRowsPerPageChange = vi.fn();
    render(<DataGridFooter {...defaultProps} onRowsPerPageChange={onRowsPerPageChange} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "25" } });
    expect(onRowsPerPageChange).toHaveBeenCalledWith(25);
  });

  it("llama onLoadMore al hacer click en consultar más", () => {
    const onLoadMore = vi.fn();
    render(<DataGridFooter {...defaultProps} onLoadMore={onLoadMore} />);
    fireEvent.click(screen.getByRole("button", { name: /consultar más/i }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("deshabilita el botón de cargar más cuando hasMore es false", () => {
    render(<DataGridFooter {...defaultProps} hasMore={false} />);
    expect(screen.getByRole("button", { name: /sin más/i })).toBeDisabled();
  });

  it("muestra spinner cuando isLoading es true", () => {
    render(<DataGridFooter {...defaultProps} isLoading={true} />);
    const refreshIcon = document.querySelector(".animate-spin");
    expect(refreshIcon).toBeInTheDocument();
  });

  it("calcula el rango correctamente en páginas intermedias", () => {
    render(<DataGridFooter {...defaultProps} count={50} page={2} rowsPerPage={10} />);
    expect(screen.getByText("21–30 de 50")).toBeInTheDocument();
  });
});
