import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponsiveDataGrid } from "./ResponsiveDataGrid.jsx";

const mocks = vi.hoisted(() => ({
  useMediaQuery: vi.fn(),
  useFirestoreQuery: vi.fn(),
}));

vi.mock("mui-datatables", () => ({
  default: (props) => {
    globalThis.__muiDataTableProps = props;
    return <div data-testid="mui-datatable" />;
  },
}));

vi.mock("@mui/material/useMediaQuery", () => ({
  default: mocks.useMediaQuery,
}));

vi.mock("@mui/material/styles", () => ({
  useTheme: () => ({
    breakpoints: {
      down: () => "down(sm)",
    },
  }),
}));

vi.mock("@/hooks/useFirestoreQuery.jsx", () => ({
  default: mocks.useFirestoreQuery,
}));

vi.mock("./FilterControls", () => ({
  default: ({ children, filters, onFilterChange, onResetFilters }) => (
    <div data-testid="filter-controls">
      <pre data-testid="filters-state">{JSON.stringify(filters)}</pre>
      <button type="button" onClick={() => onFilterChange(filters[0]?.field, "updated")}>
        change-filter
      </button>
      <button type="button" onClick={onResetFilters}>
        reset-filters
      </button>
      {children}
    </div>
  ),
}));

vi.mock("./input/ExcelFileHandler", () => ({
  default: ({ templateFileName, sheetName, onDataLoaded }) => (
    <button type="button" data-testid="excel-handler" onClick={() => onDataLoaded("excel-file")}>
      {templateFileName}-{sheetName}
    </button>
  ),
}));

vi.mock("./DataGridToolbar", () => ({
  default: ({ title, count, isLoading }) => (
    <div data-testid="toolbar">
      {title}|{count}|{String(isLoading)}
    </div>
  ),
}));

vi.mock("./DataGridFooter", () => ({
  default: ({
    count,
    page,
    rowsPerPage,
    rowsPerPageOptions,
    onPageChange,
    onRowsPerPageChange,
    isLoading,
    hasMore,
    onLoadMore,
  }) => (
    <div data-testid="footer">
      <span>{count}</span>
      <span>{page}</span>
      <span>{rowsPerPage}</span>
      <span>{rowsPerPageOptions.join(",")}</span>
      <span>{String(isLoading)}</span>
      <span>{String(hasMore)}</span>
      <button type="button" onClick={() => onPageChange(page + 1)}>
        next-page
      </button>
      <button type="button" onClick={() => onRowsPerPageChange(25)}>
        rows-25
      </button>
      <button type="button" onClick={onLoadMore}>
        load-more
      </button>
    </div>
  ),
}));

vi.mock("./DetailsRow", () => ({
  default: ({ row, keyCollection }) => (
    <div data-testid="details-row">
      {row?.id}|{String(keyCollection)}
    </div>
  ),
}));

vi.mock("./DataGridState", () => ({
  default: ({ loading, error }) => (
    <div data-testid="grid-state">
      {String(loading)}|{String(Boolean(error))}
    </div>
  ),
}));

const handlerFn = vi.fn();
const checkerFn = vi.fn();

const rows = [
  { id: "1", name: "Alice", active: true, profile: { city: "CDMX" }, detailsId: "d-1" },
  { id: "2", name: "Bob", active: false, profile: { city: "Monterrey" }, detailsId: "d-2" },
];

const columns = [
  { name: "name", label: "name", options: { hideOnMobile: true } },
  {
    name: "action",
    label: "action",
    handler: { fn: handlerFn },
    icon: ({ width, height }) => <svg data-testid="action-icon" width={width} height={height} />,
  },
  { name: "active", label: "active", checker: { fn: checkerFn } },
  { name: "profile", label: "profile", subname: "city" },
];

