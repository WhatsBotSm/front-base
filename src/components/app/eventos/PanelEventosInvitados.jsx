import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Box, Dialog, DialogContent, Grid } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import { useSnackbar } from "notistack";
import { useEventos } from "@/contexts/EventosContext.jsx";
import { useInvitados } from "@/contexts/InvitadosContext.jsx";
import { useNavigate } from "react-router-dom";
import EditarEventos from "./PanelEditarEventos.jsx";
import InsertarInvitado from "../eventos/PanelRegistroEventosInvitados.jsx";
import EditarInvitado from "../eventos/PanelEditarEventosInvitados.jsx";
import DeleteDetalle from "./PanelDeleteInvitado.jsx";
import actual from "@/assets/iconos/actualizar.jsx";
import agregar from "@/assets/iconos/guardar.jsx";
import BasuraIcon from "@/assets/iconos/basura.jsx";

const PanelEventos = React.memo(function PanelEventos() {
  const { App, token, configCollections } = useApp();

  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [openEventoDialog, setOpenEventoDialog] = useState(false);
  const [selectedEvento, setSelectedEvento] = useState(null);

  const [openInvitadoInsertDialog, setOpenInvitadoInsertDialog] = useState(false);
  const [invitadoFormValues, setInvitadoFormValues] = useState(null);

  const [openInvitadoEditDialog, setOpenInvitadoEditDialog] = useState(false);
  const [selectedDetalle, setSelectedDetalle] = useState(null);

  const [openDialogDetDel, setOpenDialogDetDel] = useState(false);

  const { updListaInvitados, updInvitado, saveInvitadoBatch } = useInvitados();

  const { updListaEventos, listaEventos } = useEventos();
  const listaArrEven = Array.from(listaEventos.values());
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [App, isAuthenticated, navigate]);

  const handleCloseInvitadoInsertDialog = () => {
    setOpenInvitadoInsertDialog(false);
    setInvitadoFormValues(null);
  };

  const handleOpenInvitadoInsertDialog = (evento) => {
    setInvitadoFormValues({
      id_evento: evento.id_evento,
      id_persona: 0,
      phone: "",
      asistencia: false,
    });
    setOpenInvitadoInsertDialog(true);
  };

  const handleCloseInvitadoEditDialog = () => {
    setOpenInvitadoEditDialog(false);
    setSelectedDetalle(null);
  };

  const handleCloseDelDetalle = () => {
    setOpenDialogDetDel(false);
    setSelectedDetalle(null);
  };

  const handleOpenDelDetalle = (detalle) => {
    setOpenDialogDetDel(true);
    setSelectedDetalle(detalle);
  };

  const handleCloseEventoDialog = () => {
    setOpenEventoDialog(false);
    setSelectedEvento(null);
  };

  const handleChecked = (invitado) => {
    let newInvitadoValues = {
      id_persona: invitado?.id_persona,
      id_evento: invitado?.id_evento,
      asistencia: !invitado.asistencia,
      phone: invitado?.phone,
      estatus: invitado?.estatus,
    };
    let invi_id = newInvitadoValues.id_evento;

    updInvitado(token, invi_id, newInvitadoValues);
    enqueueSnackbar("Asistencia modificada", { variant: "success" });
  };

  const columns = useMemo(
    () => [
      { name: "titulo", label: "Título" },
      { name: "status", label: "Estado" },
      {
        name: "insertar",
        label: "Invitados ",
        icon: agregar,
        handler: { fn: handleOpenInvitadoInsertDialog },
      },
    ],
    [],
  );

  const columnsDeta = [
    {
      name: "asistencia",
      label: "Asistencia",
      icon: actual,
      checker: { fn: handleChecked },
    },
    { name: "alias", label: "Persona" },
    { name: "phone", label: "Número de celular" },
    // { name: 'estatus', label: 'Estatus ' },
    // { name: 'editarDet', label: 'Editar', icon: actual, handler: { fn: handleEditarInvitado } },
    {
      name: "eliminar",
      label: "Eliminar",
      icon: BasuraIcon,
      handler: { fn: handleOpenDelDetalle },
    },
  ];

  const callBackExcelFile = useCallback((excel) => {
    console.log("Importar excel", excel);
    saveInvitadoBatch(token, excel).then((resultado) => {
      if (resultado) {
        enqueueSnackbar("Invitados importados correctamente", { variant: "success" });
      } else {
        enqueueSnackbar("Error al importar invitados", { variant: "error" });
      }
    });
  }, []);

  const excelColumns = [
    {
      required: true,
      key: "evento",
      label: "Evento",
      options: listaArrEven.map((option) => `${option.id}*.(${option.titulo})`),
      exampleValue: `${listaArrEven[0]?.id}*.(${listaArrEven[0]?.titulo})`,
      width: 25,
    },
    {
      required: true,
      key: "country",
      label: "País",
      options: ["521", "1", "44", "34"],
      exampleValue: "521",
      width: 10,
    },
    { required: true, key: "phone", label: "Núm", exampleValue: "55xxxxxxxx", width: 12 },
    // { required: true, key: "descrip", label: "Descripción", exampleValue: "ej_descripcion", width: 35 },
  ];

  let keyCollection = "id_evento";
  const { eventos } = configCollections;
  const {
    title,
    collectionName,
    filters: initialFilters,
    collectionNameDetalle,
    filtersDetalle,
    pageSize,
  } = eventos;

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        columnsDetalle={columnsDeta}
        pageSize={pageSize}
        initialFilters={initialFilters}
        keyCollectionDetalle={keyCollection}
        updateContext={updListaEventos}
        collectionNameDetalle={collectionNameDetalle}
        initialFiltersDet={filtersDetalle}
        updateContextDet={updListaInvitados}
        excelColumns={excelColumns}
        callBackExcel={callBackExcelFile}
      />
      <Dialog open={openEventoDialog} onClose={handleCloseEventoDialog}>
        <DialogContent>
          {selectedEvento && (
            <EditarEventos evento={selectedEvento} onClose={handleCloseEventoDialog} />
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={openInvitadoInsertDialog} onClose={handleCloseInvitadoInsertDialog}>
        <Grid justifyContent="center">
          <DialogContent>
            {invitadoFormValues && (
              <InsertarInvitado
                invitado={invitadoFormValues}
                onClose={handleCloseInvitadoInsertDialog}
              />
            )}
          </DialogContent>
        </Grid>
      </Dialog>
      <Dialog open={openInvitadoEditDialog} onClose={handleCloseInvitadoEditDialog}>
        <Grid justifyContent="center">
          <DialogContent>
            {selectedDetalle && (
              <EditarInvitado invitado={selectedDetalle} onClose={handleCloseInvitadoEditDialog} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>
      <Dialog open={openDialogDetDel} onClose={handleCloseDelDetalle}>
        <DialogContent>
          {selectedDetalle && (
            <DeleteDetalle detalle={selectedDetalle} onClose={handleCloseDelDetalle} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
});
export default PanelEventos;
