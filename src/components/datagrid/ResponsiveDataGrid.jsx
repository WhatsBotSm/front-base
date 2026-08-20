import React, { useState, useCallback, useMemo } from "react";
import MUIDataTable from "mui-datatables";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Box, CssBaseline, IconButton, Checkbox } from "@mui/material";
import FilterControls from "./FilterControls";
import ExcelFileHandler from "./input/ExcelFileHandler";
import DetailsRow from "./DetailsRow";
import DataGridToolbar from "./DataGridToolbar";
import DataGridState from "./DataGridState";
import DataGridFooter from "./DataGridFooter";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";

export const ResponsiveDataGrid = ({
  title = "",
  columns = [],
  excelColumns = [],
  callBackExcel = () => {},
  collectionName,
  initialFilters = [],
  sortCollection,
  keyCollectionDetalle,
  columnsDetalle = [],
  collectionNameDetalle,
  initialFiltersDet = [],
  sortCollectionDet,
  pageSize = 10,
  colaps = true,
  showFilters = true,
  customFilters = null,
  updateContext,
  updateContextDet,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [filters, setFilters] = useState(initialFilters);
  const [rowsPerPage, setRowsPerPage] = useState(6);
  const [page, setPage] = useState(0);

  const configCollection = useMemo(
    () => ({
      collectionName,
      filters,
      pageSize,
      sort: sortCollection,
      realTime: true,
    }),
    [collectionName, filters, pageSize, sortCollection],
  );

  const { rowsMap, isLoading, loadMore, hasMore, error } = useFirestoreQuery(configCollection);
  const rows = useMemo(() => Array.from(rowsMap.values()), [rowsMap]);
  const rowsPerPageOptions = useMemo(() => {
    const options = [6, pageSize, 10, 25, 50].filter(Boolean);
    return Array.from(new Set(options)).sort((a, b) => a - b);
  }, [pageSize]);

  const handleFilterChange = useCallback((field, value) => {
    setFilters((prevFilters) =>
      prevFilters.map((filter) => (filter.field === field ? { ...filter, value } : filter)),
    );
  }, []);

  const handleResetFilters = useCallback(() => setFilters(initialFilters), [initialFilters]);

  const adjustedColumns = useMemo(() => {
    return columns.map((column) => {
      const type = column.handler
        ? "handler"
        : column.checker
          ? "checker"
          : column.subname
            ? "object"
            : "default";

      const options = (() => {
        const sharedOptions = {
          ...column.options,
          display: isMobile ? !column.options?.hideOnMobile : true,
        };

        switch (type) {
          case "handler":
            return {
              ...sharedOptions,
              customBodyRender: (value, tableMeta) => {
                const row = rows[tableMeta.rowIndex];
                return (
                  <IconButton onClick={() => column.handler.fn(row)}>
                    <column.icon width="24" height="24" />
                  </IconButton>
                );
              },
            };
          case "checker":
            return {
              ...sharedOptions,
              customBodyRender: (value, tableMeta) => {
                const row = rows[tableMeta.rowIndex];
                return (
                  <Checkbox checked={row[column.name]} onChange={() => column.checker.fn(row)} />
                );
              },
            };
          case "object":
            return {
              ...sharedOptions,
              customBodyRender: (value, tableMeta) => {
                const row = rows[tableMeta.rowIndex];
                return row[column.name]?.[column.subname] ?? "";
              },
            };
          default:
            return sharedOptions;
        }
      })();

      return {
        name: column.name,
        label: column.label.toUpperCase(),
        options,
      };
    });
  }, [columns, rows, isMobile]);

  const options = useMemo(
    () => ({
      filter: true,
      sort: false,
      filterType: "dropdown",
      responsive: "standard",
      page,
      rowsPerPage,
      rowsPerPageOptions,
      onChangePage: (nextPage) => {
        setPage(nextPage);
      },
      onChangeRowsPerPage: (nextRowsPerPage) => {
        setRowsPerPage(Number(nextRowsPerPage));
        setPage(0);
      },
      selectableRows: "none",
      expandableRows: colaps,
      expandableRowsOnClick: true,
      renderExpandableRow: (rowData, rowMeta) => {
        const row = rows[rowMeta.dataIndex];
        if (!row) return null;
        return (
          <DetailsRow
            initialFiltersDet={initialFiltersDet}
            row={row}
            filedKeyCollection={keyCollectionDetalle}
            keyCollection={row[keyCollectionDetalle]}
            columnsDetalle={columnsDetalle}
            collectionNameDetalle={collectionNameDetalle}
            updateContextDet={updateContextDet}
            sortCollectionDet={sortCollectionDet}
          />
        );
      },
      customToolbar: () => (
        <DataGridToolbar title={title} count={rows.length} isLoading={isLoading} />
      ),
      customFooter: (rowCount, page, currentRowsPerPage, changeRowsPerPage, changePage) => (
        <tfoot>
          {!isMobile && (
            <tr>
              <td colSpan={adjustedColumns.length + (colaps ? 1 : 0)}>
                <DataGridFooter
                  count={rowCount}
                  page={page}
                  rowsPerPage={currentRowsPerPage}
                  rowsPerPageOptions={rowsPerPageOptions}
                  onPageChange={changePage}
                  onRowsPerPageChange={(nextRowsPerPage) => {
                    changeRowsPerPage(nextRowsPerPage);
                    setRowsPerPage(nextRowsPerPage);
                    changePage(0);
                    setPage(0);
                  }}
                  isLoading={isLoading}
                  hasMore={hasMore}
                  onLoadMore={loadMore}
                />
              </td>
            </tr>
          )}
        </tfoot>
      ),
      textLabels: {
        body: {
          noMatch: <DataGridState loading={isLoading} error={error} />,
        },
      },
    }),
    [
      colaps,
      rows,
      pageSize,
      page,
      rowsPerPage,
      rowsPerPageOptions,
      isLoading,
      hasMore,
      loadMore,
      isMobile,
      adjustedColumns.length,
      keyCollectionDetalle,
      initialFiltersDet,
      columnsDetalle,
      collectionNameDetalle,
      updateContextDet,
      sortCollectionDet,
    ],
  );

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        {showFilters ? (
          <FilterControls
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            customFilters={customFilters}
          >
            {excelColumns.length > 0 && (
              <ExcelFileHandler
                columns={excelColumns}
                onError={() => {}}
                maxFileSize={5 * 1024 * 1024}
                allowedExtensions={[".xlsx", ".xls"]}
                templateFileName={`Plantilla_${title}.xlsx`}
                sheetName={`_${title}`}
                onDataLoaded={(file) => callBackExcel(file)}
              />
            )}
          </FilterControls>
        ) : null}
        {isMobile ? (
          <DataGridFooter
            count={rows.length}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={rowsPerPageOptions}
            onPageChange={(nextPage) => {
              setPage(Math.max(0, nextPage));
            }}
            onRowsPerPageChange={(nextRowsPerPage) => {
              setRowsPerPage(Number(nextRowsPerPage));
              setPage(0);
            }}
            isLoading={isLoading}
            hasMore={hasMore}
            onLoadMore={loadMore}
          />
        ) : null}
        <Box sx={{ width: "100%", mt: showFilters || isMobile ? 2 : 0 }}>
          <MUIDataTable title={title} data={rows} columns={adjustedColumns} options={options} />
        </Box>
      </Box>
    </>
  );
};

export default ResponsiveDataGrid;
