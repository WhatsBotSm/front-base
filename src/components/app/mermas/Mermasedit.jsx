import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Button,
  Box,
  Grid,
  Stack,
  TextField,
  Typography,
  Card,
  IconButton,
  CssBaseline,
} from "@mui/material";
import { useMerma } from "@/contexts/MermaContext";
import { useApp } from "@/contexts/AppContext";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Autocomplete } from "@mui/material"; //Para cat y prod
import { useProducto } from "@/contexts/ProductoContext.jsx"; //Para cat y prod
import useFirestore from "@/hooks/firestore.jsx"; //Para cat y prod
import CancelarIcon from "@/assets/iconos/cancelar";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";

import dayjs from "dayjs";
import "dayjs/locale/es";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

export default function Mermasedit({ merma, onClose, isEditing = true }) {
  const { saveMerma, actMerma, listaMerma } = useMerma();
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const { categorias_prod, productos } = configCollections; //Para ver las categorías y productos
  const [selectCat, setSelectCat] = useState(merma?.id_cat_prod || ""); // Cambios para cat y prod
  const [inputValueCat, setInputValueCat] = useState("");
  const [selectProd, setSelectProd] = useState(merma?.id_producto || ""); //Cambios para cat y prod
  const [inputValueProd, setInputValueProd] = useState(""); //Cambios para cat y prod
  const [openDialog, setOpenDialog] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const MermasediSchema = Yup.object().shape({
    id_producto: Yup.string().required("El producto es requerido"),
    cantidad: Yup.number().required("La cantidad debe ser un número"),
    fecha: Yup.date()
      .required("La fecha es necesaria")
      .nullable()
      .transform((value, originalValue) => (originalValue ? dayjs(originalValue).toDate() : null)),
    razon: Yup.string().required("La razón es necesaria"),
    descripcion: Yup.string()
      .matches(/[a-zA-Z0-9\s]+$/, "La descripción no puede tener caracteres especiales")
      .transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
      .required("La descripción es necesaria"),
  });

  const estado = [
    { code: "Caducidad", label: "Caducidad" },
    { code: "Defecto de fábrica", label: "Defecto de fábrica" },
    { code: "Incidente", label: "Incidente" },
    { code: "Robo", label: "Robo" },
    { code: "Devolución", label: "Devolución" },
  ];

  const formik = useFormik({
    initialValues: {
      id_merma: merma.id_merma,
      id_producto: merma?.id_producto || "",
      id_cat_prod: merma?.id_cat_prod || "",
      cantidad: merma?.cantidad || "",
      fecha: merma?.fecha ? dayjs(merma.fecha).startOf("day") : null,
      razon: merma?.razon || "",
      descripcion: merma?.descripcion || "",
    },
    validationSchema: MermasediSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        let idbot = App?.idbot || 0;
        const updatedMerma = { ...merma, ...values };
        updatedMerma.valor = updatedMerma.valorNumerico;

        const payload = {
          id_merma: values.id_merma,
          id_producto: values.id_producto,
          cantidad: values.cantidad,
          fecha: values.fecha || dayjs().format("YYYY-MM-DD"),
          razon: values.razon,
          descripcion: values.descripcion,
          id_cat_prod: values.id_cat_prod,
        };

        // await saveMerma(token);

        await actMerma(token, values.id_merma, payload, listaMerma);
        enqueueSnackbar("Merma actualizada exitosamente.", { variant: "success" });
        resetForm();
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar la merma.", { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  //Para poder seleccionar la categoría y el producto
  const dynamicRefProductos = useMemo(() => {
    if (!productos?.collectionName || !selectCat) return null;
    return resolveCollectionPath(productos.collectionName, { idCat: selectCat });
  }, [productos?.collectionName, resolveCollectionPath, selectCat]);

  const { updListaProd, updListaCat } = useProducto();

  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  const { rowsMap: categorias } = useFirestore(collectionCatProd);

  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  const { rowsMap: listaProducto } = useFirestore(collectionProd);

  const ListaCat = Array.from(categorias.values());
  const ListaProd = Array.from(listaProducto.values());

  const {
    values,
    errors,
    touched,
    isSubmitting,
    setValues,
    handleSubmit,
    getFieldProps,
    setFieldValue,
    resetForm,
  } = formik;

  const handleCloseDialog = () => {
    formik.resetForm();
    setOpenDialog(false);
  };

  useEffect(() => {
    setInputValueCat(merma.name_cat);
    setInputValueProd(merma.name_prod);
    console.log("merma recibida:", merma);
  }, [merma]);

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            adapterLocale="es"
            dateLibInstance={dayjs.utc}
          >
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Grid container justifyContent="center">
                <Grid item xs={12}>
                  <Card
                    sx={{
                      p: 4,
                      width: "100%",
                      maxWidth: "1400px",
                      mx: "auto",
                      borderRadius: 4,
                      boxShadow: 3,
                    }}
                  >
                    <Stack spacing={4}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h4" component="h2" gutterBottom>
                          Editar Merma
                        </Typography>
                      </Box>

                      {/* Primer fila: Cat, prod, cantidad */}
                      <Stack direction={isMobile ? "column" : "row"} spacing={2}>
                        {/* Categoría */}
                        <Autocomplete
                          id="combo-box-demo"
                          fullWidth
                          inputValue={inputValueCat}
                          onInputChange={(event, newInputValue) => setInputValueCat(newInputValue)}
                          options={ListaCat}
                          getOptionLabel={(option) => option.name_cat}
                          onChange={(event, newValue) => {
                            setSelectCat(newValue.id_cat_prod);
                          }}
                          renderInput={(params) => (
                            <TextField
                              fullWidth
                              {...params}
                              label=" *Categoría"
                              {...getFieldProps("id_cat_prod")}
                              error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                              helperText={touched.id_cat_prod && errors.id_cat_prod}
                            />
                          )}
                          value={ListaCat.find((cat) => cat.id_cat_prod === selectCat) || null}
                        />
                        {/* Producto */}
                        <Autocomplete
                          fullWidth
                          inputValue={inputValueProd}
                          onInputChange={(event, newInputValue) => setInputValueProd(newInputValue)}
                          options={ListaProd}
                          getOptionLabel={(option) => option.name_prod || ""}
                          onChange={(event, value) => {
                            setSelectProd(value?.id_producto || "");
                            setFieldValue("id_producto", value?.id_producto || "");
                          }}
                          value={ListaProd.find((prod) => prod.id_producto === selectProd) || null}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label=" *Productos"
                              error={Boolean(touched.id_producto && errors.id_producto)}
                              helperText={touched.id_producto && errors.id_producto}
                            />
                          )}
                        />

                        {/* Cantidad */}
                        <TextField
                          fullWidth
                          label="Cantidad"
                          type="number"
                          {...getFieldProps("cantidad")}
                          error={Boolean(touched.cantidad && errors.cantidad)}
                          helperText={touched.cantidad && errors.cantidad}
                          inputProps={{ min: 0, maxLength: 10, step: 1 }}
                        />
                      </Stack>

                      <Stack
                        direction={isMobile ? "column" : "row"}
                        spacing={2}
                        alignItems="flex-start"
                      >
                        <Stack spacing={2} sx={{ width: isMobile ? "100%" : "33%" }}>
                          {/* Fecha */}
                          <DatePicker
                            label="Fecha"
                            value={dayjs(values.fecha)}
                            onChange={(newValue) => {
                              formik.setFieldValue(
                                "fecha",
                                newValue ? newValue.format("YYYY-MM-DD") : null,
                              );
                            }}
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: Boolean(touched.fecha && errors.fecha),
                                helperText: touched.fecha && errors.fecha,
                              },
                            }}
                            maxDate={dayjs()}
                          />

                          {/* Razón */}
                          <TextField
                            select
                            fullWidth
                            label="Razón"
                            SelectProps={{ native: true }}
                            {...getFieldProps("razon")}
                            error={Boolean(touched.razon && errors.razon)}
                            helperText={touched.razon && errors.razon}
                          >
                            {estado.map((option) => (
                              <option key={option.code} value={option.code}>
                                {option.label}
                              </option>
                            ))}
                          </TextField>
                        </Stack>

                        {/* Descripción */}
                        <TextField
                          fullWidth
                          multiline
                          rows={5}
                          label="Descripción"
                          {...getFieldProps("descripcion")}
                          error={Boolean(touched.descripcion && errors.descripcion)}
                          helperText={touched.descripcion && errors.descripcion}
                          sx={{ width: isMobile ? "100%" : "66%" }}
                        />
                      </Stack>

                      {/* Botones */}
                      <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                        <IconButton variant="outlined" sx={{ mr: 2 }} onClick={onClose}>
                          <CancelarIcon width="48" height="48" />
                        </IconButton>
                        <IconButton type="submit" disabled={formik.isSubmitting}>
                          <GuardarIcon width="48" height="48" />
                        </IconButton>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            </Form>
          </LocalizationProvider>
        </FormikProvider>
      </Box>
    </>
  );
}
