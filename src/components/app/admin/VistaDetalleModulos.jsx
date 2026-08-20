import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  Typography,
  Tooltip,
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { IconEdit, IconTrash } from "@tabler/icons";
import Editarruta from "./PanelEditarDetalleModulos.jsx";
import AgregarRuta from "./PanelRegistroDetalleModulo.jsx";
import IconAdd from "@mui/icons-material/Add";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import CloseIcon from "@mui/icons-material/Close";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
  },
}));

const DeleteButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  backgroundColor: theme.palette.error.main,
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.error.dark,
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#38C697",
    color: theme.palette.common.white,
    fontSize: 15,
    fontWeight: "bold",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.primary.main,
}));

const AddButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(1),
  backgroundColor: theme.palette.success.main,
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.success.dark,
  },
}));

const PanelRutas = ({ perfil_modulo_id }) => {
  const { getDetalleModulos, listaDetalleModulos, delDetalleModulo, setListaDetalleModulos } =
    useAdmin();
  const { token } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const [selected, setSelected] = useState({});
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [ToDelete, setToDelete] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const webpathid = perfil_modulo_id;

  useEffect(() => {
    const realizarConsulta =
      webpathid && token && attempt < INTENTOS_LOADVIEW && listaDetalleModulos.length === 0;
    if (realizarConsulta) {
      setAttempt(attempt + 1);
      getDetalleModulos(token, webpathid);
    }
  }, [listaDetalleModulos]);

  const handleEditDetalleModulo = (ruta) => {
    setSelected(ruta);
    setOpenEditDialog(true);
  };

  const handleDeleteDetalleModulo = (ruta) => {
    setToDelete(ruta);
    setOpenConfirmDialog(true);
  };

  const handleCloseEditDialog = () => {
    setOpenEditDialog(false);
    setSelected(null);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setSelected(null);
  };

  const handleOpenAddDialog = () => {
    setOpenAddDialog(true);
  };

  const confirmDeleteDetalleModulo = useCallback(async () => {
    const userbot_id = ToDelete?.detalle_perfil_id;
    try {
      await delDetalleModulo(token, userbot_id);
      enqueueSnackbar("Ruta eliminada exitosamente", { variant: "success" });

      setListaDetalleModulos((prevDetalleModulos) =>
        prevDetalleModulos.filter(
          (rutas) => rutas.detalle_perfil_id !== ToDelete.detalle_perfil_id,
        ),
      );
    } catch (error) {
      enqueueSnackbar("Error al eliminar la ruta", { variant: "error" });
      console.error("Error deleting DetalleModulo:", error);
    } finally {
      setOpenConfirmDialog(false);
      setToDelete(null);
    }
  }, [token, ToDelete, delDetalleModulo, setListaDetalleModulos]);

  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" component="h2">
          Administración de Rutas
        </Typography>
        <AddButton startIcon={<IconAdd />} onClick={handleOpenAddDialog}>
          Agregar Ruta
        </AddButton>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell>Nombre</StyledTableCell>
              <StyledTableCell>Ruta</StyledTableCell>
              <StyledTableCell>Descripción</StyledTableCell>
              <StyledTableCell>Estatus</StyledTableCell>
              <StyledTableCell align="center">Acciones</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {listaDetalleModulos.length > 0 ? (
              listaDetalleModulos.map((ruta) => (
                <TableRow key={ruta.route_detalle}>
                  <StyledTableCell align="center">{ruta.name_detalle}</StyledTableCell>
                  <StyledTableCell align="center">{ruta.route_detalle}</StyledTableCell>
                  <StyledTableCell align="center">{ruta.descr_dettalle}</StyledTableCell>
                  <StyledTableCell align="center">
                    {ruta.is_active === "1" ? "Active" : "Inactive"}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    <StyledIconButton onClick={() => handleEditDetalleModulo(ruta)}>
                      <IconEdit size={18} />
                    </StyledIconButton>
                    <StyledIconButton onClick={() => handleDeleteDetalleModulo(ruta)}>
                      <IconTrash size={18} />
                    </StyledIconButton>
                  </StyledTableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography>No hay Rutas disponibles</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openConfirmDialog} onClose={() => setOpenConfirmDialog(false)}>
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro de que deseas eliminar esta Ruta?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDialog(false)} color="primary">
            Cancelar
          </Button>
          <DeleteButton onClick={confirmDeleteDetalleModulo}>Eliminar</DeleteButton>
        </DialogActions>
      </Dialog>

      <Dialog open={openEditDialog} onClose={handleCloseEditDialog} fullWidth maxWidth="md">
        <DialogTitle>
          Editar Ruta
          <IconButton
            aria-label="close"
            onClick={handleCloseEditDialog}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Editarruta route={selected} onClose={handleCloseEditDialog} />
        </DialogContent>
      </Dialog>

      <Dialog open={openAddDialog} onClose={handleCloseAddDialog} fullWidth maxWidth="md">
        <DialogTitle>
          Agregar Nueva Ruta
          <IconButton
            aria-label="close"
            onClick={handleCloseAddDialog}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <AgregarRuta ruta={webpathid} onClose={handleCloseAddDialog} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PanelRutas;
