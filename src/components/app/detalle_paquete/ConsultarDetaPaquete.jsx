import React, { useState } from "react";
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
  Typography,
  Dialog,
  DialogContent,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { IconSearch } from "@tabler/icons";
import EditarDetPaquete from "./ActualizarDetaPaquete.jsx";
import RowPaquete from "./components/RowPaquete.jsx";

const StyledButton = styled(Button)(() => ({
  color: "white",
}));

const columns = [{ id: "id_producto", label: "ID Producto" }];

export default function ConsultarDetaPaquete({ paquete, listaPaquete = [] }) {
  const [open, setOpen] = useState(false);
  const [selectedPaquete, setSelectedPaquete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleEditar = (selected) => {
    setSelectedPaquete(selected);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedPaquete(null);
  };

  const filteredPaquetes = listaPaquete
    .map((item) => item.detalle ?? item)
    .filter((detalle) =>
      String(detalle?.id_producto ?? "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    );

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={1}>
        <TextField
          variant="outlined"
          placeholder="Buscar"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch size={18} />
              </InputAdornment>
            ),
          }}
          sx={{ height: "40px", "& .MuiOutlinedInput-root": { height: "100%" } }}
        />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell />
              {columns.map((column) => (
                <TableCell key={column.id}>{column.label}</TableCell>
              ))}
              <TableCell>Actualizar</TableCell>
              <TableCell>Eliminar</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPaquetes.map((detalle, index) => (
              <RowPaquete
                key={detalle.id_detalle_paquete || detalle.id_producto || index}
                paquete={detalle}
                handleEditar={handleEditar}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h4" component="h2" gutterBottom>
              Editar Producto
            </Typography>
          </Box>
          {selectedPaquete && <EditarDetPaquete paquete={selectedPaquete} onClose={handleClose} />}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
