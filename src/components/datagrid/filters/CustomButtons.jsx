import React from "react";
import { Box, Button } from "@mui/material";

const CustomButtons = ({ onClear, onClose }) => (
  <Box sx={{ position: "absolute", right: 8, bottom: 8, display: "flex" }}>
    {onClear && (
      <Button
        onClick={onClear}
        sx={{
          color: "primary.main",
          mr: 1,
          "&:hover": {
            backgroundColor: "transparent",
          },
        }}
      >
        Limpiar
      </Button>
    )}
    <Button
      onClick={onClose}
      sx={{
        color: "primary.main",
        "&:hover": {
          backgroundColor: "transparent",
        },
      }}
    >
      Cerrar
    </Button>
  </Box>
);

export default CustomButtons;
