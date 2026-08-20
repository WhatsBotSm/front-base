import React from "react";
import { Dialog, DialogContent } from "@mui/material";

import EditarDescuento from "../PanelEditarDescuento.jsx";

export const EditarDescuentoDialog = ({ open, onClose, descuento }) => {
  return (
    // Se abre el dialog del formulario de edición mandando
    <Dialog open={open} onClose={onClose}>
      <DialogContent>
        {descuento && (
          // En la vista de edición se manda el descuento que se esta editando y el onClose
          <EditarDescuento descuento={descuento} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
};
