import React, { useEffect, useMemo, useState } from "react";
import { Box, Dialog, DialogContent } from "@mui/material";
import actualizar from "@/assets/iconos/actualizar.jsx";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
// import { useAsesor } from "@/contexts/AsesorContext.jsx";
import EditarAsesor from "./RegistrarAsesor.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import { useNavigate, useLocation } from "react-router-dom";

const PanelListaAsesor = React.memo(() => {
  const { App, configCollections } = useApp();
  // const { actualizaAsesor } = useAsesor();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const location = useLocation();

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedAsesor, setSelectedAsesor] = useState(null);

  const handleEditar = (asesor) => {
    setSelectedAsesor(asesor);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedAsesor(null);
  };

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [App, isAuthenticated, navigate, location.pathname]);

  const columns = useMemo(
    () => [
      { name: "nombre", label: "Nombre" },
      { name: "sol_activas", label: "Activas" },
      { name: "max_sol_activas", label: "max_activas" },
      { name: "Editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
    ],
    [],
  );
  const columnsDeta = useMemo(
    () => [
      { name: "phone", label: "Teléfono" },
      { name: "descripcion", label: "descripcion" },
      { name: "zona", label: "zona" },
      { name: "nivel", label: "nivel" },
      // {
      //   name: "ultima_asignacion",
      //   label: "Fecha",
      //   options: {
      //     customBodyRender: (value) => {
      //       if (!value) return "";
      //       if (value.seconds) {
      //         return fDate(new Date(value.seconds * 1000));
      //       }
      //       return fDate(value);
      //     },
      //   },
      // },
    ],
    [],
  );

  const { asesor } = configCollections;
  const { title, filters: initialFilters, pageSize } = asesor;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={asesor.collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        initialFilters={initialFilters}
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          {selectedAsesor && (
            <EditarAsesor asesorBot={selectedAsesor} onClose={handleClose} isEditing={true} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
});
PanelListaAsesor.displayName = "PanelListaAsesor";
export default PanelListaAsesor;
