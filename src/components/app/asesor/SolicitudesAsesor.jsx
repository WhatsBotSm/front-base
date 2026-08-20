import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Box, Dialog, DialogContent, Grid, Alert, Chip, Stack } from "@mui/material";
import { AssignmentInd, CheckCircle, Person, ChatBubbleOutline } from "@mui/icons-material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useAsesor } from "@/contexts/AsesorContext.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import { useNavigate } from "react-router-dom";
import { fDateTimeSuffix } from "@/utils/formatTime";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import ReasignarSol from "./ReasignarSol.jsx";
import AtenderSol from "./AtenderSol.jsx";
import AsesorInboxDialog from "./AsesorInboxDialog.jsx";
import dayjs from "dayjs";
import "dayjs/locale/es";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";

const PanelSolAsesor = React.memo(function PanelSolAsesor() {
  const { App, token, configCollections } = useApp();
  const { cerrarSolicitud, reasignarAsesor, reasignarSolicitud } = useAsesor();
  const [selectedDate, setSelectedDate] = useState(dayjs());

  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  // Estados
  const [openCerrarDialog, setOpenCerrarDialog] = useState(false);
  const [openReasignarDialog, setOpenReasignarDialog] = useState(false);
  const [openInboxDialog, setOpenInboxDialog] = useState(false);
  const [selectedSolAsesor, setSelectedSolAsesor] = useState(null);
  const [selectedAsesorReasignar, setSelectedAsesorReasignar] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleOpenSolicitud = useCallback((solicitud) => {
    setSelectedSolAsesor(solicitud);
    setOpenInboxDialog(true);
  }, []);

  const handleAtenderSolicitud = useCallback((solicitud) => {
    setSelectedSolAsesor(solicitud);
    setOpenInboxDialog(false);
    setOpenCerrarDialog(true);
  }, []);

  const handleReasignarClick = useCallback((solicitud) => {
    setSelectedSolAsesor(solicitud);
    setSelectedAsesorReasignar("");
    setOpenInboxDialog(false);
    setOpenReasignarDialog(true);
  }, []);

  const handleCerrarSolicitud = useCallback(
    async (comentario) => {
      if (!selectedSolAsesor?.id) {
        setError("No hay solicitud seleccionada");
        return;
      }

      setLoading(true);
      setError(null);
      try {
        await cerrarSolicitud(token, selectedSolAsesor.id, {
          comentario,
          modified_by: App?.username || "sistema",
        });
        setSuccess("Solicitud cerrada exitosamente");
        setOpenCerrarDialog(false);
        setSelectedSolAsesor((prev) => (prev ? { ...prev, estado: "cerrado" } : prev));
        setRefreshKey((prev) => prev + 1); // Forzar refresco del grid
      } catch (err) {
        setError(err.message || "Error al cerrar la solicitud");
      } finally {
        setLoading(false);
      }
    },
    [selectedSolAsesor, cerrarSolicitud, token, App?.username],
  );

  const handleReasignarAsesor = useCallback(async () => {
    if (!selectedSolAsesor?.id || !selectedAsesorReasignar) {
      setError("Debe seleccionar una solicitud y un asesor");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await reasignarAsesor(token, selectedSolAsesor.id, selectedAsesorReasignar, {
        modified_by: App?.username || "sistema",
      });
      setSuccess("Solicitud reasignada exitosamente");
      setOpenReasignarDialog(false);
      setOpenInboxDialog(false);
      setSelectedAsesorReasignar("");
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message || "Error al reasignar la solicitud");
    } finally {
      setLoading(false);
    }
  }, [selectedSolAsesor, selectedAsesorReasignar, reasignarAsesor, token, App?.username]);

  const handleReasignarSolicitud = useCallback(async () => {
    if (!selectedSolAsesor?.id) {
      setError("No hay solicitud seleccionada");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await reasignarSolicitud(token, selectedSolAsesor.id, {
        modified_by: App?.username || "sistema",
      });
      setSuccess("Solicitud reasignada al siguiente asesor disponible");
      setOpenReasignarDialog(false);
      setOpenInboxDialog(false);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message || "Error al reasignar la solicitud");
    } finally {
      setLoading(false);
    }
  }, [selectedSolAsesor, reasignarSolicitud, token, App?.username]);

  const handleCloseAll = () => {
    setOpenInboxDialog(false);
    setOpenCerrarDialog(false);
    setOpenReasignarDialog(false);
    setSelectedAsesorReasignar("");
    setError(null);
    setSuccess(null);
  };

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [App, isAuthenticated, navigate]);

  const getEstadoChip = (estado) => {
    switch (estado) {
      case "enEspera":
        return <Chip label="En Espera" color="warning" size="small" />;
      case "enProceso":
        return <Chip label="En Proceso" color="info" size="small" />;
      case "Enviado":
        return <Chip label="Enviado" color="success" size="small" />;
      case "cerrado":
        return <Chip label="Cerrado" color="default" size="small" />;
      default:
        return <Chip label={estado} size="small" />;
    }
  };

  const columns = useMemo(
    () => [
      {
        name: "telefono",
        label: "Teléfono",
        options: {
          customBodyRender: (value) => (
            <Box display="flex" alignItems="center">
              <Person sx={{ mr: 1, fontSize: 16 }} />
              {value}
            </Box>
          ),
        },
      },
      {
        name: "abrir",
        label: "Inbox",
        icon: ChatBubbleOutline,
        handler: { fn: handleOpenSolicitud },
      },
      {
        name: "fecha_solicitud",
        label: "Fecha",
        options: {
          customBodyRender: (value) => {
            if (!value) return "";
            if (value.seconds) {
              return fDateTimeSuffix(new Date(value.seconds * 1000));
            }
            return fDateTimeSuffix(value);
          },
        },
      },
      {
        name: "atender",
        label: "Atender",
        icon: CheckCircle,
        handler: { fn: handleAtenderSolicitud },
      },
      {
        name: "reasignar",
        label: "Reasignar",
        icon: AssignmentInd,
        handler: { fn: handleReasignarClick },
      },
      {
        name: "estado",
        label: "Estado",
        options: {
          customBodyRender: (value) => getEstadoChip(value),
        },
      },
    ],
    [handleOpenSolicitud, handleAtenderSolicitud, handleReasignarClick],
  );

  const columnsDeta = useMemo(
    () => [
      { name: "respuesta_1", label: "Respuesta 1" },
      { name: "respuesta_2", label: "Respuesta 2" },
      { name: "respuesta_3", label: "Respuesta 3" },
      { name: "respuesta_4", label: "Respuesta 4" },
      {
        name: "telefono_asesor",
        label: "Asesor",
        options: {
          customBodyRender: (value) => (
            <Box display="flex" alignItems="center">
              <Person sx={{ mr: 1, fontSize: 16 }} />
              {value || "Sin asignar"}
            </Box>
          ),
        },
      },
    ],
    [],
  );

  const { solicitudes_asesor, asesor } = configCollections;
  const { title, filters: initialFilters, pageSize } = solicitudes_asesor;

  const collectionName = useMemo(() => {
    if (!App?.idbot) return "";
    const formatoMes = selectedDate.format("YYYY-MM");
    return `solicitudes_asesor_${App.idbot}/${formatoMes}/solicitudes`;
  }, [App, selectedDate]);

  const asesorFilters = useMemo(
    () => (
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
        <DatePicker
          views={["year", "month"]}
          label="Seleccionar mes"
          value={selectedDate}
          onChange={(newValue) => setSelectedDate(newValue)}
          minDate={dayjs("2024-01-01")}
          maxDate={dayjs()}
          slotProps={{
            textField: {
              fullWidth: true,
              sx: {
                "& .MuiInputBase-input": {
                  textTransform: "capitalize",
                },
              },
            },
          }}
        />
      </LocalizationProvider>
    ),
    [selectedDate],
  );

  const asesoresCollection = useMemo(
    () => ({
      collectionName: asesor?.collectionName,
      filters: asesor?.filters || [],
      pageSize: asesor?.pageSize || 50,
      realTime: true,
      enabled: Boolean(asesor?.collectionName),
    }),
    [asesor],
  );

  const { rowsMap: asesoresMap } = useFirestoreQuery(asesoresCollection);
  const asesores = useMemo(() => Array.from(asesoresMap.values()), [asesoresMap]);

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      {/* DataGrid */}
      <Grid item xs={12}>
        {selectedDate ? (
          <Stack spacing={2}>
            {error ? (
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            ) : null}
            {success ? (
              <Alert severity="success" onClose={() => setSuccess(null)}>
                {success}
              </Alert>
            ) : null}
            <ResponsiveDataGrid
              key={refreshKey}
              title={title}
              collectionName={collectionName}
              columns={columns}
              columnsDetalle={columnsDeta}
              pageSize={pageSize}
              initialFilters={initialFilters}
              customFilters={asesorFilters}
            />

            <Dialog open={openInboxDialog} onClose={handleCloseAll} maxWidth="md" fullWidth>
              {selectedSolAsesor ? (
                <AsesorInboxDialog
                  open={openInboxDialog}
                  solicitud={selectedSolAsesor}
                  onClose={handleCloseAll}
                  onAtender={handleAtenderSolicitud}
                  onReasignar={handleReasignarClick}
                />
              ) : null}
            </Dialog>

            {/* Dialog para Cerrar Solicitud */}
            <Dialog open={openCerrarDialog} onClose={handleCloseAll} maxWidth="sm" fullWidth>
              <DialogContent>
                {selectedSolAsesor && (
                  <AtenderSol
                    solicitud={selectedSolAsesor}
                    onClose={handleCloseAll}
                    onSubmit={handleCerrarSolicitud}
                    loading={loading}
                  />
                )}
              </DialogContent>
            </Dialog>

            {/* Dialog para Reasignar */}
            <Dialog open={openReasignarDialog} onClose={handleCloseAll} maxWidth="sm" fullWidth>
              <DialogContent>
                {selectedSolAsesor && (
                  <ReasignarSol
                    solicitud={selectedSolAsesor}
                    asesores={asesores}
                    selectedAsesor={selectedAsesorReasignar}
                    onAsesorChange={setSelectedAsesorReasignar}
                    onReasignarAsesor={handleReasignarAsesor}
                    onReasignarSolicitud={handleReasignarSolicitud}
                    onClose={handleCloseAll}
                    loading={loading}
                  />
                )}
              </DialogContent>
            </Dialog>
          </Stack>
        ) : (
          <Alert severity="info">Seleccione un mes para ver las solicitudes</Alert>
        )}
      </Grid>
    </Grid>
  );
});

export default PanelSolAsesor;
