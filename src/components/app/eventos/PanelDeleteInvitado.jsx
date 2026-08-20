import React, { useState } from "react";
import { Box, DialogContent, Typography, IconButton } from "@mui/material";
import { useSnackbar } from "notistack";
import { useApp } from "@/contexts/AppContext.jsx";
import { useInvitados } from "@/contexts/InvitadosContext.jsx";
import BasuraIcon from "@/assets/iconos/basura.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function PanelDeleteDetalle({ detalle, onClose }) {
  const { token } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const [selectedDetalle] = useState(detalle); //almacena el id del invitado que se seleccione
  const { updInvitado } = useInvitados();

  const handleDelete = (detalle) => {
    if (detalle) {
      //si el detalle existe entra aqui
      if (
        //si el id_detalle no existe, es falso o no tiene ningun registro entra aqui
        !detalle.phone ||
        detalle.phone.length === 0 ||
        detalle.phone[0] === false
      ) {
        enqueueSnackbar("Error, no hay invitado "); //notificacion de error
        onClose(); //cierra el dialogo
      } else {
        //en caso contrario entra aqui
        let newInvitadoValues = {
          id_persona: detalle?.id_persona,
          id_evento: detalle?.id_evento,
          asistencia: false,
          phone: detalle?.phone,
          estatus: "eliminado",
        };
        let invi_id = newInvitadoValues.id_evento;

        updInvitado(token, invi_id, newInvitadoValues);
        onClose(); //cierra el dialogo
        enqueueSnackbar("El invitado fue eliminado con éxito", { variant: "success" }); //notificacion de correcto
      }
    }
  };

  return (
    <Box>
      <DialogContent>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h4" component="h2" gutterBottom>
            ¿Está seguro de eliminar este invitado?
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
