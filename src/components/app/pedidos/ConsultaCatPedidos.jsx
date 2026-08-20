//incio de importaciones necesarias para formulario consulta de categoria pedidos
import React, { useState, useEffect } from "react";
import { Button, Box, CircularProgress } from "@mui/material";
import { useSnackbar } from "notistack";
import CloseIcon from "@mui/icons-material/Close";
import { useCatPedido } from "@/contexts/CategoriaPedidoContext.jsx";
import { useApp } from "@/contexts/AppContext";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import PanelUpdCatPedidos from "./PanelUpdCatPedidos.jsx";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";

const initialFiltersDet = [
  { field: "id_cat_ped", label: "Categoría", operator: "==", value: "id_cat_ped", fsdb: true },
];

// Componente funcional que maneja las consultas de categoria pedido
export default function ConsultaCatPedidos() {
  const { listaCatPedido, updListaCatPedi } = useCatPedido();
  //App y Token
  const { App, token, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  //agregar mensajes para el usuario
  const { enqueueSnackbar } = useSnackbar();
  // Define los estados para manejar la búsqueda, el diálogo y la paginación
  const [openDialog, setOpenDialog] = useState(false); // Define el estado para controlar el diálogo
  const [pedidoToEdit, setPedidoToEdit] = useState(null);
  const [intentos, setIntentos] = useState(0);
  //lista de categoria pedido para la visualización
  const [listaCategoriaView, setListaCategoriasView] = useState([]);

  // Efecto para obtener las categorías de pedido cuando cambian las dependencias
  useEffect(() => {
    //Validacion
    const realizarConsulta = idbot && token && intentos < INTENTOS_LOADVIEW;
    if (listaCatPedido.size === 0 && realizarConsulta) {
      setIntentos(intentos + 1);
      //context para obtencion de los datos
      // getAllCatPedido(
      //     token,
      //     idbot,
      //     paginaActual
      // );
    }
  }, [listaCatPedido, token]);

  // Función para cerrar el diálogo y abrir el dialogo
  const handleDialogClose = () => {
    setOpenDialog(false); // Cierra el diálogo cuando se hace clic en el botón "Cancelar"
  };
  const handleDialogOpen = (categoria) => {
    setPedidoToEdit(categoria);
    setOpenDialog(true); // Abre el diálogo cuando se hace clic en el icono de editar
  };
  //fin de dialogo
  const columns = [
    { name: "title", label: "Título" },
    // { name: 'prioridad', label: 'Prioridad' },
    { name: "descrip", label: "Descripción" },
    { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleDialogOpen } },
  ];
  //en caso de que si listaCategoriaView es difernte muestra una transicion de CirucularProgress para que el usuario entienda que esta cargando la página
  if (!ResponsiveDataGrid) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }
  const { tipos_pedido } = configCollections;
  const { title, collectionName, filters: initialFilters, pageSize } = tipos_pedido;

  //inicio de vista para consultar informacion de categoria pedidos
  return (
    <Box>
      {/*cuerpo de categoria de pedidos*/}
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        pageSize={pageSize}
        initialFilters={initialFilters}
        initialFiltersDet={initialFiltersDet}
        colaps={false}
        updateContext={updListaCatPedi}
      />
      {/* Diálogo para editar una categoría de pedido */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle sx={{ textAlign: "center" }}>Actualizar Categoría</DialogTitle>
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button onClick={handleDialogClose} color="primary">
            <CloseIcon style={{ color: "black" }} />
          </Button>
        </Box>
        <DialogContent>
          {pedidoToEdit && (
            <PanelUpdCatPedidos categoria={pedidoToEdit} onClose={handleDialogClose} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
