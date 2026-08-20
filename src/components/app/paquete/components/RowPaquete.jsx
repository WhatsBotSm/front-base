//importaciones necesarias
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Box,
  Typography,
  IconButton,
  Collapse,
  Button,
  Dialog,
  Grid,
  DialogContent,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { IconEdit } from "@tabler/icons";
import { blue, green, red, orange } from "@mui/material/colors";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import { useSnackbar } from "notistack";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { tableCellClasses } from "@mui/material/TableCell";
import { useApp } from "@/contexts/AppContext.jsx";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

//estilo pra el boton, pone la letra blanca
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

//estilos de las celdas de la tabla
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

//funcion principal
export default function Row({
  //trae los valores desde la panel_consultar_paquete
  paquete,
  handleEditar,
  handleOpenProductDialog,
  handleEditarDetalle,
}) {
  const { App, token } = useApp();
  const { enqueueSnackbar } = useSnackbar(); //muestra notificaciones
  const [listaDetPaquete, setListaDetPaquete] = useState(paquete.detalle); //muestra la lista del detalle paqueque con respecto a su paquete
  const [open, setOpen] = useState(false); //abre el detalle con la flecha
  const [selectedDetalle, setSelectedDetalle] = useState(null); //almacena el is del paquete que se seleccione
  const [openDialogDet, setOpenDialogDet] = useState(false); //abre ventana de dialogo
  const { deleteDetPaquete, updListaPaqu } = usePaquete(); //llama funciones para el funcionamiento desde el context_paquete

  //selecciona el detalle que se quiere eliminar y abre un dialogo
  const handleDeleteDetalle = (detalle) => {
    setSelectedDetalle(detalle);
    setOpenDialogDet(true);
  };

  //cierra el dialogo para eliminar
  const handleCloseDelDetalle = () => {
    setOpenDialogDet(false);
    setSelectedDetalle(null);
  };

  //muestra el estatus con diferente color segun su estatus Activo=verde Inactivo=rojo
  const getStatusColor = (status) => {
    return status === "Activo" ? "green" : "red";
  };

  //funcion para eliminar el detalle
  const handleDelete = (detalle) => {
    if (detalle) {
      //si el detalle existe entra aqui
      if (
        //si el id_detalle no existe, es falso o no tiene ningun registro entra aqui
        !detalle.id_detalle_paquete ||
        detalle.id_detalle_paquete.length === 0 ||
        detalle.id_detalle_paquete[0] === false
      ) {
        enqueueSnackbar("Error, no hay detalle del paquete "); //notificacion de error
        setOpenDialogDet(false); //cierra el dialogo
      } else {
        //en caso contrario entra aqui
        deleteDetPaquete(detalle.id_detalle_paquete, token, detalle) //funcion para eliminar el detalle
          .then((response) => {
            if (response) {
              //si se realizo correctamente entra aqui
              setOpenDialogDet(false); //cierra el dialogo
              enqueueSnackbar("El producto fue eliminado con éxito", { variant: "success" }); //notificacion de correcto
            }
          })
          .catch((error) => {
            //catch en caso de un error
            enqueueSnackbar("Error al eliminar el producto: " + error.message, {
              //notificacion de error
              variant: "error",
            });
          })
          .finally(() => {
            handleCloseDelDetalle(); //cierra el dialogo de eliminar
          });
      }
    }
  };

  return (
    <React.Fragment>
      <TableRow>
        <TableCell align="center">
          <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell align="center">
          <Typography variant="body2" justifyContent={"center"} mt={1}>
            {paquete.nombre_paquete || "N/A"}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography
            variant="body2"
            color="textSecondary"
            mt={1}
            align="center"
            style={{ color: getStatusColor(paquete.status_paquete) }}
          >
            {paquete.status_paquete}
          </Typography>
        </TableCell>
        <TableCell align="center">
          <div style={{ gap: 1 }}>
            <StyledButton
              variant="contained"
              style={{ backgroundColor: blue[300], color: "white" }}
              onClick={() => handleEditar(paquete)}
            >
              <IconEdit size={18} />
            </StyledButton>

            <StyledButton
              variant="contained"
              color="primary"
              style={{ marginLeft: "auto" }}
              onClick={() => handleOpenProductDialog(paquete)}
            >
              <AddCircleIcon fontSize="small" />
            </StyledButton>
          </div>
        </TableCell>
      </TableRow>
      <TableRow>
        <StyledTableCell align="center" style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={5}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div" align="center">
                Detalle de Paquete
              </Typography>
              <Box sx={{ display: { xs: "block", sm: "none" } }}>
                <Table size="small" aria-label="detalles">
                  {listaDetPaquete.map((detalle, index) => (
                    <TableBody key={`${detalle.id_detalle_paquete || index}-body`}>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-name`}>
                        <StyledTableCell
                          component="th"
                          scope="row"
                          sx={{ backgroundColor: "lightgrey", color: "black" }}
                        >
                          Nombre
                        </StyledTableCell>
                        <StyledTableCell>
                          <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                            {detalle.name_prod}
                          </Typography>
                        </StyledTableCell>
                      </TableRow>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-desc`}>
                        <StyledTableCell
                          component="th"
                          scope="row"
                          sx={{ backgroundColor: "lightgrey", color: "black" }}
                        >
                          Descripción
                        </StyledTableCell>
                        <StyledTableCell>
                          <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                            {detalle.descrip}
                          </Typography>
                        </StyledTableCell>
                      </TableRow>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-price`}>
                        <StyledTableCell
                          component="th"
                          scope="row"
                          sx={{ backgroundColor: "lightgrey", color: "black" }}
                        >
                          Precio
                        </StyledTableCell>
                        <StyledTableCell>
                          <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                            {detalle.price}
                          </Typography>
                        </StyledTableCell>
                      </TableRow>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-qty`}>
                        <StyledTableCell
                          component="th"
                          scope="row"
                          sx={{ backgroundColor: "lightgrey", color: "black" }}
                        >
                          Cantidad
                        </StyledTableCell>
                        <StyledTableCell>
                          <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                            {detalle.cant_prod_paq}
                          </Typography>
                        </StyledTableCell>
                      </TableRow>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-edit`}>
                        <StyledTableCell sx={{ backgroundColor: "lightgrey", color: "black" }}>
                          Editar
                        </StyledTableCell>
                        <StyledTableCell sx={{ textAlign: "center" }}>
                          <StyledButton
                            sx={{
                              backgroundColor: "steelblue",
                              "&:hover": {
                                backgroundColor: "#3D6D99",
                              },
                              color: "white",
                            }}
                            variant="contained"
                            onClick={() => handleEditarDetalle(detalle)}
                          >
                            <IconEdit size={16} />
                          </StyledButton>
                        </StyledTableCell>
                      </TableRow>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-delete`}>
                        <StyledTableCell sx={{ backgroundColor: "lightgrey", color: "black" }}>
                          Eliminar
                        </StyledTableCell>
                        <StyledTableCell sx={{ textAlign: "center" }}>
                          <StyledButton
                            sx={{
                              width: "60px",
                              padding: "4px",
                              backgroundColor: "tomato",
                              "&:hover": {
                                backgroundColor: "darkred",
                              },
                              color: "white",
                            }}
                            variant="contained"
                            onClick={() => handleDeleteDetalle(detalle)}
                          >
                            <DeleteIcon fontSize="small" />
                          </StyledButton>
                        </StyledTableCell>
                      </TableRow>
                      <TableRow key={`${detalle.id_detalle_paquete || index}-spacer`}>
                        <StyledTableCell colSpan={2}>&nbsp;</StyledTableCell>{" "}
                        {/* Fila de espacio en blanco */}
                      </TableRow>
                    </TableBody>
                  ))}
                </Table>
              </Box>
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>
                        <Typography align="center" mt={1}>
                          Nombre
                        </Typography>
                      </StyledTableCell>
                      <StyledTableCell>
                        <Typography align="center" mt={1}>
                          Descripción
                        </Typography>
                      </StyledTableCell>
                      <StyledTableCell>
                        <Typography align="center" mt={1}>
                          Precio
                        </Typography>
                      </StyledTableCell>
                      <StyledTableCell>
                        <Typography align="center" mt={1}>
                          Cantidad
                        </Typography>
                      </StyledTableCell>
                      <StyledTableCell>
                        <Typography align="center" mt={1}>
                          Editar
                        </Typography>
                      </StyledTableCell>
                      <StyledTableCell>
                        <Typography align="center" mt={1}>
                          Eliminar
                        </Typography>
                      </StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {listaDetPaquete.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Typography variant="h6">Sin Datos en la Tabla</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      listaDetPaquete.map((detalle) => (
                        <TableRow key={detalle.id_paquete}>
                          <TableCell>
                            <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                              {detalle.name_prod}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                              {detalle.descrip}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                              {detalle.price}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="textSecondary" align="center" mt={1}>
                              {detalle.cant_prod_paq}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <StyledButton
                              sx={{
                                backgroundColor: "steelblue",
                                "&:hover": {
                                  backgroundColor: "#3D6D99",
                                },
                                color: "white",
                              }}
                              variant="contained"
                              onClick={() => handleEditarDetalle(detalle)}
                            >
                              <IconEdit size={16} />
                            </StyledButton>
                          </TableCell>
                          <TableCell align="center">
                            <StyledButton
                              variant="contained"
                              sx={{
                                width: "50px",
                                padding: "2px",
                                backgroundColor: "tomato",
                                "&:hover": {
                                  backgroundColor: "darkred",
                                },
                                color: "white",
                              }}
                              onClick={() => handleDeleteDetalle(detalle)}
                            >
                              <DeleteIcon size={6} />
                            </StyledButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Box>
            </Box>
          </Collapse>
        </StyledTableCell>
      </TableRow>
      {selectedDetalle && (
        <Dialog open={openDialogDet} onClose={handleCloseDelDetalle} maxWidth="sm" fullWidth>
          <Grid container justifyContent="center">
            <DialogContent>
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="h4" component="h2" gutterBottom>
                  ¿Está seguro de eliminar este producto del paquete?
                </Typography>
                <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
                  <StyledButton
                    variant="contained"
                    color="error"
                    onClick={() => handleDelete(selectedDetalle)}
                    sx={{ mr: 5 }}
                  >
                    Eliminar
                  </StyledButton>
                  <StyledButton variant="contained" color="info" onClick={handleCloseDelDetalle}>
                    Cancelar
                  </StyledButton>
                </Box>
              </Box>
            </DialogContent>
          </Grid>
        </Dialog>
      )}
    </React.Fragment>
  );
}
