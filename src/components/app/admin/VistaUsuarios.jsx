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
import EditarUser from "./PanelEditarUsuarios.jsx";
import PermisosUser from "./PanelRegistroPermisos.jsx";
import PanelModulo from "./vistaModulos.jsx";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import IconAdd from "@mui/icons-material/Add";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

// Styled components
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
  },
}));

const SuccessButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  backgroundColor: theme.palette.success.main,
  borderRadius: theme.shape.borderRadius,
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

const Row = React.memo(({ admin, onEdit, onDelete, onpermiso, onDeletePermission }) => {
  const [open, setOpen] = useState(false);

  const maskPassword = (password) => password.replace(/./g, "*");

  const [showModulo, setShowModulo] = useState(false);

  const handleModuloToggle = () => {
    setShowModulo(!showModulo);
  };

  return (
    <>
      <TableRow>
        <StyledTableCell align="center">
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </StyledTableCell>
        <StyledTableCell align="center">{admin.userbot_id || "N/A"}</StyledTableCell>
        <StyledTableCell align="center">{admin.userbot || "N/A"}</StyledTableCell>
        <StyledTableCell align="center">{maskPassword(admin.passw_user)}</StyledTableCell>
        <StyledTableCell align="center">
          <Tooltip title="Editar">
            <StyledButton variant="contained" onClick={() => onEdit(admin)}>
              <IconEdit size={18} />
            </StyledButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <DeleteButton variant="contained" onClick={() => onDelete(admin)}>
              <IconTrash size={18} />
            </DeleteButton>
          </Tooltip>
        </StyledTableCell>
      </TableRow>
      <TableRow>
        <StyledTableCell align="center" colSpan={5} style={{ paddingBottom: 0, paddingTop: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={1}>
              <Typography variant="h6" gutterBottom component="div">
                Permisos del Usuario
              </Typography>

              <Tooltip title="Admin Modulos">
                <StyledButton variant="contained" onClick={handleModuloToggle}>
                  Lista Modulos
                </StyledButton>
              </Tooltip>
              <Tooltip title="Agregar Nuevo">
                <StyledButton variant="contained" onClick={() => onpermiso(admin)}>
                  <IconAdd size={18} />
                  Agregar Nuevo
                </StyledButton>
              </Tooltip>

              <Collapse in={showModulo} timeout="auto" unmountOnExit>
                <Box margin={1}>
                  <PanelModulo perfil_bot_id={admin.userbot_id} />
                </Box>
              </Collapse>

              <Table size="small" aria-label="detalles">
                <TableHead>
                  <TableRow>
                    <StyledTableCell align="center">Modulo</StyledTableCell>
                    <StyledTableCell align="center">DetalleModulo</StyledTableCell>
                    <StyledTableCell align="center">Nombre Detalle</StyledTableCell>
                    <StyledTableCell align="center">Descripción</StyledTableCell>
                    <StyledTableCell align="center">Acciones</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {admin.permisos && Array.isArray(admin.permisos) && admin.permisos.length > 0 ? (
                    admin.permisos.map((permission) => (
                      <TableRow key={permission.name_detalle}>
                        <ColoredTableCell
                          align="center"
                          isactive={permission.perfil_modulo_isactive === "1" ? 1 : 0}
                        >
                          {permission.webpath || "N/A"}
                        </ColoredTableCell>
                        <ColoredTableCell
                          align="center"
                          isactive={permission.detalle_perfil_is_active === "1" ? 1 : 0}
                        >
                          {permission.route_detalle || "N/A"}
                        </ColoredTableCell>
                        <StyledTableCell align="center">
                          {permission.name_detalle || "N/A"}
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          {permission.descr_dettalle || "N/A"}
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          {permission.route_detalle && (
                            <Tooltip title="Eliminar permiso">
                              <DeleteButton
                                variant="contained"
                                onClick={() => onDeletePermission(permission)}
                              >
                                <IconTrash size={18} />
                              </DeleteButton>
                            </Tooltip>
                          )}
                        </StyledTableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <StyledTableCell colSpan={5} align="center">
                        No hay permisos para mostrar
                      </StyledTableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </StyledTableCell>
      </TableRow>
    </>
  );
});

const UserTable = () => {
  const { getAllUser, listaUsuarios, deleteAdminUser, setListaUsuarios } = useAdmin();
  const [listaUsuariosView, setListaUsuariosView] = useState(null);
  const { token, App } = useApp();
  const idbot = App?.idbot || 0;
  const { enqueueSnackbar } = useSnackbar();
  const [intentos, setIntentos] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openPermisoDialog, setOpenPermisoDialog] = useState(false);
  const [selectedUserAdmin, setSelectedUserAdmin] = useState(null);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const realizarConsulta =
      idbot && token && intentos < INTENTOS_LOADVIEW && listaUsuarios.length === 0;
    if (realizarConsulta) {
      setIntentos(intentos + 1);
      getAllUser(token, idbot);
    } else {
      setListaUsuariosView(listaUsuarios);
    }
  }, [listaUsuarios]);

  const handleEditUser = (user) => {
    setSelectedUserAdmin(user);
    setOpenEditDialog(true);
  };

  const handlePermisoUser = (user) => {
    setSelectedUserAdmin(user);
    setOpenPermisoDialog(true);
  };

  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setOpenConfirmDialog(true);
  };

  const handleDeletePermission = (permission) => {
    enqueueSnackbar("La eliminación de permisos aún no está disponible.", { variant: "info" });
  };

  const confirmDeleteUser = useCallback(async () => {
    setIsDeleting(true);
    try {
      const userbot_id = userToDelete?.userbot_id;
      const idbot = userToDelete?.idbot;
      await deleteAdminUser(token, userbot_id);
      enqueueSnackbar("Usuario eliminado exitosamente", { variant: "success" });

      setListaUsuarios((prevUsuarios) =>
        prevUsuarios.filter((usuario) => usuario.userbot_id !== userToDelete.userbot_id),
      );
    } catch (error) {
      enqueueSnackbar("Error al eliminar usuario", { variant: "error" });
      console.error("Error deleting user:", error);
    } finally {
      setIsDeleting(false);
      setOpenConfirmDialog(false);
      setUserToDelete(null);
    }
  }, [token, userToDelete, deleteAdminUser, setListaUsuarios]);

  if (!listaUsuariosView) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }
  const filteredAdmins = listaUsuariosView.filter((admin) =>
    admin.userbot.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div>
      <TextField
        label="Buscar usuario"
        variant="outlined"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        fullWidth
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconSearch />
            </InputAdornment>
          ),
        }}
        style={{ marginBottom: "1rem" }}
      />
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell align="center"></StyledTableCell>
              <StyledTableCell align="center">ID Usuario</StyledTableCell>
              <StyledTableCell align="center">Usuario</StyledTableCell>
              <StyledTableCell align="center">Contraseña</StyledTableCell>
              <StyledTableCell align="center">Acciones</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAdmins.map((admin) => (
              <Row
                key={admin.userbot_id}
                admin={admin}
                onEdit={handleEditUser}
                onDelete={handleDeleteUser}
                onpermiso={handlePermisoUser}
                onDeletePermission={handleDeletePermission}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Confirm delete dialog */}
      <Dialog open={openConfirmDialog} onClose={() => setOpenConfirmDialog(false)}>
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          {isDeleting ? (
            <Box display="flex" justifyContent="center" alignItems="center">
              <CircularProgress />
            </Box>
          ) : (
            <Typography>
              ¿Estás seguro de que deseas eliminar al usuario "{userToDelete?.userbot}"?
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirmDialog(false)} color="primary" disabled={isDeleting}>
            Cancelar
          </Button>
          <Button onClick={confirmDeleteUser} color="secondary" disabled={isDeleting}>
            {isDeleting ? <CircularProgress size={24} /> : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit user dialog */}
      <Dialog
        open={openEditDialog}
        onClose={() => setOpenEditDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Editar usuario</DialogTitle>
        <DialogContent>
          <EditarUser user={selectedUserAdmin} onClose={() => setOpenEditDialog(false)} />
        </DialogContent>
      </Dialog>

      {/* Permission user dialog */}
      <Dialog
        open={openPermisoDialog}
        onClose={() => setOpenPermisoDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent>
          <PermisosUser userbot={selectedUserAdmin} onClose={() => setOpenPermisoDialog(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserTable;
