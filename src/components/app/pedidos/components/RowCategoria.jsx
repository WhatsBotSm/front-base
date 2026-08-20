//importaciones necesarias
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
} from "@mui/material";
import { blue } from "@mui/material/colors";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import { IconEdit } from "@tabler/icons";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { useCatPedido } from "@/contexts/CategoriaPedidoContext.jsx";
import { grey } from "@mui/material/colors";

//fin de importacion

// estilo de Boton y celdas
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

export default function Row({ categoria, handleDialogOpen }) {
  //para abrir el colapso
  const [open, setOpen] = useState(false);

  //funcion para lectura del formato de la fecha
  const formatFecha = (fecha) => {
    if (!fecha) return "N/A";
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };
  //funcion para cambiar de color el status activo verde inactivo rojo
  const getStatusColor = (status) => {
    return status === "Activo" ? "green" : "red";
  };

  //inicio de row de consultas de la vista
  return (
    <React.Fragment>
      <TableRow sx={{ "& > *": { borderBottom: "unset", boxShadow: "0 0.3px" } }}>
        <TableCell>
          {/* boton para abrir el colapso y cerrar si el usuario vuelve a dar click*/}
          <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        {/*se imprime datos de la categoria como titulo y prioridad mas aparte el boton para actualizar la categoria  */}
        <TableCell>
          {" "}
          <Typography variant="body2" color="text.primary" justifyContent={"center"} mt={1}>
            {categoria.title}
          </Typography>
        </TableCell>
        <TableCell>
          {" "}
          <Typography variant="body2" color="text.primary" justifyContent={"center"} mt={1}>
            {categoria.prioridad}
          </Typography>
        </TableCell>
        <TableCell>
          <StyledButton
            variant="contained"
            onClick={() => handleDialogOpen(categoria)}
            style={{ marginRight: 8, backgroundColor: blue[300], color: "white" }}
          >
            <IconEdit size={18} />
          </StyledButton>
        </TableCell>
      </TableRow>

      {/** datos adentro del colapso como el status la descripcion fecha de creacion y la ultima actualización */}
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 2 }} colSpan={10}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h5" gutterBottom component="div" style={{ textAlign: "center" }}>
                Detalles de Categoria
              </Typography>
              <Table size="small" aria-label="purchases">
                <TableHead>
                  <TableRow style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.5)", textAlign: "center" }}>
                    {/* <StyledTableCell>ID Detalle</StyledTableCell> */}
                    <StyledTableCell align="center">Status</StyledTableCell>
                    <StyledTableCell align="center">Descripcion</StyledTableCell>
                    <StyledTableCell>Fecha Creado</StyledTableCell>
                    <StyledTableCell>Fecha Actualización</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {/* impresion de datos de status la descripcion fecha de creacion y la ultima actualización*/}
                  <TableRow style={{ boxShadow: "0 4px 8px rgba(0,0,0,0.2)" }}>
                    <TableCell>
                      {" "}
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        align="center"
                        mt={1}
                        style={{ color: getStatusColor(categoria.status) }}
                      >
                        {categoria.status}
                      </Typography>
                    </TableCell>{" "}
                    {/*se llama la función creada para los colores del status*/}
                    <TableCell>
                      {" "}
                      <Typography variant="body2" align="center" mt={1}>
                        {categoria.descrip}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {" "}
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        justifyContent={"center"}
                        mt={1}
                      >
                        {formatFecha(categoria.created)}
                      </Typography>
                    </TableCell>{" "}
                    {/*se llama la función de la fecha creada*/}
                    <TableCell>
                      {" "}
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        justifyContent={"center"}
                        mt={1}
                      >
                        {formatFecha(categoria.updated)}
                      </Typography>
                    </TableCell>
                    {/*se llama la función de la fecha creada*/}
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );
}
