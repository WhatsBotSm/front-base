import { useCallback } from "react";
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import ExcelFileHandler from "@/components/datagrid/input/ExcelFileHandler.jsx";
import {
  Autocomplete,
  CssBaseline,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  IconButton,
} from "@mui/material";

export default function Categoriaproductos() {
  const { saveCategoria, saveCategoriaBatch } = useProducto();
  const { App, token } = useApp();
  const { enqueueSnackbar } = useSnackbar();

  const tipoProd = [
    { idp: 1, label: "Producto perecedero" },
    { idp: 2, label: "Producto no perecedero" },
    { idp: 3, label: "Servicio" },
  ];

  const caducidad = [
    { idp: 1, code: "dias", label: "NA" },
    { idp: 2, code: "dias", label: "5 días" },
    { idp: 3, code: "dias", label: "9 días" },
    { idp: 4, code: "semanas", label: "2 semanas" },
    { idp: 5, code: "meses", label: "1 mes" },
    { idp: 6, code: "meses", label: "2 meses" },
    { idp: 7, code: "meses", label: "3 meses" },
    { idp: 8, code: "meses", label: "5 meses" },
    { idp: 9, code: "meses", label: "6 meses" },
    { idp: 10, code: "meses", label: "12 meses" },
  ];

  const InsertProdschema = Yup.object().shape({
    type_prod: Yup.string().required("El tipo de producto es necesario"),
    name_cat: Yup.string()
      .transform((value) => value?.replace(/\s+/g, " ").trim() || "")
      .required("El nombre es necesario"),
    descrip: Yup.string()
      .transform((value) => value?.replace(/\s+/g, " ").trim() || "")
      .required("La descripción es necesaria"),
    periodo_caducidad: Yup.string().when("type_prod", {
      is: (type) => type === "Producto perecedero",
      then: Yup.string().required("El periodo de caducidad es requerido "),
    }),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      status: "Activo",
      type_prod: "",
      name_cat: "",
      descrip: "",
      periodo_caducidad: "",
    },
    validationSchema: InsertProdschema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const idbot = App?.idbot || 0;
        const catprod = {
          idbot,
          ...values,
          periodo_caducidad:
            values.type_prod === "Producto perecedero" ? values.periodo_caducidad : "NA",
        };

        await saveCategoria(token, catprod);
        enqueueSnackbar("La categoría se ingresó correctamente", { variant: "success" });
        resetForm();
      } catch (error) {
        console.log("Error en la inserción:", error);
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar la información: " + error.message, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setFieldValue } =
    formik;

  const mostrarCaducidad = values.type_prod === "Producto perecedero";

  const opcionesCaducidad = mostrarCaducidad
    ? caducidad.filter((item) => item.label !== "NA")
    : caducidad;

  const callBackExcelFile = useCallback((excel) => {
    console.log("Importar excel", excel);
    saveCategoriaBatch(token, excel).then((resultado) => {
      if (resultado) {
        enqueueSnackbar("Categorías importadas correctamente", { variant: "success" });
        // updListaCat(resultado);
      } else {
        enqueueSnackbar("Error al importar categorías", { variant: "error" });
      }
    });
  }, []);

  const excelColumns = [
    { required: true, key: "name_cat", label: "Nombre", exampleValue: "ej_categoria", width: 20 },
    {
      required: true,
      key: "status",
      label: "Estatus",
      options: ["Activo", "Inactivo"],
      exampleValue: "Activo",
      width: 15,
    },
    {
      required: true,
      key: "type_prod",
      label: "Tipo de Producto",
      options: tipoProd.map((option) => option.label),
      exampleValue: tipoProd[0]?.label,
      width: 20,
    },
    {
      required: true,
      key: "periodo_caducidad",
      label: "Caducidad",
      options: caducidad.map((option) => option.label),
      exampleValue: caducidad[0]?.label,
      width: 15,
    },
  ];

  return (
    <>
      <CssBaseline />
      <Box>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container>
              <Grid item xs={12} sm={11} md={9} lg={8} xl={7} sx={{ mt: 4, mx: "auto" }}>
                <Card sx={{ width: "100%", maxWidth: 950, p: { xs: 2, sm: 3 }, mx: "auto" }}>
                  <Stack spacing={3}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" component="h2" gutterBottom>
                        Registrar Categoría
                      </Typography>
                    </Box>

                    <Grid container spacing={2} justifyContent="center">
                      <Grid item xs={12} sm={mostrarCaducidad ? 4 : 6}>
                        <TextField
                          fullWidth
                          label="*Nombre de la categoría"
                          {...getFieldProps("name_cat")}
                          error={Boolean(touched.name_cat && errors.name_cat)}
                          helperText={touched.name_cat && errors.name_cat}
                        />
                      </Grid>

                      <Grid item xs={12} sm={mostrarCaducidad ? 4 : 6}>
                        <Autocomplete
                          id="type_prod"
                          value={tipoProd.find((opt) => opt.label === values.type_prod) || null}
                          onChange={(e, newValue) => {
                            setFieldValue("type_prod", newValue?.label || "");
                            if (newValue?.label !== "Producto perecedero") {
                              setFieldValue("periodo_caducidad", "NA");
                            } else {
                              setFieldValue("periodo_caducidad", "");
                            }
                          }}
                          options={tipoProd}
                          getOptionLabel={(option) => option?.label || ""}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              label="*Tipo de Producto"
                              error={Boolean(touched.type_prod && errors.type_prod)}
                              helperText={touched.type_prod && errors.type_prod}
                              inputProps={{ ...params.inputProps, readOnly: true }}
                            />
                          )}
                          fullWidth
                        />
                      </Grid>

                      {mostrarCaducidad && (
                        <Grid item xs={12} sm={4}>
                          <Autocomplete
                            id="periodo_caducidad"
                            value={
                              opcionesCaducidad.find(
                                (opt) => opt.label === values.periodo_caducidad,
                              ) || null
                            }
                            onChange={(event, newValue) => {
                              setFieldValue("periodo_caducidad", newValue?.label || "");
                            }}
                            options={opcionesCaducidad}
                            getOptionLabel={(option) => option?.label || ""}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                fullWidth
                                label="*Periodo de caducidad"
                                error={Boolean(
                                  touched.periodo_caducidad && errors.periodo_caducidad,
                                )}
                                helperText={touched.periodo_caducidad && errors.periodo_caducidad}
                              />
                            )}
                            fullWidth
                          />
                        </Grid>
                      )}
                    </Grid>

                    <Grid container spacing={2} justifyContent="center">
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          multiline
                          minRows={4}
                          label="*Descripción"
                          {...getFieldProps("descrip")}
                          error={Boolean(touched.descrip && errors.descrip)}
                          helperText={touched.descrip && errors.descrip}
                        />
                      </Grid>
                    </Grid>

                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                      <ExcelFileHandler
                        columns={excelColumns}
                        onError={() => {}}
                        maxFileSize={5 * 1024 * 1024}
                        allowedExtensions={[".xlsx", ".xls"]}
                        templateFileName={`Plantilla_CatProductos.xlsx`}
                        sheetName={`_CatProductos`}
                        onDataLoaded={(file) => callBackExcelFile(file)}
                      />
                    </Box>
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                      <IconButton type="submit" disabled={isSubmitting}>
                        <GuardarIcon width="48" height="48" />
                      </IconButton>
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
