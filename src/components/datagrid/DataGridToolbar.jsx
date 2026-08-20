import React from "react";
import { Box, Typography } from "@mui/material";

const DataGridToolbar = ({ title = "", count = 0, isLoading = false }) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        p: 1.5,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {title ? (
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
        ) : null}
        <Typography variant="caption" color="text.secondary">
          {isLoading && count === 0 ? "Cargando registros..." : `${count} registros`}
        </Typography>
      </Box>

      <Box />
    </Box>
  );
};

export default DataGridToolbar;
