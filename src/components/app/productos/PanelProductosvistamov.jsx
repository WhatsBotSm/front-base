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
  Dialog,
  DialogContent,
  Typography,
} from "@mui/material";
import { IconEdit, IconSearch } from "@tabler/icons";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import EditarProd from "./PanelProductosedit.jsx";

const StyledButton = Button;

const columns = [
  { id: "id_producto", label: "ID Producto" },
  { id: "idbot", label: "ID bot" },
  { id: "status_prod", label: "Status del producto" },
  { id: "id_cat_prod", label: "id categoria" },
  { id: "name_prod", label: "Nombre producto" },
  { id: "descrip", label: "Descripción" },
  { id: "price", label: "Precio" },
  { id: "comision", label: "Comisiones" },
  { id: "descuento_id", label: "ID descuento" },
];

export default function PanelProductosvistamov() {
  const { listaProducto } = useProducto();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedDesc, setExpandedDesc] = useState({});
  const [expandedName, setExpandedName] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState(null);

  const handleEditar = (producto) => {
    setSelectedProducto(producto);
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedProducto(null);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const toggleDescription = (id) => {
    setExpandedDesc({ ...expandedDesc, [id]: !expandedDesc[id] });
  };

  const toggleName = (id) => {
    setExpandedName({ ...expandedName, [id]: !expandedName[id] });
  };

  const getDescription = (producto) => {
    const maxLength = 15;
    if (expandedDesc[producto.id_Producto]) {
      return producto.descripcion_Producto;
    }
    return producto.descripcion_Producto.length > maxLength
      ? producto.descripcion_Producto.substring(0, maxLength - 3) + "..."
      : producto.descripcion_Producto;
  };

  const getName = (producto) => {
    const maxLength = 15;
    if (expandedName[producto.id_Producto]) {
      return producto.nombre_Producto;
    }
    return producto.nombre_Producto.length > maxLength
      ? producto.nombre_Producto.substring(0, maxLength - 3) + "..."
      : producto.nombre_Producto;
  };

  const filteredProductos = listaProducto?.filter((producto) =>
    (producto.nombre_Producto || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <TextField
          variant="outlined"
          placeholder="Buscar"
          value={searchTerm}
          onChange={handleSearchChange}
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
      <TableContainer component={Paper} sx={{ maxHeight: "700px", overflowY: "auto" }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  sx={{ position: "sticky", top: 0, backgroundColor: "#fff", zIndex: 1 }}
                >
                  {column.label}
                </TableCell>
              ))}
              <TableCell sx={{ position: "sticky", top: 0, backgroundColor: "#fff", zIndex: 1 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProductos.map((producto) => (
              <TableRow key={producto.id_Producto}>
                <TableCell>{producto.id_Producto}</TableCell>
                <TableCell>{producto.status_Prod}</TableCell>
                <TableCell>
                  <Typography variant="body2" component="div">
                    {getName(producto)}
                    {producto.nombre_Producto.length > 15 && (
                      <Button
                        color="primary"
                        size="small"
                        onClick={() => toggleName(producto.id_Producto)}
                      >
                        {expandedName[producto.id_Producto] ? "Ver menos" : "Ver más"}
                      </Button>
                    )}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" component="div">
                    {getDescription(producto)}
                    {producto.descripcion_Producto.length > 15 && (
                      <Button
                        color="primary"
                        size="small"
                        onClick={() => toggleDescription(producto.id_Producto)}
                      >
                        {expandedDesc[producto.id_Producto] ? "Ver menos" : "Ver más"}
                      </Button>
                    )}
                  </Typography>
                </TableCell>
                <TableCell>{producto.id_cat_prod}</TableCell>
                <TableCell>
                  <StyledButton
                    variant="contained"
                    color="primary"
                    onClick={() => handleEditar(producto)}
                  >
                    <IconEdit size={18} />
                  </StyledButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleClose}>
        <DialogContent>
          {selectedProducto && <EditarProd onClose={handleClose} producto={selectedProducto} />}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
