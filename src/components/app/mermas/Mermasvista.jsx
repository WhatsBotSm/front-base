import React, { useState, useEffect, useMemo } from "react";
import { Box, Dialog, DialogContent, Grid, TextField } from "@mui/material";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid";
import { useApp } from "@/contexts/AppContext";
import Mermasedit from "./Mermasedit.jsx";
import actual from "@/assets/iconos/actualizar.jsx";
import { useMerma } from "@/contexts/MermaContext.jsx";
import Autocomplete from "@mui/material/Autocomplete"; //Mostrar filtro cat
import { useProducto } from "@/contexts/ProductoContext.jsx"; //Mostrar filtro cat
import dayjs from "dayjs";
import "dayjs/locale/es";

// const initialFilters = [
//   {
//     field: "razon",
//     label: "Razón",
//     type: "select",
//     operator: "==",
//     value: "piñas",
//     options: ["Caducidad", "Defecto de fábrica", "Devolución", "Incidente", "Robo", "Otro"],
//     fsdb: true,
//   }, // Coincidencia exacta
// ];

const MermasProductosVista = React.memo(() => {
  const { App, configCollections, resolveCollectionPath } = useApp();
  // const idbot = App?.idbot || 0;
  // const collectionN = `merma_bot_${idbot}`;
  // const { updListaMerm } = useMerma();
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(); //Para mostrar cat
  // const { merma, categorias_prod } = configCollections;
  const { mermas, categorias_prod } = configCollections || {};
  const { title, collectionName, filters: initialFilters, pageSize } = mermas;
  const { getListaCategoria, categorias } = useProducto();
  const ListaCat = Array.from(categorias.values());

  //Mostrar cat=
  const dynamicRefMermas = useMemo(() => {
    if (!mermas?.collectionName || !categoriaSeleccionada) return null;
    return resolveCollectionPath(mermas.collectionName, { idCat: categoriaSeleccionada });
  }, [mermas?.collectionName, categoriaSeleccionada, resolveCollectionPath]);

  // Modal de edicion
  const [open, setOpen] = useState(false);
  const [selectedMerma, setSelectedMerma] = useState(null);

  // Modal de Editar
  const handleEditar = (merma) => {
    setSelectedMerma(merma);
    setOpen(true);
  };

  // Cerrar modal de edición
  const handleClose = () => {
    setOpen(false);
    setSelectedMerma(null);
  };

  const columns = useMemo(
    () => [
      { name: "name_prod", label: "Producto" },
      { name: "fecha", label: "Fecha", render: (row) => dayjs(row.fecha).format("YYYY/MM/DD") },
      { name: "razon", label: "Razón" },
      //{ name: "cantidad", label: "Cantidad" },
      // { name: "descripcion", label: "Descripción" },
      // { name: "editar", label: "Editar", icon: actual, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDeta = [
    { name: "cantidad", label: "Cantidad" },
    { name: "descripcion", label: "Descripción" },
    { name: "editar", label: "Editar", icon: actual, handler: { fn: handleEditar } },
  ];
  //Para agregar la cat
  useEffect(() => {
    if (ListaCat.length == 0) {
      getListaCategoria(categorias_prod.collectionName, categorias_prod.filters[0]);
    }
    if (!categoriaSeleccionada && ListaCat.length > 0) {
      setCategoriaSeleccionada(ListaCat[0]?.id_cat_prod);
    }
  }, [categorias, categoriaSeleccionada]);

  const mermaFilters = useMemo(
    () => (
      <Autocomplete
        id="merma-categoria-grid"
        fullWidth
        options={ListaCat}
        getOptionLabel={(option) => option.name_cat}
        onChange={(event, newValue) => {
          setCategoriaSeleccionada(newValue ? newValue.id_cat_prod : "");
        }}
        renderInput={(params) => <TextField fullWidth {...params} label="Categoría del producto" />}
        value={ListaCat.find((cat) => cat.id_cat_prod === categoriaSeleccionada) || null}
      />
    ),
    [ListaCat, categoriaSeleccionada],
  );

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      <Grid item xs={12}>
        {categoriaSeleccionada ? ( // Mostrar valores hasta que se selecione la categoria */}
          <Box
            sx={{ position: "relative", display: "flex", flexDirection: "column", width: "100%" }}
          >
            <ResponsiveDataGrid
              title={title}
              collectionName={dynamicRefMermas}
              columns={columns}
              pageSize={pageSize}
              initialFilters={initialFilters}
              customFilters={mermaFilters}
              // updateContext={updListaMerm}
              columnsDetalle={columnsDeta}
              // collectionNameDetalle={collectionNameDetalle}
              // keyCollectionDetalle={"piñas"}
              //sortCollectionDet={mermas.sortDetalle}
            />
            {/* Dialog de edicion */}
            <Dialog open={open} onClose={handleClose}>
              <DialogContent>
                {selectedMerma && (
                  <Mermasedit merma={selectedMerma} onClose={handleClose} /> // Te muestra el formulario de edición junto con los datos del registro seleccionado ya en el formulario
                )}
              </DialogContent>
            </Dialog>
          </Box>
        ) : (
          // Mostrar valores hasta que se selecione la categoria
          ""
        )}
      </Grid>
    </Grid>
  );
});

MermasProductosVista.displayName = "Mermasvista";
export default MermasProductosVista;
