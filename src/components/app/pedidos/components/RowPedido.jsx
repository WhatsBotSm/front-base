import React, { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableHead,
  TableRow,
  Box,
  Typography,
  IconButton,
  Collapse,
  Button,
  Link as MuiLink,
  Snackbar,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import { blue, green, red, orange } from "@mui/material/colors";
import { useSnackbar } from "notistack";
import { Link } from "react-router-dom";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import { IconEdit } from "@tabler/icons";
import DeleteIcon from "@mui/icons-material/Delete";
import { useDetallePedido } from "@/contexts/PedidoDetalleContext";
import { usePedido } from "@/contexts/PedidoContext";
import CancelarDetallePed from "../CancelarDetalle.jsx";
import PanelupdPedidoDetalle from "../PanelupdPedDetalle.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import LinkIcon from "@mui/icons-material/Link";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { CenterFocusStrong } from "@mui/icons-material";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

//fin de importaciones

// Componentes estilizados
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#38C697",
    // backgroundColor:theme.palette.common.black,
    color: theme.palette.common.white,
    fontSize: 13,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 8,
  },
  textAlign: "center",
}));

export default function Row({ pedido, handleDialogOpen, handleDialogOpenDetalle, onSaveDetalle }) {
  const [open, setOpen] = useState(false);
  const [listaDetallePedido, stlistaDetallePedido] = useState(pedido.detalle || []);
  const { updListaProd, listaProducto } = useProducto();
  const { listaPaquete } = usePaquete();
  const [openDialogUpdDetallePedido, setopenDialogUpdDetallePedido] = useState(false); //para actualizar detalle pedido
  const [openDialogCancelar, setOpenDialogCancelar] = useState(false); //cancelar detalle pedido
  const [pedidoToEdit, setPedidoToEdit] = useState(null);
  const [detallePedidoToEdit, setDetallePedidoToEdit] = useState(null);
  const { enqueueSnackbar } = useSnackbar(); // Hook para enqueueSnackbar

  //dialogo de UPD detalle pedido inicio
  const handleDialogCloseDetallePedidoUpd = () => {
    setopenDialogUpdDetallePedido(false);
  };
  const handleDialogOpenDetalleUpd = (detallePedido) => {
    setDetallePedidoToEdit(detallePedido); //Archivo
    setopenDialogUpdDetallePedido(true);
  };
  //fin del dialogo UPD detalle pedido
  //dialogo de cancelar detalle
  const handleDialogCloseCancelar = () => {
    setOpenDialogCancelar(false);
  };
  const handleDialogOpenCancelar = (detallePedido) => {
    setPedidoToEdit(detallePedido);
    setOpenDialogCancelar(true);
  };
  //fin cancelar detalle

  //filtro orden status
  // const statuss = [
  //     'aceptado',
  //     'compensado',
  //     'cancelado',
  // ];
  // const Filtro = ({ onFilterChange }) => {
  //     const [anchorEl, setAnchorEl] = useState(null);
  //     const [selectedStatus, setSelectedStatus] = useState(null);
  // };
  // const handleClick = (event) => {
  //     setAnchorEl(event.currentTarget);
  // };
  // const handleClose = () => {
  //     setAnchorEl(null);
  // };
  // const handleSelectStatus = (status) => {
  //     setSelectedStatus(status);
  //     onFilterChange(status); // Pasar el estatus seleccionado al componente padre
  //     handleClose();
  // };

  //actualizar sin necesidad de refrescar al insertar,actualizar y cancelar
  const onUpdateDetalle = (detalle) => {
    const indicePedidoDetalle = listaDetallePedido.findIndex(
      (peddetalle) => peddetalle.id_detalle_pedido === detalle.id_detalle_pedido,
    );
    let pedidodetaUpdtd = listaDetallePedido[indicePedidoDetalle];
    let tpmListaPedDet = [...listaDetallePedido];
    let [foundProduct] = listaProducto.filter((prod) => prod.id_producto === detalle.id_producto);
    let [foundPaquet] = listaPaquete.filter((paq) => paq.id_paquete === detalle.id_paquete);
    detalle.name_prod = foundProduct?.name_prod || "NA";
    detalle.nombre_paquete = foundPaquet?.nombre_paquete || "NA";
    detalle = { ...pedidodetaUpdtd, ...detalle };
    tpmListaPedDet[indicePedidoDetalle] = detalle;
    stlistaDetallePedido(tpmListaPedDet);
  };
  const onUpdateCancelar = (detalle) => {
    const indicePedidoDetalle = listaDetallePedido.findIndex(
      (peddetalle) => peddetalle.id_detalle_pedido === detalle.id_detalle_pedido,
    );
    let pedidodetaUpdtd = listaDetallePedido[indicePedidoDetalle];
    let tpmListaPedDet = [...listaDetallePedido];
    let [foundDetalle] = listaDetallePedido.filter(
      (pde) => pde.id_detalle_pedido === detalle.id_pedido,
    );
    detalle.status = foundDetalle?.status || "Cancelado";
    detalle = { ...pedidodetaUpdtd, ...detalle };
    tpmListaPedDet[indicePedidoDetalle] = detalle;
    stlistaDetallePedido(tpmListaPedDet);
  };
  //fin de funciones para actualizar

  //funcion para que cambie de color con un swtich de diferentes colores dependiendo del status del detalle pedido
  const getStatusColor = (status) => {
    switch (status) {
      case "Aceptado":
        return "green";
      case "Compensado":
        return "#FFB366";
      case "Pendiente":
        return "#FFD700";
      case "Cancelado":
        return "red";
      default:
        return "black"; // Color por defecto si el estado no coincide con ninguno de los anteriores
    }
  };
  //funcion para el formato de la fecha para leer dia mes y año
  const formatFecha = (fecha) => {
    if (!fecha) return "N/A";
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };
  const getStatusPedido = (status_prod) => {
    return status_prod === "Cancelado";
  };

  // handle para copiar link con un mensaje de exito al copiar el link
  const handleCopyLink = () => {
    navigator.clipboard
      .writeText(pedido.link_pedido)
      .then(() => {
        enqueueSnackbar("Se copio el link.", {
          variant: "success",
          anchorOrigin: {
            vertical: "bottom",
            horizontal: "left",
          },
          style: { backgroundColor: "rgba(0, 0, 0, 0.5)", color: "#FFFFFF" }, // Estilo para el Snackbar
        });
      })
      // en caso de que no se pueda copiar el link mandar una notificacion de error
      .catch((err) => {
        console.error("Fallo al copiar el link: ", err);
        enqueueSnackbar("No se pudo copiar el link.", { variant: "error" }); // Mostrar Snackbar de error si falla la copia
      });
  };

  // handle para formatear el número y pasarlo al valor mexicano diviendo miles,cientos ejemplo 000,000,000.00
  const formatCurrency = (value) => {
    //`value` sea una cadena, o asigna un valor predeterminado si es `undefined` o `null`
    const stringValue = value ? String(value) : "0";
    // Primero, eliminamos cualquier caracter no numérico excepto el punto decimal
    const numericValue = parseFloat(stringValue.replace(/[^0-9.]/g, ""));
    // Verificamos si el valor es un número válido
    if (isNaN(numericValue)) {
      return "$0.00";
    }
    // Convertimos el número a un formato de moneda con comas como separadores de miles
    return numericValue.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
  };

  //inicio de vita de row en dos versiones escritorio y movil para hacerlo responsivo
  return (
    <React.Fragment>
      <TableRow sx={{ display: { xs: "none", sm: "Table-Row" } }}>
        <TableCell>
          <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />} {/*icono del colapso*/}
          </IconButton>
        </TableCell>

        {/* valores del pedido */}
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {pedido.title}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {pedido.status_pedido}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {pedido.phone}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography
            variant="body2"
            color="text.secondary"
            style={{ display: "flex", alignItems: "center" }}
            mt={1}
          >
            <MuiLink href={pedido.link_pedido} target="_blank" rel="noopener noreferrer">
              <LinkIcon style={{ marginRight: "6px" }} />
            </MuiLink>
            <ContentCopyIcon onClick={handleCopyLink} style={{ cursor: "pointer" }} />
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {formatCurrency(pedido.total_pedido)} {/* se usa la funcion del formato del dinero*/}
          </Typography>
        </TableCell>
        <TableCell>
          <div style={{ gap: 1 }}>
            <StyledButton
              variant="contained"
              style={{ backgroundColor: blue[300], color: "white" }}
              onClick={() => handleDialogOpen(pedido)}
            >
              <IconEdit size={18} />
            </StyledButton>

            <StyledButton
              variant="contained"
              color="primary"
              style={{ marginLeft: "auto" }}
              onClick={() => handleDialogOpenDetalle(pedido)}
            >
              <AddCircleIcon fontSize="small" />
            </StyledButton>
          </div>
        </TableCell>
      </TableRow>

      {/* ///////////////////////////////////////////////////////////////////////// responsive  moviles pedidos  //////////////////////////////////////// */}

      <TableRow sx={{ display: { xs: "Table-Row", sm: "none" } }}>
        <TableCell>
          <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {pedido.title}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {pedido.status_pedido}
          </Typography>
        </TableCell>
        <TableCell>
          {/* iconos con estilos redondos para hacerlo intuitivo en un movil */}
          <div style={{ gap: 1 }}>
            <StyledButton
              variant="contained"
              style={{
                backgroundColor: blue[300],
                color: "white",
                minWidth: 34,
                minHeight: 34,
                padding: 9,
                borderRadius: "50%",
              }}
              onClick={() => handleDialogOpen(pedido)}
            >
              <IconEdit size={18} />
            </StyledButton>

            <StyledButton
              variant="contained"
              color="primary"
              style={{
                marginLeft: "auto",
                minWidth: 34,
                minHeight: 34,
                padding: 9,
                borderRadius: "50%",
              }}
              onClick={() => handleDialogOpenDetalle(pedido)}
            >
              <AddCircleIcon fontSize="small" />
            </StyledButton>
          </div>
        </TableCell>
      </TableRow>

      {/*------------------------------------------------------------------------------------  responsive  moviles pedidos  --------------------------------------------------------------------------------------------------------- */}
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 2 }} colSpan={10}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <TableRow sx={{ display: { xs: "table-row", sm: "none" } }}>
                <TableCell style={{ backgroundColor: "#38C697", color: "white", fontSize: "13" }}>
                  Telefono
                </TableCell>
                <TableCell style={{ backgroundColor: "#38C697", color: "white", fontSize: "13" }}>
                  Link
                </TableCell>
                <TableCell style={{ backgroundColor: "#38C697", color: "white", fontSize: "13" }}>
                  Total
                </TableCell>
                <TableCell style={{ backgroundColor: "#38C697", color: "white", fontSize: "13" }}>
                  Descuento
                </TableCell>
                <TableCell style={{ backgroundColor: "#38C697", color: "white", fontSize: "13" }}>
                  Fecha
                </TableCell>
              </TableRow>

              <TableRow sx={{ display: { xs: "table-row", sm: "none" } }}>
                <StyledTableCell>{pedido.phone}</StyledTableCell>
                <StyledTableCell>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    style={{ display: "flex", alignItems: "center" }}
                    mt={1}
                  >
                    <MuiLink href={pedido.link_pedido} target="_blank" rel="noopener noreferrer">
                      <LinkIcon style={{ marginRight: "6px" }} fontSize="small" />
                    </MuiLink>
                    <ContentCopyIcon
                      fontSize="18"
                      onClick={handleCopyLink}
                      style={{ cursor: "pointer" }}
                    />
                  </Typography>
                </StyledTableCell>
                <StyledTableCell>{formatCurrency(pedido.total_pedido)}</StyledTableCell>
                <StyledTableCell>{pedido.nombre_desc}</StyledTableCell>
                <StyledTableCell>{formatFecha(pedido.created)}</StyledTableCell>
              </TableRow>

              {/*////////////////////////////////////////////////////////////////////////////////////////////////////////// detalle de pedidos moviles/////////////////////////////////////////////////////////////////////////////////// */}
              <Typography
                variant="h6"
                gutterBottom
                component="div"
                style={{ textAlign: "center" }}
                sx={{ display: { xs: "Typografy", sm: "none" } }}
              >
                Detalles del Pedido
              </Typography>
              <div style={{ maxWidth: 400, margin: "auto", border: "1px solid #e0e0e0" }}>
                <Box
                  sx={{
                    fontFamily: "Nunito, system-ui, sans-serif",
                    display: { xs: "block", sm: "none" },
                  }}
                >
                  <Table size="small">
                    {listaDetallePedido.map((detallePedido) => (
                      <TableBody key={detallePedido.id_detalle_pedido}>
                        <TableRow>
                          <StyledTableCell
                            sx={{
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                              fontWeight: "bold",
                            }}
                          >
                            Producto
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{
                              padding: "8px",
                              textAlign: "Left",
                            }}
                          >
                            <Typography variant="body2" color="text.secondary">
                              {detallePedido.name_prod}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                              fontWeight: "bold",
                            }}
                          >
                            Paquete
                          </StyledTableCell>
                          <StyledTableCell sx={{ padding: "8px", textAlign: "Left" }}>
                            <Typography variant="body2" color="text.secondary">
                              {detallePedido.nombre_paquete}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                              fontWeight: "bold",
                            }}
                          >
                            Precio Unitario
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{ padding: "8px", borderBottom: "none", textAlign: "Left" }}
                          >
                            <Typography variant="body2" color="text.secondary">
                              {detallePedido.prec_unit}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>
                        <TableRow>
                          <StyledTableCell
                            sx={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                            }}
                          >
                            Cantidad
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{
                              padding: "8px",
                              borderBottom: "none",
                              textAlign: "Left",
                              verticalAlign: "middle",
                            }}
                          >
                            <Typography variant="body2" color="text.secondary">
                              {detallePedido.cantidad}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                            }}
                          >
                            Estatus
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{
                              padding: "8px",
                              // funcion para cambiar de color el status
                              color: getStatusColor(detallePedido.status),
                              borderBottom: "none",
                              textAlign: "Left",
                              verticalAlign: "middle",
                            }}
                          >
                            {/* filtro para movil */}
                            {/* <FilterAltIcon/> */}

                            <Typography
                              variant="body2"
                              color="text.secondary"
                              style={{ color: getStatusColor(detallePedido.status) }}
                            >
                              {detallePedido.status}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                            }}
                          >
                            Tipo Pedido
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{
                              padding: "8px",
                              borderBottom: "none",
                              textAlign: "Left",
                              verticalAlign: "middle",
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ fontFamily: "Nunito, system-ui, sans-serif" }}
                            >
                              {detallePedido.categoria}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                            }}
                          >
                            Total Producto
                          </StyledTableCell>

                          <StyledTableCell
                            sx={{
                              padding: "8px",
                              borderBottom: "none",
                              textAlign: "Left",
                              verticalAlign: "middle",
                            }}
                          >
                            <Typography variant="body2" color="text.secondary">
                              {detallePedido.total_prod}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                            }}
                          >
                            Descuento
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{
                              padding: "8px",
                              borderBottom: "none",
                              textAlign: "Left",
                              verticalAlign: "middle",
                            }}
                          >
                            <Typography variant="body2" color="text.secondary">
                              {detallePedido.descuento_det}
                            </Typography>
                          </StyledTableCell>
                        </TableRow>

                        <TableRow>
                          <StyledTableCell
                            sx={{
                              justifyContent: "flex-start",
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                              textTransform: "uppercase",
                            }}
                          >
                            Acción
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{
                              justifyContent: "flex-start",
                              display: "flex",
                              gap: "8px",
                              borderBottom: "1.2px solid #38C697",
                            }}
                          >
                            <StyledButton
                              variant="contained"
                              style={{
                                backgroundColor: blue[300],
                                color: "white",
                                minWidth: 38,
                                minHeight: 38,
                                padding: 7,
                                borderRadius: "60%",
                              }}
                              onClick={() => handleDialogOpenDetalleUpd(detallePedido)}
                            >
                              <IconEdit fontSize="small" />
                            </StyledButton>
                            <StyledButton
                              variant="contained"
                              color="error"
                              style={{
                                minWidth: 38,
                                minHeight: 38,
                                padding: 9,
                                borderRadius: "60%",
                              }}
                              onClick={() => handleDialogOpenCancelar(detallePedido)}
                            >
                              <CancelIcon fontSize="small" />
                            </StyledButton>
                          </StyledTableCell>
                        </TableRow>
                      </TableBody>
                    ))}
                  </Table>
                </Box>
              </div>

              {/* ///////////////////////////////////////////////////////////////////////////////////////////////////////////////version escritorio responsivo para detalles pedido///////////////////////////////////////////////////////////////////////////////////////////// */}

              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                <Typography variant="h6" style={{ textAlign: "center" }}>
                  Detalles del Pedido
                </Typography>
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow
                      style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.5)", textAlign: "center" }}
                    >
                      {/* campos para detalles */}
                      <StyledTableCell>Producto</StyledTableCell>
                      <StyledTableCell>Paquete</StyledTableCell>
                      <StyledTableCell>Precio Unitario</StyledTableCell>
                      <StyledTableCell>Cantidad</StyledTableCell>
                      <StyledTableCell>
                        Estatus
                        {/* <IconButton>
                                                    <FilterAltIcon fontSize='small' />
                                                </IconButton> */}
                        {/* <Menu
                                                    anchorEl={anchorEl}
                                                    open={Boolean(anchorEl)}
                                                    onClose={handleClose}
                                                >
                                                    {statuss.map((status) => (
                                                        <MenuItem
                                                            key={status}
                                                            selected={status === selectedStatus}
                                                            onClick={() => handleSelectStatus(status)}
                                                        >
                                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                                        </MenuItem>
                                                    ))}
                                                </Menu> */}
                      </StyledTableCell>
                      <StyledTableCell>Tipo Pedido</StyledTableCell>
                      <StyledTableCell>Total Producto</StyledTableCell>
                      <StyledTableCell>Descuento</StyledTableCell>
                      <StyledTableCell></StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {/* mapeo de detalles pedidos e imprimiendo cada campo */}
                    {listaDetallePedido.map((detallePedido) => (
                      <TableRow
                        style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.2)" }}
                        key={detallePedido.id_detalle_pedido}
                      >
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.name_prod}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.nombre_paquete}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.prec_unit}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.cantidad}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                            style={{ color: getStatusColor(detallePedido.status) }}
                          >
                            {detallePedido.status}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.categoria}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.total_prod}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            mt={1}
                            textAlign={"center"}
                          >
                            {detallePedido.descuento_det}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <div style={{ display: "flex", gap: 1.1 }}>
                            {/* botones pero version para escritorio */}
                            <StyledButton
                              variant="contained"
                              style={{ marginRight: 8, backgroundColor: blue[200] }}
                              onClick={() => handleDialogOpenDetalleUpd(detallePedido)}
                              disabled={getStatusPedido(detallePedido.status)}
                            >
                              <IconEdit size={18} />
                            </StyledButton>
                            <StyledButton
                              variant="contained"
                              color="error"
                              onClick={() => handleDialogOpenCancelar(detallePedido)}
                              disabled={getStatusPedido(detallePedido.status)}
                            >
                              <CancelIcon fontSize="small" />
                            </StyledButton>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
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
              onUpdate={onUpdateDetalle}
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
        <DialogTitle sx={{ textAlign: "center" }}>¿Deseas Cancelar el Detalle Pedido?</DialogTitle>
        <Box sx={{ display: "flex", justifycontent: "flex-end" }}>
          <Button onClick={handleDialogCloseCancelar} color="primary">
            <CloseIcon style={{ color: "black" }} />
          </Button>
        </Box>
        <DialogContent>
          {pedidoToEdit && (
            <CancelarDetallePed
              listaDetallePedido={listaDetallePedido}
              style={{ justifyContent: "center" }}
              pedido={pedidoToEdit}
              onClose={handleDialogCloseCancelar}
              onUpdate={onUpdateCancelar}
            />
          )}
        </DialogContent>
        <DialogActions></DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
