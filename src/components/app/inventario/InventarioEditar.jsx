import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { Box, Grid, Card, Stack, TextField, Typography, IconButton } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";
import useFirestore from "@/hooks/firestore.jsx";

const normalizeDayjsValue = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === "function") return dayjs(value.toDate());
  if (value?.seconds) return dayjs.unix(value.seconds);

  const parsed = dayjs(value);
  return parsed.isValid() ? parsed : null;
};

const toDateOrNull = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();

  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.toDate() : null;
};

export default function InventarioEditar({ onClose, inventario, isEditing = true }) {
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const idbot = App?.idbot || 0;
  const { enqueueSnackbar } = useSnackbar();
  const { actInventario } = useProducto();
  const { saveInventario, saveInvent } = useProducto();
  const [inputValueProd, setInputValueProd] = useState("");
  const [inputValueCaducidad, setInputValueCaducidad] = useState("");
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectCat, setSelectCat] = useState(inventario?.id_cat_prod || "");
  const [selectProd, setSelectProd] = useState(inventario?.id_producto || "");
  const { productos, categorias_prod } = configCollections;
  const [isCategorySelected, setIsCategorySelected] = useState(Boolean(inventario?.id_cat_prod));

  const {
    updListaCat,
    updListaProd,
    listaProducto: listaProducto_ctx,
    categorias: categorias_ctx,
  } = useProducto();
  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  const { rowsMap: categorias } = useFirestore(collectionCatProd);

  const [inputValueCat, setInputValueCat] = useState("");

  const EditInventarioSchema = Yup.object().shape({
    id_producto: Yup.string().required("El producto es requerido"),
    cantidad_comprada: Yup.number()
      .required("La cantidad es requerida")
      .min(1, "La cantidad no debe ser negativa"),
    fecha_caducidad: Yup.date()
      .nullable()
      .transform((value, originalValue) => {
        if (!originalValue) return null;
        const parsed = dayjs(originalValue);
        return parsed.isValid() ? parsed.toDate() : null;
      })
      .min(new Date(), "La fecha de caducidad debe ser posterior a la fecha actual"),
    ubicacion: Yup.string()
      .transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
      .max(30, "La ubicación del producto no puede exceder los 15 caracteres")
      .required("La ubicación es necesaria"),
  });

  const handleEditar = useCallback((producto) => {
    setSelectedProducto(producto);
    setOpenDialog(true);
    setInputValueCaducidad(producto.cantidad_comprada || "");
  }, []);

  const handleChangeProd = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue || "") : "";
  };

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedProducto(null);
  };
  //console.log(inventario);

  const handleCategoryChange = (event, value, newInputValue) => {
    formik.setFieldValue("id_cat_prod", value?.id_cat_prod || "");
    if (value) {
      setIsCategorySelected(true);
      setInputValueProd("");
      setSelectCat(value?.id_cat_prod || "");
    } else {
      setIsCategorySelected(false);
      setInputValueProd("");
      setSelectCat("");
      setSelectProd("");
    }
  };
  //console.log("Inventario recibido:", inventario);
  //console.log("Inventario recibido:", inventario);
  // console.log("Valores iniciales:",  );

  //   console.log("Inventario:", inventario);
  // console.log("Fecha de caducidad:", inventario?.fecha_caducidad);
  // console.log("Fecha de compra:", inventario?.fecha_de_compra);

  // console.log("Inventario completo:", inventario);
  // console.log("Fecha de compra:", inventario?.fecha_de_compra);
  // console.log("Fecha de caducidad:", inventario?.fecha_caducidad);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_inventario: inventario?.id_inventario || "",
      id_producto: inventario?.id_producto || "",
      cantidad_comprada: inventario?.cantidad_comprada || inventario?.cantidad_comprada || 0,
      fecha_caducidad: normalizeDayjsValue(inventario?.fecha_caducidad),
      ubicacion: inventario?.ubicacion || "",
      fecha_de_compra: normalizeDayjsValue(inventario?.fecha_de_compra),
      costo_por_pieza: inventario?.costo_por_pieza || "",
      cantidad_disponible: inventario?.cantidad_disponible || "",
      id_cat_prod: inventario?.id_cat_prod || "",
    },
    validationSchema: EditInventarioSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const inventario = {
          idBot: idbot,
          ...values,
          // cantidad_disponible: Number(values.cantidad_disponible),
          // fecha_caducidad: values.fecha_caducidad,
          // cantidad_comprada: Number(values.cantidad_comprada),
          cantidad_disponible: Number(values.cantidad_disponible),
          fecha_caducidad: values.fecha_caducidad?.toDate(),
          fecha_de_compra: values.fecha_de_compra?.toDate(),
          cantidad_comprada: Number(values.cantidad_comprada),
        };

        console.log("Datos enviados:", { inventario });

        let id_inventario = inventario.id_inventario;
        actInventario(token, id_inventario, inventario);
        onClose(true);
        enqueueSnackbar("El inventario fue actualizado correctamente", { variant: "success" });
        resetForm();
        setOpenDialog(false);
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el inventario: " + error.message, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const { values, errors, touched, handleSubmit, getFieldProps, initialValues, setFieldValue } =
    formik;

  const dynamicRefProductos = useMemo(() => {
    if (!productos?.collectionName || !formik.values.id_cat_prod) return null;
    return resolveCollectionPath(productos.collectionName, { idCat: formik.values.id_cat_prod });
  }, [productos?.collectionName, formik.values.id_cat_prod, resolveCollectionPath]);
  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName:
        dynamicRefProductos ??
        resolveCollectionPath(productos.collectionName, { idCat: inventario?.id_cat_prod }),
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos, inventario?.id_cat_prod, resolveCollectionPath],
  );
  const { rowsMap: listaProducto } = useFirestore(collectionProd);

  const listaCat = Array.from(categorias_ctx.values());
  const listaArrProd = Array.from(listaProducto.values());

  useEffect(() => {
    setSelectCat(inventario?.id_cat_prod || "");
    setSelectProd(inventario?.id_producto || "");
    setIsCategorySelected(Boolean(inventario?.id_cat_prod));
  }, [inventario?.id_cat_prod, inventario?.id_producto]);

  useEffect(() => {
    const selectedProduct =
      listaArrProd.find((prod) => String(prod.id_producto) === String(values.id_producto)) || null;

    if (selectedProduct) {
      setInputValueProd(selectedProduct.name_prod || "");
      setSelectProd(selectedProduct.id_producto || "");
    }
  }, [listaArrProd, values.id_producto]);

  const handleIChangeCategoria = (event, newInputValue) => {
    event ? setInputValueCat(newInputValue) : "";
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid item xs={12} md={12}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" component="h2" gutterBottom>
                    Actualizar Inventario
                  </Typography>
                </Box>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <Autocomplete
                    id="autocomplete-categoria"
                    fullWidth
                    options={listaCat}
                    getOptionLabel={(option) => option?.name_cat || ""}
                    isOptionEqualToValue={(option, value) =>
                      option?.id_cat_prod === value?.id_cat_prod
                    }
                    onChange={handleCategoryChange}
                    sx={{ width: 220 }}
                    value={
                      listaCat.find(
                        (cat) => String(cat.id_cat_prod) === String(values.id_cat_prod),
                      ) || null
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Categoria de producto"
                        {...getFieldProps("id_cat_prod")}
                        error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                        helperText={touched.id_cat_prod && errors.id_cat_prod}
                      />
                    )}
                  />
                  <Autocomplete
                    id="autocomplete-producto"
                    fullWidth
                    inputValue={inputValueProd}
                    onInputChange={handleChangeProd}
                    options={listaArrProd}
                    getOptionLabel={(option) => option?.name_prod || ""}
                    isOptionEqualToValue={(option, value) =>
                      option?.id_producto === value?.id_producto
                    }
                    onChange={(event, value) => {
                      formik.setFieldValue("id_producto", value?.id_producto || "");
                      setSelectProd(value?.id_producto || "");
                      setInputValueProd(value?.name_prod || "");
                    }}
                    sx={{ width: 220 }}
                    value={
                      listaArrProd.find(
                        (prod) => String(prod.id_producto) === String(values.id_producto),
                      ) || null
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Producto"
                        {...getFieldProps("id_producto")}
                        error={Boolean(touched.id_producto && errors.id_producto)}
                        helperText={touched.id_producto && errors.id_producto}
                      />
                    )}
                    disabled={!isCategorySelected}
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    fullWidth
                    label="Precio compra"
                    type="number"
                    {...getFieldProps("costo_por_pieza")}
                    error={Boolean(touched.costo_por_pieza && errors.costo_por_pieza)}
                    helperText={touched.costo_por_pieza && errors.costo_por_pieza}
                    inputProps={{ min: 0, maxLength: 10, step: 1 }}
                  />
                  <TextField
                    fullWidth
                    label="Cantidad Actual"
                    type="number"
                    {...getFieldProps("cantidad_disponible")}
                    error={Boolean(touched.cantidad_disponible && errors.cantidad_disponible)}
                    helperText={touched.cantidad_disponible && errors.cantidad_disponible}
                    inputProps={{ min: 1, step: 1 }}
                  />

                  {/* <TextField
                    fullWidth
                    label="Cantidad Comprada"
                    type="number"
                    value={values.cantidad_comprada || 0}
                    inputProps={{ maxLength: 50 }}
                    {...getFieldProps("cantidad_comprada")}
                    error={Boolean(touched.cantidad_comprada && errors.cantidad_comprada)}
                    helperText={touched.cantidad_comprada && errors.cantidad_comprada}
                  /> */}
                  <TextField
                    fullWidth
                    label="Cantidad Comprada"
                    type="number"
                    value={values.cantidad_comprada ?? 0} // Usar nullish coalescing
                    inputProps={{ maxLength: 50, min: 0 }}
                    {...getFieldProps("cantidad_comprada")}
                    error={Boolean(touched.cantidad_comprada && errors.cantidad_comprada)}
                    helperText={touched.cantidad_comprada && errors.cantidad_comprada}
                  />
                </Stack>

                <Stack direction={{ xs: "row", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    fullWidth
                    label="Ubicación"
                    multiline
                    rows={4}
                    inputProps={{ maxLength: 50 }}
                    {...getFieldProps("ubicacion")}
                    error={Boolean(touched.ubicacion && errors.ubicacion)}
                    helperText={touched.ubicacion && errors.ubicacion}
                  />

                  <Stack direction={{ xs: "row", sm: "column" }} spacing={{ xs: 3, sm: 1.6 }}>
                    {/* <DatePicker
                      label="Fecha de Compra"
                      value={dayjs(values.fecha_de_compra)}
                      onChange={(newValue) =>
                        setFieldValue(
                          "fecha_de_compra",
                          newValue ? newValue.format("YYYY-MM-DD") : null,
                        )
                      }
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: Boolean(touched.fecha_de_compra && errors.fecha_de_compra),
                          helperText: touched.fecha_de_compra && errors.fecha_de_compra,
                        },
                      }}
                    /> */}

                    <DatePicker
                      label="Fecha de Compra"
                      value={values.fecha_de_compra} // dayjs object directamente
                      onChange={(newValue) => {
                        setFieldValue("fecha_de_compra", newValue);
                      }}
                      format="DD/MM/YYYY"
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: Boolean(touched.fecha_de_compra && errors.fecha_de_compra),
                          helperText: touched.fecha_de_compra && errors.fecha_de_compra,
                        },
                      }}
                    />

                    {/* <DatePicker
                      label="Fecha de Caducidad"
                      value={values.fecha_caducidad ? dayjs(values.fecha_caducidad) : null}
                      onChange={(newValue) =>
                        setFieldValue(
                          "fecha_caducidad",
                          newValue ? newValue.format("YYYY-MM-DD") : null,
                        )
                      }
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: Boolean(touched.fecha_caducidad && errors.fecha_caducidad),
                          helperText: touched.fecha_caducidad && errors.fecha_caducidad,
                        },
                      }}
                      clearable
                    /> */}

                    <DatePicker
                      label="Fecha de Caducidad"
                      value={values.fecha_caducidad} // dayjs object directamente
                      onChange={(newValue) => {
                        setFieldValue("fecha_caducidad", newValue);
                      }}
                      format="DD/MM/YYYY"
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          error: Boolean(touched.fecha_caducidad && errors.fecha_caducidad),
                          helperText: touched.fecha_caducidad && errors.fecha_caducidad,
                        },
                      }}
                      clearable
                    />
                  </Stack>
                </Stack>

                {/* Botón Actualizar Inventario */}
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                  <IconButton type="submit" disabled={formik.isSubmitting}>
                    <GuardarIcon width="48" height="48" />
                  </IconButton>
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Form>
      </FormikProvider>
    </LocalizationProvider>
  );
}