describe("ResponsiveDataGrid", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.__muiDataTableProps = undefined;
    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: new Map(rows.map((row) => [row.id, row])),
      isLoading: false,
      loadMore: vi.fn(),
      hasMore: true,
      error: null,
    });
  });

  it("arma columnas, toolbar y acciones para desktop", () => {
    mocks.useMediaQuery.mockReturnValue(false);

    render(
      <ResponsiveDataGrid
        title="Usuarios"
        columns={columns}
        excelColumns={[{ name: "name" }]}
        collectionName="users"
        initialFilters={[{ field: "name", value: "" }]}
        pageSize={25}
        keyCollectionDetalle="detailsId"
        columnsDetalle={[{ name: "foo" }]}
        collectionNameDetalle="user_details"
        updateContext={() => {}}
        updateContextDet={() => {}}
      />,
    );

    const tableProps = globalThis.__muiDataTableProps;

    expect(screen.getByTestId("filter-controls")).toBeInTheDocument();
    expect(screen.getByTestId("excel-handler")).toHaveTextContent("Plantilla_Usuarios.xlsx");
    expect(screen.getByTestId("mui-datatable")).toBeInTheDocument();
    expect(screen.getByTestId("filters-state")).toHaveTextContent('"value":""');

    fireEvent.click(screen.getByRole("button", { name: "change-filter" }));
    expect(screen.getByTestId("filters-state")).toHaveTextContent('"value":"updated"');

    fireEvent.click(screen.getByRole("button", { name: "reset-filters" }));
    expect(screen.getByTestId("filters-state")).toHaveTextContent('"value":""');

    expect(tableProps.columns.map((column) => column.label)).toEqual([
      "NAME",
      "ACTION",
      "ACTIVE",
      "PROFILE",
    ]);
    expect(tableProps.options.rowsPerPageOptions).toEqual([6, 10, 25, 50]);

    const toolbarView = render(tableProps.options.customToolbar());
    expect(toolbarView.getByTestId("toolbar")).toHaveTextContent("Usuarios|2|false");

    const handlerCell = tableProps.columns[1].options.customBodyRender(null, { rowIndex: 0 });
    const handlerView = render(handlerCell);
    fireEvent.click(within(handlerView.container).getByRole("button"));
    expect(handlerFn).toHaveBeenCalledWith(rows[0]);

    const checkerCell = tableProps.columns[2].options.customBodyRender(null, { rowIndex: 1 });
    const checkerView = render(checkerCell);
    fireEvent.click(within(checkerView.container).getByRole("checkbox"));
    expect(checkerFn).toHaveBeenCalledWith(rows[1]);

    expect(tableProps.columns[3].options.customBodyRender(null, { rowIndex: 0 })).toBe("CDMX");
  });

  it("usa el footer mobile y respeta el callback de Excel", () => {
    mocks.useMediaQuery.mockReturnValue(true);
    const onExcel = vi.fn();
    const loadMore = vi.fn();

    mocks.useFirestoreQuery.mockReturnValue({
      rowsMap: new Map(rows.map((row) => [row.id, row])),
      isLoading: true,
      loadMore,
      hasMore: false,
      error: new Error("boom"),
    });

    render(
      <ResponsiveDataGrid
        title="Usuarios"
        columns={columns}
        excelColumns={[{ name: "name" }]}
        callBackExcel={onExcel}
        collectionName="users"
        showFilters={false}
        keyCollectionDetalle="detailsId"
        columnsDetalle={[{ name: "foo" }]}
        collectionNameDetalle="user_details"
        updateContext={() => {}}
        updateContextDet={() => {}}
      />,
    );

    expect(screen.getByTestId("footer")).toHaveTextContent("2");
    expect(screen.queryByTestId("filter-controls")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "load-more" }));
    expect(loadMore).toHaveBeenCalledTimes(1);

    // On mobile, customFooter returns an empty <tfoot> (not null) to suppress MUIDataTable's built-in footer.
    // Render inside a <table> to satisfy DOM nesting rules, then check no DataGridFooter is inside it.
    const footerEl = globalThis.__muiDataTableProps.options.customFooter(2, 0, 6, vi.fn(), vi.fn());
    const wrapper = document.createElement("table");
    document.body.appendChild(wrapper);
    const footerView = render(footerEl, { container: wrapper });
    expect(footerView.queryByTestId("footer")).not.toBeInTheDocument();
  });
});
