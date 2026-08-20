import {
  Box,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  IconButton,
  CircularProgress,
  Card,
  CardContent,
  Typography,
} from "@mui/material";

import { Close, AssignmentInd } from "@mui/icons-material";

const ReasignarSolicitudDialog = ({
  solicitud,
  asesores,
  selectedAsesor,
  onAsesorChange,
  onReasignarAsesor,
  onReasignarSolicitud,
  onClose,
  loading,
}) => {
  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">Reasignar Solicitud</Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="subtitle2" color="textSecondary">
            Solicitud:
          </Typography>
          <Typography variant="body1" gutterBottom>
            #{solicitud.id}
          </Typography>

          <Typography variant="subtitle2" color="textSecondary">
            Teléfono:
          </Typography>
          <Typography variant="body1" gutterBottom>
            {solicitud.telefono}
          </Typography>

          <Typography variant="subtitle2" color="textSecondary">
            Asesor actual:
          </Typography>
          <Typography variant="body1" gutterBottom>
            {solicitud.asesor_asignado || "Sin asignar"}
          </Typography>
        </CardContent>
      </Card>

      <Box mb={4}>
        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>Seleccionar Asesor</InputLabel>
          <Select
            value={selectedAsesor}
            onChange={(e) => onAsesorChange(e.target.value)}
            label="Seleccionar Asesor"
            disabled={loading}
          >
            <MenuItem value="">
              <em>Seleccione un asesor</em>
            </MenuItem>
            {asesores?.map((asesor) => {
              const asesorId = asesor.id_asesor ?? asesor.id;
              const asesorLabel = asesor.nombre || asesor.name || "Sin nombre";
              const asesorMeta = asesor.phone || asesor.email || "Sin dato";

              return (
                <MenuItem key={asesorId} value={asesorId}>
                  {asesorLabel} ({asesorMeta})
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={onReasignarAsesor}
          disabled={loading || !selectedAsesor}
          startIcon={loading ? <CircularProgress size={20} /> : <AssignmentInd />}
          sx={{ mb: 2 }}
        >
          {loading ? "Reasignando..." : "Reasignar a Asesor Específico"}
        </Button>
      </Box>

      <Typography variant="body2" color="textSecondary" align="center" gutterBottom>
        O
      </Typography>

      <Button
        variant="outlined"
        color="secondary"
        fullWidth
        onClick={onReasignarSolicitud}
        disabled={loading}
        startIcon={<AssignmentInd />}
      >
        Reasignar al siguiente disponible
      </Button>
    </Box>
  );
};

export default ReasignarSolicitudDialog;
