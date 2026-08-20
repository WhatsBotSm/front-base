import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

const DataGridState = ({
  loading = false,
  error = null,
  emptyMessage = "No se encontraron registros",
  minHeight = 180,
}) => {
  if (error) {
    return (
      <Box
        sx={{
          minHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 3,
          textAlign: "center",
        }}
      >
        <Typography color="error" variant="body2">
          {error.message || String(error)}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        textAlign: "center",
      }}
    >
      {loading ? (
        <CircularProgress size={24} />
      ) : (
        <Typography color="text.secondary" variant="body2">
          {emptyMessage}
        </Typography>
      )}
    </Box>
  );
};

export default DataGridState;
