import React, { useState } from "react";
import PropTypes from "prop-types";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import FilterControls from "./FilterControls";
import { Box, Button } from "@mui/material";

const ResponsiveDataGrid = ({
  collectionName,
  columns,
  pageSize = 10,
  initialFilters = [],
  actionColumns,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [filters, setFilters] = useState(initialFilters);

  const { rows, isLoading, loadMore, hasMore, error } = useFirestoreQuery({
    collectionName,
    filters,
    pageSize,
  });

  const handleFilterChange = (field, value) => {
    setFilters((prevFilters) =>
      prevFilters.map((filter) => (filter.field === field ? { ...filter, value } : filter)),
    );
  };

  const handleResetFilters = () => setFilters(initialFilters);

  // Adjust columns based on the screen size
  const adjustedColumns = columns.map((column) => ({
    ...column,
    hide: isMobile ? column.hideOnMobile : false,
  }));

  return (
    <Box sx={{ width: "100%" }}>
      <FilterControls
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
      />
      <Box sx={{ height: 400 }}>
        {error && <Box sx={{ color: "red", mb: 2 }}>{error}</Box>}
        <DataGrid
          rows={rows}
          columns={[...adjustedColumns, ...actionColumns]} // Add the actions column here
          pageSize={pageSize}
          rowsPerPageOptions={[pageSize]}
          disableSelectionOnClick
          loading={isLoading}
          sx={{
            "& .MuiDataGrid-root": {
              backgroundColor: theme.palette.background.paper,
            },
            "& .MuiDataGrid-cell": {
              fontSize: isMobile ? "0.75rem" : "1rem",
            },
            "& .MuiDataGrid-columnHeaders": {
              fontSize: isMobile ? "0.75rem" : "1rem",
            },
          }}
        />
        <Button
          variant="contained"
          onClick={loadMore}
          disabled={!hasMore || isLoading}
          sx={{ mt: 2 }}
        >
          Load More
        </Button>
      </Box>
    </Box>
  );
};

ResponsiveDataGrid.propTypes = {
  collectionName: PropTypes.string.isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      field: PropTypes.string.isRequired,
      headerName: PropTypes.string.isRequired,
      flex: PropTypes.number,
      hideOnMobile: PropTypes.bool,
    }),
  ).isRequired,
  pageSize: PropTypes.number,
  initialFilters: PropTypes.arrayOf(
    PropTypes.shape({
      field: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      operator: PropTypes.string.isRequired,
      value: PropTypes.any,
    }),
  ),
};

export default ResponsiveDataGrid;
