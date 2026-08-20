//importaciones necesarias
import React, { useState, useEffect } from "react";
import {
  Button,
  Box,
  Typography,
  CircularProgress,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "dayjs/locale/es";
import { useSnackbar } from "notistack";
import { usePedido } from "@/contexts/PedidoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import PanelUpdPedidos from "./PanelUpdPedidos.jsx";
import PanelpedidodetalleDetalle from "./PanelPedidoDetalle.jsx";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CancelarDetallePed from "./CancelarDetalle.jsx";
import PanelupdPedidoDetalle from "./PanelupdPedDetalle.jsx";
import moment from "moment-timezone";
import { fsdb } from "@/servicios/firebase/config.js";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import exclamacion from "../iconos/exclamacion.jpg";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import { useDetallePedido } from "@/contexts/PedidoDetalleContext.jsx";

//finalizacion de importaciones
const AlertCard = ({ open, message, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  if (!open) return null;
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        marginTop: 1,
        backgroundColor: "error.main",
        color: "white",
        padding: 2,
        borderRadius: 3,
        boxShadow: 20,
        position: "absolute",
        top: 450, // Ajusta esta posición según sea necesario
        left: 50,
      }}
    >
      <Typography variant="body2">{message}</Typography>
      <IconButton onClick={onClose} sx={{ color: "white" }}>
        <CloseIcon />
      </IconButton>
    </Box>
  );
};

