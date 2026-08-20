import React, { useState, useCallback, useMemo } from "react";
import { DataGrid, GridToolbarContainer, GridOverlay } from "@mui/x-data-grid";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { Box, CssBaseline, IconButton, Checkbox } from "@mui/material";
import FilterControls from "./FilterControls";
import ExcelFileHandler from "./input/ExcelFileHandler";
import DetailsPanel from "./DetailsPanel";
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
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 6,
  });

  // Configuración del hook de Firestore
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
  const pageSizeOptions = useMemo(() => {
    const options = [6, pageSize, 10, 25, 50].filter(Boolean);
    return Array.from(new Set(options)).sort((a, b) => a - b);
  }, [pageSize]);

  // DataGrid requiere un campo "id"
  const rows = useMemo(
    () =>
      Array.from(rowsMap.values()).map((row, index) => ({
        ...row,
        id: row.id ?? row._id ?? row.uid ?? row.id_pedido ?? row.id_producto ?? index,
      })),
    [rowsMap],
  );

  // Manejo de filtros
  const handleFilterChange = useCallback((field, value) => {
    setFilters((prevFilters) =>
      prevFilters.map((filter) => (filter.field === field ? { ...filter, value } : filter)),
    );
  }, []);

  const handleResetFilters = useCallback(() => setFilters(initialFilters), [initialFilters]);

  // Columnas para DataGrid
  const gridColumns = useMemo(() => {
    return columns.map((column) => {
      const baseColumn = {
        field: column.name,
        headerName: column.label.toUpperCase(),
        flex: 1,
        minWidth: 150,
        hide: isMobile && column.options?.hideOnMobile,
      };

      if (column.handler) {
        return {
          ...baseColumn,
          renderCell: (params) => (
            <IconButton onClick={() => column.handler.fn(params.row)}>
              <column.icon width="24" height="24" />
            </IconButton>
          ),
        };
      }

      if (column.checker) {
        return {
          ...baseColumn,
          renderCell: (params) => (
            <Checkbox
              checked={params.row[column.name]}
              onChange={() => column.checker.fn(params.row)}
            />
          ),
        };
      }

      if (column.subname) {
        return {
          ...baseColumn,
          valueGetter: (params) => params.row[column.name]?.[column.subname] ?? "",
        };
      }

      return baseColumn;
    });
  }, [columns, isMobile]);

  // Componente para el overlay cuando no hay filas
  const NoRowsOverlay = () => (
    <GridOverlay>
      <DataGridState loading={isLoading} error={error} minHeight={120} />
    </GridOverlay>
  );

  // Toolbar personalizado
  const CustomToolbar = () => (
    <GridToolbarContainer>
      <DataGridToolbar title={title} count={rows.length} isLoading={isLoading} />
    </GridToolbarContainer>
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
            page={paginationModel.page}
            rowsPerPage={paginationModel.pageSize}
            rowsPerPageOptions={pageSizeOptions}
            onPageChange={(nextPage) =>
              setPaginationModel((current) => ({
                ...current,
                page: Math.max(0, nextPage),
              }))
            }
            onRowsPerPageChange={(nextRowsPerPage) =>
              setPaginationModel({
                page: 0,
                pageSize: Number(nextRowsPerPage),
              })
            }
            isLoading={isLoading}
            hasMore={hasMore}
            onLoadMore={loadMore}
          />
        ) : null}

        <Box sx={{ width: "100%", mt: showFilters || isMobile ? 2 : 0 }}>
          <DataGrid
            rows={rows}
            columns={gridColumns}
            loading={isLoading}
            autoHeight
            pagination
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={pageSizeOptions}
            hideFooter
            components={{
              Toolbar: CustomToolbar,
              NoRowsOverlay,
            }}
            getDetailPanelContent={({ row }) =>
              colaps ? (
                <DetailsPanel
                  row={row}
                  initialFiltersDet={initialFiltersDet}
                  columnsDetalle={columnsDetalle}
                  collectionNameDetalle={collectionNameDetalle}
                  keyCollectionDetalle={keyCollectionDetalle}
                  updateContextDet={updateContextDet}
                  sortCollectionDet={sortCollectionDet}
                />
              ) : null
            }
            getDetailPanelHeight={() => "auto"}
          />
          {!isMobile ? (
            <DataGridFooter
              count={rows.length}
              page={paginationModel.page}
              rowsPerPage={paginationModel.pageSize}
              rowsPerPageOptions={pageSizeOptions}
              onPageChange={(nextPage) =>
                setPaginationModel((current) => ({
                  ...current,
                  page: Math.max(0, nextPage),
                }))
              }
              onRowsPerPageChange={(nextRowsPerPage) =>
                setPaginationModel({
                  page: 0,
                  pageSize: Number(nextRowsPerPage),
                })
              }
              isLoading={isLoading}
              hasMore={hasMore}
              onLoadMore={loadMore}
            />
          ) : null}
        </Box>
      </Box>
    </>
  );
};

export default ResponsiveDataGrid;
