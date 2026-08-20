import React, { useState } from "react";
import { Button, Box, Dialog, DialogContent, Typography, IconButton } from "@mui/material";
import { useSnackbar } from "notistack";
import { useApp } from "@/contexts/AppContext.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import BasuraIcon from "@/assets/iconos/basura.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function PanelDeleteDetalle({ detalle, onClose }) {
  const { App, token } = useApp();
  const [openDialogDetDel, setOpenDialogDetDel] = useState(false);
  const { enqueueSnackbar } = useSnackbar(); //muestra notificaciones
  const [selectedDetalle, setSelectedDetalle] = useState(detalle); //almacena el is del paquete que se seleccione
  const { deleteDetPaquete } = usePaquete(); //llama funciones para el funcionamiento desde el context_paquete

  const handleCloseDelDetalle = () => {
    setOpenDialogDetDel(false);
    setSelectedDetalle(null);
  };

  const handleDelete = (detalle) => {
    if (detalle) {
      //si el detalle existe entra aqui
      if (
        //si el id_detalle no existe, es falso o no tiene ningun registro entra aqui
        !detalle.id_detalle_paquete ||
        detalle.id_detalle_paquete.length === 0 ||
        detalle.id_detalle_paquete[0] === false
      ) {
        enqueueSnackbar("Error, no hay detalle del paquete "); //notificacion de error
        onClose(); //cierra el dialogo
      } else {
        let updatedetalle = { status: "Inactivo" };
        let statusDetalle = {
          updatedetalle,
        };
        //en caso contrario entra aqui
        deleteDetPaquete(detalle.id_detalle_paquete, token, statusDetalle) //funcion para eliminar el detalle
          .then((response) => {
            if (response) {
              //si se realizo correctamente entra aqui
              onClose(); //cierra el dialogo
              enqueueSnackbar("El producto fue eliminado con éxito", { variant: "success" }); //notificacion de correcto
            }
          })
          .catch((error) => {
            enqueueSnackbar("Error al eliminar el producto: " + error.message, {
              variant: "error",
            });
          })
          .finally(() => {
            onClose(); //cierra el dialogo de eliminar
          });
      }
    }
  };

  return (
    <Box>
      <DialogContent>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h4" component="h2" gutterBottom>
            ¿Está seguro de eliminar este producto del paquete?
          </Typography>
          <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
            <IconButton color="error" onClick={() => handleDelete(selectedDetalle)}>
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