export default function ConsultaPedidos(pedido, paquete) {
  const { getAllPedido, listaPedido, updListaPedi, updListaDetPed } = usePedido();
  const { updListaDetallePedi } = useDetallePedido();
  const { App, token, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  const fecha = moment(); //moment para la fecha actualizada donde se trae de firebase
  const { enqueueSnackbar } = useSnackbar(); //para mensaje de alerta para el usuario
  // Estados para la alerta en Card
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  //para el icono de busqueda
  const [pedidoToEdit, setPedidoToEdit] = useState(null); //para abrir el dialogo

  const [selectPedido, setselectPedido] = useState(null);
  const [openDialog, setOpenDialog] = useState(false); // Define el estado para controlar el diálogo
  const [openDialogDetallePedido, setopenDialogDetallePedido] = useState(false); //para el estado del dialogo de detalle pedido
  const [openDialogUpdDetallePedido, setopenDialogUpdDetallePedido] = useState(false); //para actualizar detalle pedido
  const [openDialogCancelar, setOpenDialogCancelar] = useState(false); //cancelar detalle pedido
  const [detallePedidoToEdit, setDetallePedidoToEdit] = useState(null);
  const [PedidoFormValues, setPedidoFormValues] = useState({
    id_pedido: "",
    status_pedido: "",
    title: "",
    email: "",
    phone: "",
    link_pedido: "",
    id_descuento: "",
  });

  //abrir y cerrar dialogo para editar pedido
  const handleDialogClose = () => {
    setselectPedido(null);
    setPedidoToEdit(null); //Archivo PanelUpdPedidos
    setOpenDialog(false); // Cierra el diálogo cuando se hace clic en el botón "Cancelar"
  };
  const handleDialogOpen = (pedido) => {
    setselectPedido(pedido);
    setPedidoToEdit(pedido); //Archivo PanelUpdPedidos
    setOpenDialog(true); // Abre el diálogo cuando se hace clic en el icono de editar
  };
  //cierra el dialogo de Detalle Pedido y abre el dialogo para detalle pedido
  const handleDialogCloseDetallePedido = () => {
    setopenDialogDetallePedido(false); // Cierra el diálogo cuando se hace clic en el botón "Cancelar"
  };
  const handleDialogOpenDetalle = (pedido) => {
    setselectPedido(pedido);
    setPedidoFormValues({
      id_detalle_pedido: pedido.id_detalle_pedido,
      id_pedido: pedido.id_pedido,
      status_pedido: pedido.status_pedido,
    });
    setopenDialogDetallePedido(true);
  };
  //fin dialogo para insertar detalle

  //dialogo de UPD detalle pedido inicio
  const handleDialogCloseDetallePedidoUpd = () => {
    //cierra el dialogo para actualizar el detalle pedido
    setopenDialogUpdDetallePedido(false);
  };
  const handleDialogOpenDetalleUpd = (detallePedido) => {
    //sirve para abrir el dialogo de detalle para actualizar
    setDetallePedidoToEdit(detallePedido); //Archivo
    setopenDialogUpdDetallePedido(true);
  };

  //fin del dialogo UPD detalle pedido
  //dialogo de cancelar detalle
  const handleDialogCloseCancelar = () => {
    //cierra el dialogo para cancelar un detalle
    setOpenDialogCancelar(false);
  };
  const handleDialogOpenCancelar = (detallePedido) => {
    //abre el dialogo para cancelar un detalle
    setPedidoToEdit(detallePedido);
    setOpenDialogCancelar(true);
  };
  //fin cancelar detalle
  // Componente para mostrar Alertas

  const isButtonDisabled = (status) => status === "Cancelado";
  const isProducto = (name_prod) =>
    !!name_prod && name_prod !== "NA" && name_prod.toLowerCase() !== "paquete"; // true si hay nombre de producto
  const isPaquete = (id_paquete) => !!id_paquete && id_paquete > 0; // true si hay un id de paquete válido
  const isPaquetename = (nombre_paquete) => !!nombre_paquete && nombre_paquete !== "NA"; // nombre válido distinto de NA

  //manejadores para botones de actualizar y cancelar al estar desabilitados y para abrir mis dialogos
  const handleUpdateClick = (detallePedido) => {
    const tieneProducto = isProducto(detallePedido.name_prod);
    const tienePaquete =
      isPaquete(detallePedido.id_paquete) && isPaquetename(detallePedido.nombre_paquete);

    if (tieneProducto && !tienePaquete) {
      // solo producto, permitido
      handleDialogOpenDetalleUpd(detallePedido);
    } else if (!tieneProducto && tienePaquete) {
      // solo paquete, permitido
      handleDialogOpenDetalleUpd(detallePedido);
    } else if (isButtonDisabled(detallePedido.status)) {
      // está cancelado
      setAlertMessage('El detalle del pedido está "Cancelado" y no se puede actualizar.', {
        variant: "error",
      });
      setAlertOpen(true);
    } else {
      // combinación no válida (ambos o ninguno)
      setAlertMessage("Solo se puede actualizar un producto o un paquete, no ambos.", {
        variant: "warning",
      });
      setAlertOpen(true);
    }
  };

  const handleCancelClick = (detallePedido) => {
    const tieneProducto = isProducto(detallePedido.name_prod);
    const tienePaquete =
      isPaquete(detallePedido.id_paquete) && isPaquetename(detallePedido.nombre_paquete);

    if (tieneProducto && !tienePaquete) {
      // Solo producto, permitido cancelar
      handleDialogOpenCancelar(detallePedido);
    } else if (!tieneProducto && tienePaquete) {
      // Solo paquete, permitido cancelar
      handleDialogOpenCancelar(detallePedido);
    } else if (isButtonDisabled(detallePedido.status)) {
      // Ya está cancelado
      setAlertMessage(
        '!!!El detalle del pedido ya está "Cancelado" y no se puede volver a cancelar.',
        { variant: "error" },
      );
      setAlertOpen(true);
    } else {
      // Caso no válido: ambos o ninguno
      setAlertMessage("Solo se puede cancelar un producto o un paquete, no ambos.", {
        variant: "warning",
      });
      setAlertOpen(true);
    }
  };

  const columns = [
    { name: "title", label: "Tít." },
    { name: "phone", label: "Tel." },
    // { name: 'status_pedido', label: 'Estatus' },
    // { name: 'email', label: 'Email' },
    { name: "total_pedido", label: "Tot. ped*" },
    { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleDialogOpen } },
    {
      name: "agregar",
      label: "Agregar",
      icon: GuardarIcon,
      handler: { fn: handleDialogOpenDetalle },
    },
  ];
  //fin del dialogo pedido

  const columnsDetalle = [
    // { name: 'name_prod', label: 'Producto/Paquete' },
    { name: "name_prod", label: "Producto" },
    { name: "nombre_paquete", label: "Paquete" },
    { name: "categoria", label: "Categoría Pedido" },
    { name: "cantidad", label: "Pz" },
    { name: "prec_unit", label: "Prec.Unidad" },
    { name: "status", label: "Status" },
    { name: "total_prod", label: "Total" },
    {
      name: "actualizar",
      label: "Actualizar",
      icon: GuardarIcon,
      handler: { fn: handleUpdateClick },
    },
    { name: "cancelar", label: "Cancelar", icon: CancelarIcon, handler: { fn: handleCancelClick } },
  ];

  //en caso de que sea diferente la listaPedidoView se mostrara una transicion de icono de circulo para que el usuario entienda que esta cargando la pagina
  if (!ResponsiveDataGrid) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }
  const { pedidos } = configCollections;
  const {
    title,
    collectionName,
    collectionNameDetalle,
    filters: initialFilters,
    filtersDetalle: initialFiltersDet,
    pageSize,
  } = pedidos;

  return (
    <Box sx={{ position: "relative" }}>
      {/* //cuerpo de pedidos */}
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        pageSize={pageSize}
        initialFilters={initialFilters}
        columnsDetalle={columnsDetalle}
        collectionNameDetalle={collectionNameDetalle}
        initialFiltersDet={initialFiltersDet}
        updateContext={updListaPedi}
        updateContextDet={updListaDetPed}
      />

      {/* Diálogo para actualizar pedido */}
      <Dialog open={openDialog} onClose={handleDialogClose}>
        <DialogTitle sx={{ textAlign: "center" }}>Actualizar Pedido</DialogTitle>
        <Box sx={{ display: "flex", justifycontent: "flex-end" }}>
          <Button onClick={handleDialogClose} color="primary">
            <CloseIcon style={{ color: "black" }} />
          </Button>
        </Box>
        <DialogContent>
          <PanelUpdPedidos pedido={pedidoToEdit} onClose={handleDialogClose} />
        </DialogContent>
      </Dialog>

      {/* Diálogo para insertar detalle de pedido */}
      <Dialog open={openDialogDetallePedido} onClose={() => setopenDialogDetallePedido(false)}>
        <DialogTitle sx={{ textAlign: "center" }}>Insertar Detalle Pedido</DialogTitle>
        <Box sx={{ display: "flex", justifycontent: "flex-end" }}>
          <Button onClick={handleDialogCloseDetallePedido} color="primary">
            <CloseIcon style={{ color: "black" }} />
          </Button>
        </Box>
        <DialogContent>
          {PedidoFormValues && (
            <PanelpedidodetalleDetalle
              pedido={PedidoFormValues}
              onClose={handleDialogCloseDetallePedido}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* dialogopara actualizar detalle pedido */}
      <Dialog
        open={openDialogUpdDetallePedido}
        on
        onClose={() => setopenDialogUpdDetallePedido(false)}
      >
        <DialogTitle sx={{ textAlign: "center" }}>Actualizar Detalle Pedido</DialogTitle>
        <Box sx={{ display: "flex", justifycontent: "flex-end" }}>
          <Button onClick={handleDialogCloseDetallePedidoUpd} color="primary">
            <CloseIcon style={{ color: "black" }} />
          </Button>
        </Box>
        <DialogContent>
          {detallePedidoToEdit && (
            <PanelupdPedidoDetalle
              detallePedido={detallePedidoToEdit}
              onClose={handleDialogCloseDetallePedidoUpd}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* dialogopara cancelar pedido detalle */}
      <Dialog
        open={openDialogCancelar}
        on
        onClose={() => setOpenDialogCancelar(false)}
        maxWidth="sm"
        fullWidth
      >
        <Box sx={{ display: "flex", justifycontent: "flex-end" }}>
          <Button onClick={handleDialogCloseCancelar} color="primary">
            <CloseIcon style={{ color: "black" }} />
          </Button>
          <DialogTitle sx={{ textAlign: "center" }}>
            ¿Deseas cancelar el Detalle Pedido?
          </DialogTitle>
        </Box>
        <Box sx={{ display: "center", justifyContent: "Center" }}>
          <img src={exclamacion} style={{ height: 110, width: 110 }} />
        </Box>
        <Typography variant="body2" color="text.secondary" style={{ textAlign: "center" }}>
          El status del detalle cambiará (no se podrá cambiar).
        </Typography>

        <DialogContent>
          {pedidoToEdit && (
            <CancelarDetallePed
              style={{ justifyContent: "center" }}
              pedido={pedidoToEdit}
              onClose={handleDialogCloseCancelar}
            />
          )}
        </DialogContent>
      </Dialog>
      {/* Componente de Alerta en Card */}
      {alertOpen && (
        <AlertCard open={alertOpen} message={alertMessage} onClose={() => setAlertOpen(false)} />
      )}
    </Box>
  );
}
