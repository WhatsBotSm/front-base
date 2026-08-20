import React, { useState } from "react";
import { Button, Box, Dialog, DialogContent, Typography, IconButton } from "@mui/material";
import { useSnackbar } from "notistack";
import { useApp } from "@/contexts/AppContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import BasuraIcon from "@/assets/iconos/basura.jsx"; // Considera usar un icono diferente para cambiar estado
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function PanelChangeStatusProducto({ producto, onClose }) {
  const { App, token } = useApp();
  const [openDialogDel, setOpenDialogDel] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const [selectedProducto, setSelectedProducto] = useState(producto);
  const { changeProductoStatus } = useProducto();

  const handleCloseDelProducto = () => {
    setOpenDialogDel(false);
    setSelectedProducto(null);
  };

  const handleChangeStatus = (producto) => {
    if (producto) {
      if (
        !producto.id_producto ||
        producto.id_producto.length === 0 ||
        producto.id_producto[0] === false
      ) {
        enqueueSnackbar("Error, no hay producto para cambiar el estado.");
        onClose();
      } else {
        changeProductoStatus(producto.id_producto, token, producto)
          .then((response) => {
            if (response) {
              onClose();
              enqueueSnackbar("El estado del producto fue actualizado con éxito", {
                variant: "success",
              });
            }
          })
          .catch((error) => {
            enqueueSnackbar("Error al cambiar el estado del producto: " + error.message, {
              variant: "error",
            });
          })
          .finally(() => {
            onClose();
          });
      }
    }
  };

  return (
    <Box>
      <DialogContent>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h4" component="h2" gutterBottom>
            ¿Está seguro de cambiar el estado de este producto?
          </Typography>
          <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
            <IconButton color="error" onClick={() => handleChangeStatus(selectedProducto)}>
              <BasuraIcon width="48" height="48" />
            </IconButton>

            <IconButton onClick={onClose}>
              <CancelarIcon width="48" height="48" />
            </IconButton>
          </Box>
        </Box>
      </DialogContent>
    </Box>
  );
}
