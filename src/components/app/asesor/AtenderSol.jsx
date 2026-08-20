import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  IconButton,
  CircularProgress,
  Card,
  CardContent,
  Typography,
} from "@mui/material";

import { CheckCircle, Close } from "@mui/icons-material";
import { fDateTimeSuffix } from "@/utils/formatTime";
import dayjs from "dayjs";
import "dayjs/locale/es";

const CerrarSolicitudDialog = ({ solicitud, onClose, onSubmit, loading }) => {
  const [comentario, setComentario] = useState("");

  const handleSubmit = () => {
    onSubmit(comentario);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">Atender Solicitud</Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="subtitle2" color="textSecondary">
            Teléfono:
          </Typography>
          <Typography variant="body1" gutterBottom>
            {solicitud.telefono}
          </Typography>

          <Typography variant="subtitle2" color="textSecondary">
            Fecha:
          </Typography>
          <Typography variant="body1" gutterBottom>
            {fDateTimeSuffix(
              solicitud.fecha_solicitud?.seconds
                ? new Date(solicitud.fecha_solicitud.seconds * 1000)
                : solicitud.fecha_solicitud,
            )}
          </Typography>
        </CardContent>
      </Card>

      <Box component="form">
        <FormControl fullWidth sx={{ mb: 3 }}>
          {/* <InputLabel>Comentario de cierre</InputLabel> */}
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            rows={4}
            style={{
              width: "100%",
              padding: "12px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontFamily: "inherit",
              fontSize: "inherit",
              resize: "vertical",
            }}
            placeholder="Ingrese el comentario de cierre..."
          />
        </FormControl>

        <Box display="flex" justifyContent="flex-end" gap={2}>
          <Button onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={loading || !comentario.trim()}
            startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
          >
            {loading ? "Cerrando..." : "Cerrar Solicitud"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
export default CerrarSolicitudDialog;
