import React, { useState, useEffect, useMemo, useCallback } from "react";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import EditarProd from "./PanelProductosedit.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import { Box, Dialog, DialogContent, Grid, Button, TextField } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import { useSnackbar } from "notistack";

const PanelProductosvista = React.memo(() => {
  const { App, token, configCollections, resolveCollectionPath, appendCollectionPath } = useApp();
  const [open, setOpen] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState();

  const { productos, categorias_prod, inventario } = configCollections || {};

  const { updListaProd, getListaCategoria, categorias, saveProdBatch } = useProducto();
  const ListaCat = Array.from(categorias.values());
  const { enqueueSnackbar } = useSnackbar();
  const StyledButton = Button;

  const dynamicRefProductos = useMemo(() => {
    return resolveCollectionPath(productos.collectionName, { idCat: categoriaSeleccionada });
  }, [productos.collectionName, categoriaSeleccionada, resolveCollectionPath]);

  const handleEditar = (producto) => {
    setSelectedProducto(producto);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedProducto(null);
  };

  const columns = useMemo(
    () => [
      { name: "name_prod", label: "Nombre" },
      { name: "status_prod", label: "Estatus" },
      { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    //{ name: 'price', label: 'Precio Venta' },
    // { name: 'nivel_min', label: 'Nivel mínimo' },
    // { name: 'nivel_max', label: 'Nivel máximo' },
    //{ name: 'cantidad_comprada', label: 'Candidad Comprada' },
    { name: "cantidad_disponible", label: "Cantidad Disponible" },
    { name: "fecha_de_compra", label: "Fecha Compra", tipo: "date" },
    //{ name: 'fecha_caducidad', label: 'Fecha Caducidad', tipo: 'date' },
    { name: "ubicacion", label: "Ubicación" },
    { name: "costo_por_pieza", label: "Precio Compra" },
  ];

  const excelColumns = [
    {
      required: true,
      key: "name_cat",
      label: "Categoría",
      options: ListaCat.map((option) => `${option.id_cat_prod}*.(${option.name_cat})`),
      exampleValue: `${ListaCat[0]?.id_cat_prod}*.(${ListaCat[0]?.name_cat})`,
      width: 25,
    },
    { required: true, key: "name_prod", label: "Nombre", exampleValue: "ej_producto", width: 40 },
    {
      required: true,
      key: "status_prod",
      label: "Estatus",
      options: ["Activo", "Inactivo"],
      exampleValue: "Activo",
      width: 15,
    },
    {
      required: true,
      key: "cantidad_disponible",
      label: "Cantidad Disponible",
      exampleValue: 1,
      width: 20,
    },
    { required: true, key: "nivel_min", label: "Nivel Mínimo", exampleValue: 1, width: 15 },
    { required: true, key: "nivel_max", label: "Nivel Máximo", exampleValue: 10, width: 15 },
    {
      required: true,
      key: "ubicacion",
      label: "Ubicación",
      exampleValue: "ej_ubicacion",
      width: 20,
    },
    { required: true, key: "price", label: "Precio Venta", exampleValue: 10, width: 15 },
    { required: true, key: "price_unit", label: "Precio Compra", exampleValue: 8, width: 15 },
    {
      required: true,
      key: "fecha_caducidad",
      label: "Fecha Caducidad",
      tipo: "date",
      exampleValue: "31/12/2030",
      width: 20,
    },
    // {
    //   required: true, key: "price_unit", label: "Precio Compra", exampleValue: 8, width: 15, parentKey: 'parentKey',      // clave del padre
    //   linkedOptions: {             // mapa padre → opciones hijo
    //     'padre1': ['hijo1', 'hijo2'],
    //     'padre2': ['hijo3', 'hijo4']
    //   }
    // },
  ];

  useEffect(() => {
    if (ListaCat.length == 0) {
      getListaCategoria(categorias_prod.collectionName, categorias_prod.filters[0]);
    }
    if (!categoriaSeleccionada && ListaCat.length > 0) {
      setCategoriaSeleccionada(ListaCat[0]?.id_cat_prod);
    }
  }, [categorias, categoriaSeleccionada]);

  const callBackExcelFile = useCallback((excel) => {
    console.log("Importar excel", excel);
    saveProdBatch(token, excel).then((resultado) => {
      if (resultado) {
        enqueueSnackbar("Productos importados correctamente", { variant: "success" });
        // updListaProd(resultado);
      } else {
        enqueueSnackbar("Error al importar productos", { variant: "error" });
      }
    });
  }, []);

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      {/* Contenedor del DataGrid */}
      <Grid item xs={12}>
        {categoriaSeleccionada ? (
          <Box
            sx={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              width: "100%",
            }}
          >
            <ResponsiveDataGrid
              title={productos.title}
              collectionName={dynamicRefProductos}
              columns={columns}
              customFilters={
                <Autocomplete
                  id="categoria-producto-grid"
                  fullWidth
                  options={ListaCat}
                  getOptionLabel={(option) => option.name_cat}
                  onChange={(event, newValue) => {
                    setCategoriaSeleccionada(newValue ? newValue.id_cat_prod : "");
                  }}
                  renderInput={(params) => (
                    <TextField fullWidth {...params} label="Categoría del producto" />
                  )}
                  value={ListaCat.find((cat) => cat.id_cat_prod === categoriaSeleccionada) || null}
                />
              }
              excelColumns={excelColumns}
              callBackExcel={callBackExcelFile}
              sortCollection={productos.sort}
              initialFilters={productos.filters}
              pageSize={productos.pageSize}
              updateContext={updListaProd}
              columnsDetalle={columnsDeta}
              collectionNameDetalle={appendCollectionPath(
                dynamicRefProductos,
                productos.collectionNameDetalle,
              )}
              keyCollectionDetalle={"id_producto"}
              // initialFiltersDet={productos}
              sortCollectionDet={productos.sortDetalle}
            />
            <Dialog open={open} onClose={handleClose}>
              <DialogContent>
                {selectedProducto && (
                  <EditarProd producto={selectedProducto} onClose={handleClose} />
                )}
              </DialogContent>
            </Dialog>
          </Box>
        ) : (
          ""
        )}
      </Grid>
    </Grid>
  );
});

export default PanelProductosvista;
PanelProductosvista.displayName = "PanelProductosvista";
