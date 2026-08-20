import React, { useState, useCallback, useMemo } from "react";
import * as Yup from "yup";
import {
  Box,
  TextField,
  Typography,
  IconButton,
  Grid,
  Card,
  Stack,
  CssBaseline,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import { Autocomplete } from "@mui/material";
import useFirestore from "@/hooks/firestore.jsx";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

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

export default function InventarioRegistro(onClose, isEditing) {
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const idbot = App?.idbot || 0;
  // const { loadCollection } = useFirestoreContext();
  const { saveInventario, saveInvent } = useProducto();
  const { categorias_prod, productos } = configCollections;
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [inputValueCaducidad, setInputValueCaducidad] = useState("");
  const [selectCat, setSelectCat] = useState("");
  const [selectProd, setSelectProd] = useState("");
  const [inputValueProd, setInputValueProd] = useState("");
  const handleIChangeProducto = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue) : "";
  };

  const { enqueueSnackbar } = useSnackbar();
  const InsertInventarioSchema = Yup.object().shape({
    id_cat_prod: Yup.string().required("La categoria es requerida"),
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
      .min(new Date(), "La fecha de caducidad debe ser posterior a la fecha actual")
      .required("La fecha de caducidad es requerida"),

    // ubicacion: Yup.string()
    //   .transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
    //   .max(30, "La ubicación del producto no puede exceder los 15 caracteres")
    //   .required("La ubicación es necesaria"),
  });
  const handleEditar = useCallback((producto) => {
    setSelectedProducto(producto);
    setOpenDialog(true);

    setInputValueCaducidad(producto.cantidad_comprada || "");
  }, []);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_cat_prod: "",
      id_producto: "",
      cantidad_comprada: "",
      fecha_caducidad: "",
      ubicacion: "",
      fecha_de_compra: dayjs().format("YYYY-MM-DD"),
      costo_por_pieza: "",
      cantidad_disponible: "",
    },
    validationSchema: InsertInventarioSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const inventario = {
          idbot: idbot,
          ...values,
          id_cat_prod: Number(values.id_cat_prod),
          id_producto: Number(values.id_producto),
          cantidad_comprada: Number(values.cantidad_comprada),
          ubicacion: values.ubicacion,
          fecha_de_compra: toDateOrNull(values.fecha_de_compra),
          fecha_caducidad: toDateOrNull(values.fecha_caducidad),
          costo_por_pieza: Number(values.costo_por_pieza),
          cantidad_disponible: Number(values.cantidad_disponible),
        };
        console.log("Enviando inventario:", inventario);
        console.log("Valores enviados a API:", inventario);

        saveInventario(token, inventario);
        enqueueSnackbar("El inventario se registró correctamente", { variant: "success" });
        resetForm();
        setSelectCat(":idCat");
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

  const {
    updListaProd,
    updListaCat,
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
  //console.log("Colección:", categorias_prod.collectionName);
  //console.log("Filtros:", categorias_prod.filters);

  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  const { rowsMap: listaProducto } = useFirestore(collectionProd);
  //console.log("Colección:", productos.collectionName);
  //console.log("Filtros:", productos.filters);

  const ListaCat = Array.from(categorias.values());
  const ListaProd = Array.from(listaProducto.values());

  const {
    values,
    errors,
    isSubmitting,
    touched,
    handleSubmit,
    resetForm,
    getFieldProps,
    setFieldValue,
  } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
              <Grid item xs={12} md={8}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={3}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" component="h2" gutterBottom>
                        Registrar Inventario
                      </Typography>
                    </Box>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <Autocomplete
                        id="combo-box-demo"
                        fullWidth
                        options={ListaCat}
                        getOptionLabel={(option) => option.name_cat}
                        isOptionEqualToValue={(option, value) =>
                          String(option?.id_cat_prod) === String(value?.id_cat_prod)
                        }
                        onChange={(event, newValue) => {
                          setSelectCat(newValue?.id_cat_prod || "");
                          setSelectProd("");
                          setInputValueProd("");
                          setFieldValue("id_cat_prod", newValue?.id_cat_prod || "");
                        }}
                        renderInput={(params) => (
                          <TextField
                            fullWidth
                            {...params}
                            label=" *Categoría del producto"
                            {...getFieldProps("id_cat_prod")}
                            error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                            helperText={touched.id_cat_prod && errors.id_cat_prod}
                          />
                        )}
                        value={
                          ListaCat.find(
                            (cat) => String(cat.id_cat_prod) === String(values.id_cat_prod),
                          ) || null
                        }
                      />

                      <Autocomplete
                        fullWidth
                        inputValue={inputValueProd}
                        onInputChange={(event, newInputValue) => setInputValueProd(newInputValue)}
                        options={ListaProd}
                        getOptionLabel={(option) => option.name_prod || ""}
                        isOptionEqualToValue={(option, value) =>
                          String(option?.id_producto) === String(value?.id_producto)
                        }
                        onChange={(event, value) => {
                          setSelectProd(value?.id_producto || "");
                          setFieldValue("id_producto", value?.id_producto || "");
                        }}
                        value={
                          ListaProd.find(
                            (prod) => String(prod.id_producto) === String(values.id_producto),
                          ) || null
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label=" *Productos"
                            error={Boolean(touched.id_producto && errors.id_producto)}
                            helperText={touched.id_producto && errors.id_producto}
                          />
                        )}
                      />

                      <TextField
                        fullWidth
                        label=" Precio compra"
                        type="number"
                        {...getFieldProps("costo_por_pieza")}
                        error={Boolean(touched.costo_por_pieza && errors.costo_por_pieza)}
                        helperText={touched.costo_por_pieza && errors.costo_por_pieza}
                        inputProps={{ min: 0, maxLength: 10, step: 1 }}
                      />

                      <TextField
                        fullWidth
                        label="*Cantidad Comprada"
                        type="number"
                        inputProps={{ maxLength: 50 }}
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
                        rows={7}
                        {...getFieldProps("ubicacion")}
                        error={Boolean(touched.ubicacion && errors.ubicacion)}
                        helperText={touched.ubicacion && errors.ubicacion}
                      />

                      <Stack direction={{ xs: "row", sm: "column" }} spacing={{ xs: 3, sm: 1.6 }}>
                        <TextField
                          fullWidth
                          label=" Cantidad Actual"
                          type="number"
                          {...getFieldProps("cantidad_disponible")}
                          error={Boolean(touched.cantidad_disponible && errors.cantidad_disponible)}
                          helperText={touched.cantidad_disponible && errors.cantidad_disponible}
                          inputProps={{ maxLength: 50 }}
                        />
                        <DatePicker
                          label="Fecha de Compra"
                          value={normalizeDayjsValue(values.fecha_de_compra)}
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
                        />

                        <DatePicker
                          label="*Fecha de Caducidad"
                          value={normalizeDayjsValue(values.fecha_caducidad)}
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
                        />
                      </Stack>
                    </Stack>

                    {/* Botón Insertar Inventario */}
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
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
      </Box>
    </>
  );
}
