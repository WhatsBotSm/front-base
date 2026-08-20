import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  CssBaseline,
  IconButton,
  Autocomplete,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { useMerma } from "@/contexts/MermaContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";

const toDateOrNull = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.toDate() : null;
};

export default function Mermaproductos() {
  const { saveMerma } = useMerma();
  const { enqueueSnackbar } = useSnackbar();
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const { actInventario, updListaProd, updListaCat, updListaInv } = useProducto();
  const idbot = App?.idbot || 0;
  const { categorias_prod, productos, inventario } = configCollections || {};
  const [selectCat, setSelectCat] = useState("");
  const [inputValueProd, setInputValueProd] = useState("");
  const [inputValueInv, setInputValueInv] = useState("");
  const [cantidadDisponible, setCantidadDisponible] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const razon = [
    { code: "Caducidad", label: "Caducidad" },
    { code: "Defecto de fábrica", label: "Defecto de fábrica" },
    { code: "Devolución", label: "Devolución" },
    { code: "Incidente", label: "Incidente" },
    { code: "Robo", label: "Robo" },
    { code: "Otro", label: "Otro" },
  ];

  const dynamicRefProductos = useMemo(() => {
    if (!productos?.collectionName || !selectCat) return null;
    return resolveCollectionPath(productos.collectionName, { idCat: selectCat });
  }, [productos?.collectionName, resolveCollectionPath, selectCat]);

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

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_cat_prod: "",
      id_producto: "",
      id_inventario: "",
      cantidad: "",
      fecha: dayjs().format("YYYY-MM-DD"),
      razon: "",
      descripcion: "",
    },
    validationSchema: useMemo(() => {
      const cantidadSchema = Yup.number()
        .typeError("La cantidad debe ser numérica")
        .required("La cantidad es obligatoria")
        .integer("La cantidad debe ser entera")
        .min(1, "La cantidad debe ser mayor que 0")
        .max(cantidadDisponible, `No puedes registrar una merma mayor a ${cantidadDisponible}`);

      return Yup.object({
        id_cat_prod: Yup.string().required("La categoría es necesaria"),
        id_producto: Yup.string().required("El producto es necesario"),
        id_inventario: Yup.string().required("El inventario es necesario"),
        cantidad: cantidadSchema,
        fecha: Yup.date()
          .required("La fecha es necesaria")
          .nullable()
          .transform((value, originalValue) =>
            originalValue ? dayjs(originalValue).toDate() : null,
          ),
        razon: Yup.string().required("La razón es necesaria"),
        descripcion: Yup.string()
          .max(199, "No puede tener más de 200 caracteres")
          .matches(/[a-zA-Z0-9\s]+$/, "La descripción no puede tener caracteres especiales")
          .transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
          .required("La descripción es necesaria"),
      });
    }, [cantidadDisponible]),
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const inventarioActual = ListaInventario.find(
          (item) => String(item.id_inventario) === String(values.id_inventario),
        );
        const cantidadMerma = Number(values.cantidad);
        const stockDisponible = Number(inventarioActual?.cantidad_disponible ?? 0);

        if (!inventarioActual?.id_inventario) {
          throw new Error("No se encontró inventario disponible para el producto seleccionado.");
        }

        if (cantidadMerma > stockDisponible) {
          throw new Error(`No puedes registrar una merma mayor a ${stockDisponible}.`);
        }

        const mermas = {
          id_merma: idbot,
          ...values,
          id_producto: Number(values.id_producto),
          id_inventario: Number(values.id_inventario),
          cantidad: cantidadMerma,
          fecha: dayjs(values.fecha).format("YYYY-MM-DD"),
        };

        const resultadoMerma = await saveMerma(token, mermas);
        if (!resultadoMerma) {
          throw new Error("No fue posible registrar la merma.");
        }

        const inventarioActualizado = await actInventario(token, inventarioActual.id_inventario, {
          idBot: Number(inventarioActual.idBot ?? App?.idbot ?? idbot),
          id_inventario: String(inventarioActual.id_inventario ?? ""),
          id_cat_prod: Number(inventarioActual.id_cat_prod ?? values.id_cat_prod ?? 0),
          id_producto: Number(inventarioActual.id_producto ?? values.id_producto ?? 0),
          cantidad_comprada: Number(inventarioActual.cantidad_comprada ?? 0),
          fecha_caducidad: toDateOrNull(inventarioActual.fecha_caducidad),
          ubicacion: String(inventarioActual.ubicacion ?? ""),
          fecha_de_compra: toDateOrNull(inventarioActual.fecha_de_compra),
          costo_por_pieza: Number(inventarioActual.costo_por_pieza ?? 0),
          cantidad_disponible: stockDisponible - cantidadMerma,
        });

        if (!inventarioActualizado) {
          throw new Error("No fue posible actualizar el inventario.");
        }

        setCantidadDisponible(stockDisponible - cantidadMerma);
        if (typeof reloadInventario === "function") {
          reloadInventario();
        }

        enqueueSnackbar("La merma se ingresó correctamente", { variant: "success" });
        resetForm({
          values: {
            ...formik.initialValues,
            id_cat_prod: values.id_cat_prod,
            id_producto: values.id_producto,
            id_inventario: String(inventarioActual.id_inventario),
            fecha: null,
          },
        });
      } catch (error) {
        console.log("error.values", error);
        setErrors({ submit: error.message });
        enqueueSnackbar(`Error al actualizar la información. ${error.message}`, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const dynamicRefProductosInv = useMemo(() => {
    if (!inventario?.collectionName || !formik.values.id_cat_prod || !formik.values.id_producto) {
      return null;
    }
    return resolveCollectionPath(inventario.collectionName, {
      idCat: formik.values.id_cat_prod,
      idProd: formik.values.id_producto,
    });
  }, [
    formik.values.id_cat_prod,
    formik.values.id_producto,
    inventario?.collectionName,
    resolveCollectionPath,
  ]);

  const collectionInvent = useMemo(() => {
    if (!inventario?.collectionName || !dynamicRefProductosInv) {
      return {
        collectionName: null,
        updateContext: updListaInv,
      };
    }

    return {
      ...inventario,
      collectionName: dynamicRefProductosInv,
      updateContext: updListaInv,
    };
  }, [inventario, dynamicRefProductosInv, updListaInv]);

  const { rowsMap: listainventario, reload: reloadInventario } = useFirestore(collectionInvent);
  const ListaInventario = Array.from(listainventario.values());
  const ListaCat = Array.from(categorias.values());
  const ListaProd = Array.from(listaProducto.values());
  const inventarioSeleccionado = useMemo(
    () =>
      ListaInventario.find(
        (item) => String(item.id_inventario) === String(formik.values.id_inventario),
      ) || null,
    [ListaInventario, formik.values.id_inventario],
  );

  const { values, errors, touched, getFieldProps, setFieldValue } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
              <Grid item xs={12}>
                <Card sx={{ p: 4, maxWidth: "900px", mx: "auto" }}>
                  <Stack spacing={3}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" component="h2" gutterBottom>
                        Registrar Merma
                      </Typography>
                    </Box>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                      <Autocomplete
                        fullWidth
                        options={ListaCat}
                        getOptionLabel={(option) => option.name_cat}
                        isOptionEqualToValue={(option, value) =>
                          String(option?.id_cat_prod) === String(value?.id_cat_prod)
                        }
                        onChange={(event, newValue) => {
                          const categoryId = newValue?.id_cat_prod || "";
                          setSelectCat(categoryId);
                          setInputValueProd("");
                          setInputValueInv("");
                          setCantidadDisponible(0);
                          setFieldValue("id_cat_prod", categoryId);
                          setFieldValue("id_producto", "");
                          setFieldValue("id_inventario", "");
                          setFieldValue("cantidad", "");
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="*Categoría del producto"
                            {...getFieldProps("id_cat_prod")}
                            error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                            helperText={touched.id_cat_prod && errors.id_cat_prod}
                          />
                        )}
                        value={ListaCat.find((cat) => cat.id_cat_prod === selectCat) || null}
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
                        onChange={(event, newValue) => {
                          const id = newValue?.id_producto || "";
                          setCantidadDisponible(0);
                          setInputValueInv("");
                          setFieldValue("id_producto", id);
                          setFieldValue("id_inventario", "");
                          setFieldValue("cantidad", "");
                        }}
                        value={
                          ListaProd.find(
                            (prod) => prod.id_producto === formik.values.id_producto,
                          ) || null
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="*Productos"
                            error={Boolean(touched.id_producto && errors.id_producto)}
                            helperText={touched.id_producto && errors.id_producto}
                          />
                        )}
                      />

                      <Autocomplete
                        fullWidth
                        inputValue={inputValueInv}
                        onInputChange={(event, newInputValue) => setInputValueInv(newInputValue)}
                        options={ListaInventario}
                        getOptionLabel={(option) =>
                          option
                            ? `#${option.id_inventario} - ${option.ubicacion || "Sin ubicación"} `
                            : ""
                        }
                        isOptionEqualToValue={(option, value) =>
                          String(option?.id_inventario) === String(value?.id_inventario)
                        }
                        onChange={(event, newValue) => {
                          const selectedId = newValue?.id_inventario
                            ? String(newValue.id_inventario)
                            : "";
                          setFieldValue("id_inventario", selectedId);
                          setCantidadDisponible(Number(newValue?.cantidad_disponible ?? 0));
                        }}
                        value={inventarioSeleccionado}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="*Inventario"
                            error={Boolean(touched.id_inventario && errors.id_inventario)}
                            helperText={touched.id_inventario && errors.id_inventario}
                          />
                        )}
                      />

                      <TextField
                        fullWidth
                        type="number"
                        label={`*Cantidad${cantidadDisponible !== null ? ` (Disponible: ${cantidadDisponible})` : ""}`}
                        {...getFieldProps("cantidad")}
                        error={Boolean(touched.cantidad && errors.cantidad)}
                        helperText={touched.cantidad && errors.cantidad}
                        inputProps={{ min: 1, max: cantidadDisponible ?? undefined, step: 1 }}
                      />
                    </Stack>

                    {isMobile ? (
                      <>
                        <TextField
                          multiline
                          fullWidth
                          rows={5}
                          label="*Descripción"
                          variant="outlined"
                          inputProps={{ maxLength: 100 }}
                          {...getFieldProps("descripcion")}
                          error={Boolean(touched.descripcion && errors.descripcion)}
                          helperText={touched.descripcion && errors.descripcion}
                        />

                        <Stack direction="row" spacing={2}>
                          <DatePicker
                            label="Fecha de Registro"
                            value={dayjs(values.fecha)}
                            onChange={(newValue) =>
                              formik.setFieldValue("fecha", newValue?.format("YYYY-MM-DD") || null)
                            }
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: Boolean(touched.fecha && errors.fecha),
                                helperText: touched.fecha && errors.fecha,
                              },
                            }}
                            maxDate={dayjs(values.fecha)}
                            sx={{ flex: 1 }}
                          />

                          <TextField
                            select
                            fullWidth
                            label="*Razón"
                            {...getFieldProps("razon")}
                            SelectProps={{ native: true }}
                            error={Boolean(touched.razon && errors.razon)}
                            helperText={touched.razon && errors.razon}
                            sx={{ flex: 1 }}
                          >
                            <option value="" />
                            {razon.map((option) => (
                              <option key={option.code} value={option.code}>
                                {option.label}
                              </option>
                            ))}
                          </TextField>
                        </Stack>
                      </>
                    ) : (
                      <Box display="flex" gap={2} width="100%">
                        <Stack spacing={2} sx={{ flex: 1 }}>
                          <DatePicker
                            label="Fecha de Registro"
                            value={dayjs(values.fecha)}
                            onChange={(newValue) =>
                              formik.setFieldValue("fecha", newValue?.format("YYYY-MM-DD") || null)
                            }
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: Boolean(touched.fecha && errors.fecha),
                                helperText: touched.fecha && errors.fecha,
                              },
                            }}
                            maxDate={dayjs(values.fecha)}
                          />

                          <TextField
                            select
                            fullWidth
                            label="*Razón"
                            {...getFieldProps("razon")}
                            SelectProps={{ native: true }}
                            error={Boolean(touched.razon && errors.razon)}
                            helperText={touched.razon && errors.razon}
                          >
                            <option value="" />
                            {razon.map((option) => (
                              <option key={option.code} value={option.code}>
                                {option.label}
                              </option>
                            ))}
                          </TextField>
                        </Stack>

                        <TextField
                          multiline
                          fullWidth
                          rows={5}
                          label="*Descripción"
                          variant="outlined"
                          inputProps={{ maxLength: 200 }}
                          {...getFieldProps("descripcion")}
                          error={Boolean(touched.descripcion && errors.descripcion)}
                          helperText={touched.descripcion && errors.descripcion}
                          sx={{ flex: 2 }}
                        />
                      </Box>
                    )}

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
