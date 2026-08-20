import React, { useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent, Button } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import ResponsiveDataGridExt from "../../datagrid/ResponsiveDataGridExt.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import DialogTitle from "@mui/material/DialogTitle";
import actualizar from "@/assets/iconos/actualizar.jsx";
import { usePersonas } from "@/contexts/PersonasContext.jsx";
import EditarPersonas from "./PanelEditarPersonas.jsx";
import { getPersona } from "@/servicios/api/persona.js";
const initialFilters = [
  {
    field: "status",
    label: "Status",
    type: "select",
    options: ["Activo", "Inactivo"],
    operator: "==",
    value: "Activo",
    fsdb: true,
  },
];

const PanelPersonas = React.memo(({ phone }) => {
  const { App, token, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  const { updListaPersonas } = usePersonas();
  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState(null);

  const collectionName = "Persona";
  const title = "Personas";
  // Modal de Editar
  const handleEditar = (persona) => {
    setSelectedPersona(persona);
    setOpen(true);
  };

  // Cerrar modal de edición
  const handleClose = () => {
    setOpen(false);
    setSelectedPersona(null);
  };

  const columns = [
    { name: "nombre", label: "Nombres" },
    { name: "apaterno", label: "Ap. Paterno" },
    { name: "amaterno", label: "Ap. Materno" },
    { name: "editar", label: "Editar", icon: actualizar, handler: { fn: handleEditar } },
  ];

  const columnsDeta = [
    { name: "status", label: "Estado" },
    { name: "phone", label: "Teléfono" },
    { name: "correo", label: "Correo" },
  ];

  useEffect(() => {
    getPersona(phone);
  }, [getPersona]);

  //datos para probar si no es la api
  const ejemplo = [
    {
      nombre: "Juan",
      apaterno: "Pérez",
      amaterno: "García",
      status: "Activo",
      phone: "123456789",
      correo: "juan@example.com",
    },
    // Agrega más datos de ejemplo si es necesario
  ];
  return (
    <Box>
      {ejemplo.length === 0 ? (
        <p>No hay personas disponibles.</p>
      ) : (
        <ResponsiveDataGrid
          title={title}
          collectionName={collectionName}
          columns={columns}
          columnsDetalle={columnsDeta}
          pageSize={1}
          initialFilters={initialFilters}
          colaps={false}
          updateContext={updListaPersonas}
        />
      )}
      <Dialog open={open} on onClose={() => setOpen(false)}>
        <DialogTitle sx={{ display: "flex", justifyContent: "flex-end" }}></DialogTitle>
        <DialogContent>
          {selectedPersona && <EditarPersonas persona={selectedPersona} onClose={handleClose} />}
        </DialogContent>
      </Dialog>
      {/* persona no se conecta con firebase. Usaremos ResponsiveDataGridExt pero sin firestore(conectado al backend) */}
    </Box>
  );
});
PanelPersonas.displayName = "PanelPersonas";
export default PanelPersonas;
