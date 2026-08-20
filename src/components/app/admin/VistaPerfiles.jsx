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
  TextField,
  InputAdornment,
  Box,
  IconButton,
  Collapse,
  Typography,
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { IconEdit, IconSearch, IconTrash } from "@tabler/icons";
import EditarPerfil from "./PanelEditarPerfiles.jsx";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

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

const ColoredTableCell = styled(TableCell)(({ theme, isactive }) => {
  let backgroundColor = "transparent";
  let textColor = theme.palette.text.primary;

  if (isactive === 1) {
    backgroundColor = theme.palette.success.light;
    textColor = theme.palette.getContrastText(backgroundColor);
  } else if (isactive === 0) {
    backgroundColor = theme.palette.error.light;
    textColor = theme.palette.getContrastText(backgroundColor);
  }

  return {
    backgroundColor,
    color: textColor,
  };
});

const Row = React.memo(({ perfil, onEdit, onDelete }) => {
  return (
    <TableRow>
      <StyledTableCell align="center">{perfil.perfil_acess_id || "N/A"}</StyledTableCell>
      <ColoredTableCell align="center" isactive={perfil.is_active === "1" ? 1 : 0}>
        {perfil.name_perfil || "N/A"}
      </ColoredTableCell>
      <StyledTableCell align="center">{perfil.descr_perfil || "N/A"}</StyledTableCell>
      <StyledTableCell align="center">{perfil.createdby || "N/A"}</StyledTableCell>
      <StyledTableCell align="center">
        {perfil.createdon ? new Date(perfil.createdon).toLocaleDateString() : "N/A"}
      </StyledTableCell>
      <StyledTableCell align="center">{perfil.modifiedby || "N/A"}</StyledTableCell>
      <StyledTableCell align="center">
        {perfil.modifiedon ? new Date(perfil.modifiedon).toLocaleDateString() : "N/A"}
      </StyledTableCell>
      <StyledTableCell align="center">
        <Tooltip title="Editar">
          <StyledButton variant="contained" onClick={() => onEdit(perfil)}>
            <IconEdit size={18} />
          </StyledButton>
        </Tooltip>
        <Tooltip title="Eliminar">
          <DeleteButton variant="contained" onClick={() => onDelete(perfil)}>
            <IconTrash size={18} />
          </DeleteButton>
        </Tooltip>
      </StyledTableCell>
    </TableRow>
  );
});

const PerfilTable = () => {
  const { getAllPerfiles, listaPerfiles, deletePerfilAcces, setListaPerfiles } = useAdmin();
  const { token, App } = useApp();
  const idbot = App?.idbot || 0;
  const { enqueueSnackbar } = useSnackbar();
  const [intentos, setIntentos] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedPerfil, setSelectedPerfil] = useState(null);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [perfilToDelete, setPerfilToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const realizarConsulta =
      idbot && token && intentos < INTENTOS_LOADVIEW && listaPerfiles.length === 0;
    if (realizarConsulta) {
      setIntentos(intentos + 1);
      setLoading(true);
      getAllPerfiles(token).finally(() => setLoading(false));
    }
  }, [listaPerfiles]);

  const handleEditUser = (perfil) => {
    setSelectedPerfil(perfil);
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setOpenEditDialog(false);
    setSelectedPerfil(null);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleDeleteUser = (perfil) => {
    setPerfilToDelete(perfil);
    setOpenConfirmDialog(true);
  };

  const handleConfirmDelete = useCallback(async () => {
    setLoading(true);
    try {
      await deletePerfilAcces(token, perfilToDelete.perfil_acess_id);
      enqueueSnackbar("Usuario eliminado exitosamente", { variant: "success" });

      setListaPerfiles((prevPerfiles) =>
        prevPerfiles.filter((perfil) => perfil.perfil_acess_id !== perfilToDelete.perfil_acess_id),
      );
    } catch (error) {
      enqueueSnackbar("Error al eliminar usuario", { variant: "error" });
      console.error("Error deleting user:", error);
    } finally {
      setLoading(false);
      setOpenConfirmDialog(false);
      setPerfilToDelete(null);
    }
  }, [token, perfilToDelete, deletePerfilAcces, setListaPerfiles]);
  const handleCloseConfirmDialog = () => {
    setOpenConfirmDialog(false);
    setPerfilToDelete(null);
  };

  const filteredPerfiles = listaPerfiles.filter((perfil) => {
    const searchMatch =
      perfil.name_perfil.toLowerCase().includes(searchTerm.toLowerCase()) ||
      perfil.perfil_acess_id.toString().includes(searchTerm);
    return searchMatch;
  });

  return (
    <Box>
      <TextField
        label="Buscar"
        variant="outlined"
        size="small"
        value={searchTerm}
        onChange={handleSearchChange}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconSearch />
            </InputAdornment>
          ),
        }}
        style={{ marginBottom: 20 }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell>ID</StyledTableCell>
              <StyledTableCell>Nombre</StyledTableCell>
              <StyledTableCell>Descripción</StyledTableCell>
              <StyledTableCell>Creado Por</StyledTableCell>
              <StyledTableCell>Fecha Creación</StyledTableCell>
              <StyledTableCell>Modificado Por</StyledTableCell>
              <StyledTableCell>Fecha Modificación</StyledTableCell>
              <StyledTableCell>Acciones</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPerfiles.map((perfil) => (
              <Row
                key={perfil.perfil_acess_id}
                perfil={perfil}
                onEdit={handleEditUser}
                onDelete={handleDeleteUser}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openEditDialog} onClose={handleCloseEditDialog}>
        <DialogTitle>Editar Perfil</DialogTitle>
        <DialogContent>
          <EditarPerfil perfil={selectedPerfil} onClose={handleCloseEditDialog} />
        </DialogContent>
      </Dialog>

      <Dialog open={openConfirmDialog} onClose={handleCloseConfirmDialog}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro de que quieres eliminar este perfil?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseConfirmDialog} color="primary">
            Cancelar
          </Button>
          <Button onClick={handleConfirmDelete} color="secondary">
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PerfilTable;
