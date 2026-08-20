import React, { useState, useEffect, useCallback, useMemo } from "react";
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import { useFormik } from "formik";
import { Box, Dialog, DialogContent, Grid, TextField } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import EditarInv from "./InventarioEditar.jsx";

export default function InventarioVista(onClose, isEditing) {
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const idbot = App?.idbot || 0;
  const {
    getListaCategoria,
    getlistaProducto,
    listaProducto,
    categorias,
    saveInventario,
    saveInvent,
  } = useProducto(); //llama las listas de producto desde el context

  const { productos, categorias_prod, inventario } = configCollections;
  const [selectedProducto, setSelectedProducto] = useState(null);
  const producto = selectedProducto;
  const [open, setOpen] = useState(false);
  const [QData, setQData] = useState(true);
  const [selectCat, setSelectCat] = useState("");
  const [selectProd, setSelectProd] = useState("");
  const { enqueueSnackbar } = useSnackbar();
  const [inputValueProd, setInputValueProd] = useState("");
  const handleIChangeProducto = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue) : "";
  };
  const [openDialog, setOpenDialog] = useState(false);
  const [inputValueCaducidad, setInputValueCaducidad] = useState("");

  const InsertInventarioSchema = Yup.object().shape({
    cantidad_comprada: Yup.number()
      .required("La cantidad es requerida")
      .min(1, "La cantidad no debe ser negativa"),
    fecha_caducidad: Yup.date().min(
      new Date(),
      "La fecha de caducidad debe ser posterior a la fecha actual",
    ),
  });
  const handleEditar = useCallback((producto) => {
    setSelectedProducto(producto);
    setOpen(true);
    setInputValueCaducidad(producto.cantidad_comprada || "");
  }, []);

  const columns = useMemo(() => [
    { name: "ubicacion", label: "Ubicación" },
    { name: "cantidad_disponible", label: "Cantidad Actual" },
    // { name: "fecha_caducidad", label: "Fecha de Caducidad" },
    { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
  ]);

  const columnsDeta = [
    { name: "cantidad_comprada", label: "Cantidad Comprada" },
    // { name: "fecha_de_compra", label: "Fecha de Compra" },
    { name: "costo_por_pieza", label: "Costo por Pieza" },
  ];

  const handleClose = () => {
    setOpen(false);
    setSelectedProducto(null);
  };

  // const handleClose = (refrescar = false) => {
  //   setOpen(false);
  //   setSelectedProducto(null);
  //   if (refrescar) {
  //     reloadInventario();
  //   }
  // };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      cantidad_comprada: "",
      fecha_caducidad: "",
    },
    validationSchema: InsertInventarioSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const inventario = {
          idbot: idbot,
          ...values,
          cantidad_comprada: Number(values.cantidad_comprada),
          fecha_caducidad: values.fecha_caducidad,
        };

        saveInventario(token, producto, inventario);
        enqueueSnackbar("El inventario se registró correctamente", { variant: "success" });
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al registrar el inventario: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const dynamicRefProductos = useMemo(() => {
    if (!productos?.collectionName || !selectCat) return null;
    return resolveCollectionPath(productos.collectionName, { idCat: selectCat });
  }, [productos?.collectionName, resolveCollectionPath, selectCat]);

  const dynamicRefProductosInv = useMemo(() => {
    if (!inventario?.collectionName || !selectCat || !selectProd) return null;
    return resolveCollectionPath(inventario.collectionName, {
      idCat: selectCat,
      idProd: selectProd,
    });
  }, [inventario?.collectionName, resolveCollectionPath, selectCat, selectProd]);

  const ListaCat = Array.from(categorias.values());
  const ListaProd = Array.from(listaProducto.values());

  const { values, errors, isSubmitting, touched, handleSubmit, resetForm, getFieldProps } = formik;

  const handleCloseDialog = useCallback(() => {
    setOpenDialog(false);
    formik.resetForm();
  }, [formik]);

  useEffect(() => {
    if (!selectCat) {
      getListaCategoria(categorias_prod.collectionName, categorias_prod.filters[0]);
    }
    if (ListaCat.length > 0 && !selectCat) {
      setSelectCat(ListaCat[0]?.id_cat_prod);
    }

    if (QData && selectCat) {
      getlistaProducto(dynamicRefProductos, productos.filters[0]);
      setQData(false);
    }
  }, [selectCat, selectProd, ListaCat, QData]);

  const inventoryFilters = useMemo(
    () => (
      <>
        <Autocomplete
          id={"autocomplete-categoria-" + selectCat}
          fullWidth
          options={ListaCat}
          getOptionLabel={(option) => option.name_cat}
          onChange={(event, newValue) => {
            setSelectCat(newValue ? newValue.id_cat_prod : "");
            setSelectProd("");
            setQData(true);
            setInputValueProd("");
          }}
          renderInput={(params) => (
            <TextField
              fullWidth
              {...params}
              label="Categoría del producto"
              {...getFieldProps("id_cat_prod")}
              error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
              helperText={touched.id_cat_prod && errors.id_cat_prod}
            />
          )}
          value={ListaCat.find((cat) => cat.id_cat_prod === selectCat) || null}
        />

        <Autocomplete
          id={"autocomplete-producto-" + selectProd}
          fullWidth
          inputValue={inputValueProd}
          onInputChange={handleIChangeProducto}
          options={ListaProd}
          getOptionLabel={(option) => option?.name_prod || ""}
          isOptionEqualToValue={(option, value) => option?.id_producto === value?.id_producto}
          onChange={(event, newValue) => {
            setSelectProd(newValue ? newValue.id_producto : "");
            setQData(true);
          }}
          value={ListaProd.find((prod) => prod.id_producto === selectProd) || null}
          renderInput={(params) => (
            <TextField
              fullWidth
              {...params}
              label="Productos"
              {...getFieldProps("id_producto")}
              error={Boolean(touched.id_producto && errors.id_producto)}
              helperText={touched.id_producto && errors.id_producto}
            />
          )}
        />
      </>
    ),
    [
      ListaCat,
      ListaProd,
      selectCat,
      selectProd,
      inputValueProd,
      touched.id_cat_prod,
      errors.id_cat_prod,
      touched.id_producto,
      errors.id_producto,
      getFieldProps,
    ],
  );

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: "center" }}>
      {/* DataGrid */}
      <Grid item xs={12}>
        <Box
          sx={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <ResponsiveDataGrid
            title={inventario.title}
            key={`${selectCat}-${selectProd}`}
            columns={columns}
            collectionName={dynamicRefProductosInv}
            customFilters={inventoryFilters}
            pageSize={inventario.pageSize}
            // updateContext={updListaProd}
            columnsDetalle={columnsDeta}
            //collectionNameDetalle={dynamicRefProductos + inventario.collectionNameDetalle}
            // keyCollectionDetalle={"id_inventario"}
            //initialFilters={inventario.filters}
            // sortCollectionDet={inventario.sortDetalle}
          />
          <Dialog open={open} onClose={handleClose}>
            <DialogContent>
              {selectedProducto && (
                <EditarInv
                  inventario={{ ...selectedProducto, id_cat_prod: selectCat }}
                  onClose={handleClose}
                />
              )}
            </DialogContent>
          </Dialog>
        </Box>
      </Grid>
    </Grid>
  );
}
