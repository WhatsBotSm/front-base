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
  styled,
  Button,
} from "@mui/material";
import { IconEdit } from "@tabler/icons";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

// Estilización del botón usando la API de styled de Material UI
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

export default function Row({ paquete, handleEditar }) {
  const [open, setOpen] = useState(false);
  return (
    <React.Fragment>
      <TableRow sx={{ "& > *": { borderBottom: "unset" } }}>
        <TableCell>
          <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Typography variant="body2" color="text.secondary" justifyContent={"center"} mt={1}>
            {paquete.id_producto}
          </Typography>
        </TableCell>
        <TableCell>
          <StyledButton variant="contained" color="primary" onClick={() => handleEditar(paquete)}>
            <IconEdit size={18} />
          </StyledButton>
        </TableCell>
        <TableCell>
          <StyledButton variant="contained" color="error" onClick={() => handleEditar(paquete)}>
            <IconEdit size={18} />
          </StyledButton>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div">
                Detalle
              </Typography>
              <Table size="small" aria-label="purchases">
                <TableHead>
                  <TableRow>
                    <TableCell>Cantidad de productos</TableCell>
                    <TableCell>ID Descuento</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow key={paquete.id_detalle_paquete}>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary" align="center" mt={1}>
                        {paquete.cantid_prod}
                      </Typography>
                    </TableCell>
                    <TableCell>{paquete.descuento_id}</TableCell>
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
