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
  Collapse,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { IconEdit, IconTrash } from "@tabler/icons";
import Editarwebpath from "./PanelEditarModulo.jsx";
import AgregarWeb from "./PanelRegistroModulo.jsx";
import IconAdd from "@mui/icons-material/Add";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import CloseIcon from "@mui/icons-material/Close";
import PanelDetalleModulos from "./VistaDetalleModulos.jsx";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

const StyledButtonW = styled(Button)(({ theme }) => ({
  margin: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.light,
  },
}));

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

const Row = React.memo(({ webpath, onEdit, onDelete, onroute }) => {
  const [open, setOpen] = useState(false);
  const [showDetalleModulo, setShowDetalleModulo] = useState(false);

  const handleDetalleModuloToggle = () => {
    setShowDetalleModulo(!showDetalleModulo);
  };

  return (
    <>
      <TableRow>
        <StyledTableCell align="center">
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </StyledTableCell>
        <StyledTableCell align="center">{webpath.perfil_modulo_id}</StyledTableCell>
        <StyledTableCell align="center">{webpath.webpath}</StyledTableCell>
        <StyledTableCell align="center">
          {webpath.isactive === "1" ? "Active" : "Inactive"}
        </StyledTableCell>
        <StyledTableCell align="center">
          <StyledIconButton onClick={() => onEdit(webpath)}>
            <IconEdit size={18} />
          </StyledIconButton>
          <StyledIconButton onClick={() => onDelete(webpath)}>
            <IconTrash size={18} />
          </StyledIconButton>
          <Tooltip title="Admin Modulos">
            <StyledButton variant="contained" onClick={() => onroute(webpath.perfil_modulo_id)}>
              <IconAdd size={18} />
              Acción en Modulo
            </StyledButton>
          </Tooltip>
        </StyledTableCell>
      </TableRow>
      <TableRow>
        <StyledTableCell colSpan={4} style={{ paddingBottom: 0, paddingTop: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={1}>
              <Typography variant="h6" gutterBottom component="div">
                Detalles del Modulo
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Campo</StyledTableCell>
                    <StyledTableCell>Valor</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <StyledTableCell>Modulo</StyledTableCell>
                    <StyledTableCell>{webpath.webpath || "N/A"}</StyledTableCell>
                  </TableRow>
                  <TableRow>
                    <StyledTableCell>Created On</StyledTableCell>
                    <StyledTableCell>{webpath.createdon || "N/A"}</StyledTableCell>
                  </TableRow>
                  <TableRow>
                    <StyledTableCell>Created By</StyledTableCell>
                    <StyledTableCell>{webpath.createdby || "N/A"}</StyledTableCell>
                  </TableRow>
                  <TableRow>
                    <StyledTableCell>Modified On</StyledTableCell>
                    <StyledTableCell>{webpath.modifiedon || "N/A"}</StyledTableCell>
                  </TableRow>
                  <TableRow>
                    <StyledTableCell>Modified By</StyledTableCell>
                    <StyledTableCell>{webpath.modifiedby || "N/A"}</StyledTableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </StyledTableCell>
      </TableRow>
    </>
  );
});

const PanelModulo = ({ perfil_bot_id }) => {
  const { getAllWeb, listaModulos, deleteModulo, setListaModulos } = useAdmin();
  const { token } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState({});
  const [intentos, setIntentos] = useState(0);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [openDetalleModuloAdmin, setOpenDetalleModuloAdmin] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [webpathToDelete, setModuloToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    if (intentos < 3) {
      setIntentos((prevAttempt) => prevAttempt + 1);
      try {
        await getAllWeb(token, perfil_bot_id);
      } catch (error) {
        console.error("Error fetching Modulos:", error);
        enqueueSnackbar("Error al obtener Modulos", { variant: "error" });
      }
    }
  }, [getAllWeb, perfil_bot_id, intentos]);

  useEffect(() => {
    setIntentos(0); // Reset attempt count when perfil_bot_id changes
    fetchUsers();
  }, [perfil_bot_id, fetchUsers]);

  const handleEditModulo = (web) => {
    setSelected(web);
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setSelected(null);
    setOpenEditDialog(false);
  };

  const handleCloseAddDialog = () => {
    setSelected(null);
    setOpenAddDialog(false);
  };

  const handleOpenAddDialog = () => {
    setOpenAddDialog(true);
  };

  const handleCloseDetalleModuloDialog = () => {
    setSelected(null);
    setOpenDetalleModuloAdmin(false);
  };

  const handleOpenDetalleModuloDialog = (webpath) => {
    setSelected(webpath);
    setOpenDetalleModuloAdmin(true);
  };

  const handleDeleteModulo = (webpath) => {
    setModuloToDelete(webpath);
    setOpenConfirmDialog(true);
  };

  const confirmDeleteModulo = useCallback(async () => {
    setIsDeleting(true);
    try {
      deleteModulo(token, webpathToDelete.perfil_modulo_id);
      enqueueSnackbar("Modulo eliminado exitosamente", { variant: "success" });

      setListaModulos((prevWeb) =>
        prevWeb.filter((Modulo) => Modulo.perfil_modulo_id !== webpathToDelete.perfil_modulo_id),
      );
    } catch (error) {
      enqueueSnackbar("Error al eliminar Modulo", { variant: "error" });
      console.error("Error deleting Modulo:", error);
    } finally {
      setIsDeleting(false);
      setOpenConfirmDialog(false);
      setModuloToDelete(null);
    }
  }, [token, webpathToDelete, deleteModulo, setListaModulos]);
  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center" p={2}>
        <Typography variant="h6">Lista de Modulos</Typography>
        <StyledButtonW onClick={handleOpenAddDialog} startIcon={<IconAdd />}>
          Agregar Modulo
        </StyledButtonW>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell />
              <StyledTableCell>ID</StyledTableCell>
              <StyledTableCell>Modulo</StyledTableCell>
              <StyledTableCell>Estado</StyledTableCell>
              <StyledTableCell>Acciones</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {listaModulos.length === 0 ? (
              <TableRow>
                <StyledTableCell colSpan={5} align="center">
                  <Typography variant="body1">No hay webpaths disponibles</Typography>
                </StyledTableCell>
              </TableRow>
            ) : (
              listaModulos
                .filter((webpath) =>
                  webpath.webpath.toLowerCase().includes(searchTerm.toLowerCase()),
                )
                .map((webpath) => (
                  <Row
                    key={webpath.perfil_modulo_id}
                    webpath={webpath}
                    onEdit={handleEditModulo}
                    onDelete={handleDeleteModulo}
                    onroute={handleOpenDetalleModuloDialog}
                  />
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <IconButton
            onClick={handleCloseAddDialog}
            style={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <AgregarWeb onClose={handleCloseAddDialog} perfil={perfil_bot_id} />
        </DialogContent>
      </Dialog>

      <Dialog open={openEditDialog} onClose={handleCloseEditDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          Editar Modulo
          <IconButton
            onClick={handleCloseEditDialog}
            style={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Editarwebpath web={selected} onClose={handleCloseEditDialog} />
        </DialogContent>
      </Dialog>

      <Dialog
        open={openConfirmDialog}
        onClose={() => setOpenConfirmDialog(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro de que deseas eliminar este webpath?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDialog(false)}>Cancelar</Button>
          <DeleteButton onClick={confirmDeleteModulo}>Eliminar</DeleteButton>
        </DialogActions>
      </Dialog>

      <Dialog open={openDetalleModuloAdmin} onClose={handleCloseDetalleModuloDialog}>
        <DialogTitle>Administrar Rutas</DialogTitle>
        <DialogContent>
          <PanelDetalleModulos perfil_modulo_id={selected} />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetalleModuloDialog} color="primary">
            Cancelar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PanelModulo;
