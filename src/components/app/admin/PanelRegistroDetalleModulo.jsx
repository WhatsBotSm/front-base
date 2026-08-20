import React, { useState, useCallback } from "react";
import {
  Button,
  Box,
  Typography,
  IconButton,
  TextField,
  Grid,
  Card,
  CssBaseline,
} from "@mui/material";
import { Form, FormikProvider, useFormik } from "formik";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { styled } from "@mui/material/styles";
import * as Yup from "yup";

// Styled components
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
  },
}));

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.primary.main,
}));

const AddButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(1),
  backgroundColor: theme.palette.success.main,
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.success.dark,
  },
}));

const PanelDetalleModulo = ({ ruta, onClose }) => {
  const { createDetalleModulos, listaDetalleModulos } = useAdmin();
  const { token, App } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const nombre_aplicativo = App?.username || "";

  const [isSubmitting, setIsSubmitting] = useState(false);

  const AgregarDetalleModuloSchema = Yup.object().shape({
    name_detalle: Yup.string().required("El nombre de la ruta es necesario"),
    perfil_modulo_id: Yup.string().required("El nombre del modulo es necesario"),
    route_detalle: Yup.string().required("El nombre de la ruta es necesario"),
    descr_dettalle: Yup.string().required("El nombre de la ruta es necesario"),
    is_active: Yup.boolean().required("El estado de actividad es necesario"),
  });

  const formik = useFormik({
    initialValues: {
      name_detalle: "",
      route_detalle: "",
      descr_dettalle: "",
      is_active: 1, // Por defecto inactivo
      perfil_modulo_id: 0,
    },
    validationSchema: AgregarDetalleModuloSchema,
    onSubmit: async (values, { setErrors, resetForm }) => {
      try {
        setIsSubmitting(true);
        // Check for duplicate route_detalle
        const isDuplicate = listaDetalleModulos.some(
          (existingDetalleModulo) => existingDetalleModulo.route_detalle === values.route_detalle,
        );

        if (isDuplicate) {
          enqueueSnackbar("El valor de Ruta ya existe y no se pueden duplicar", {
            variant: "warning",
            autoHideDuration: 5000,
            anchorOrigin: {
              vertical: "top",
              horizontal: "center",
            },
          });
          setIsSubmitting(false);
          return;
        }

        const newDetalleModulo = {
          name_detalle: values.name_detalle,
          route_detalle: values.route_detalle,
          descr_dettalle: values.descr_dettalle,
          is_active: Number(values.is_active),
          created_on: new Date().toISOString(),
          created_by: nombre_aplicativo,
          modified_on: new Date().toISOString(),
          modified_by: nombre_aplicativo,
          // perfil_modulo_id: Number(ruta),
          perfil_modulo_id: Number(values.perfil_modulo_id),
        };

        const payload = {
          datos: newDetalleModulo,
        };
        const response = await createDetalleModulos(token, payload);

        if (response === null) {
          // Handle case where service returned null (unknown error)
          enqueueSnackbar("Error desconocido al agregar la Ruta.", { variant: "error" });
        } else if (response.response && response.response.data) {
          // This is the error case where we have a response from the server
          const { data } = response.response;
          if (data.codigo === "011") {
            enqueueSnackbar(data.mensaje || "El valor de Ruta ya existe y no se pueden duplicar", {
              variant: "warning",
              autoHideDuration: 5000,
              anchorOrigin: {
                vertical: "top",
                horizontal: "center",
              },
            });
          } else if (data.errores && data.errores.length > 0) {
            enqueueSnackbar("Error al agregar la Ruta: " + data.errores[0], { variant: "error" });
          } else {
            enqueueSnackbar("Error al agregar la Ruta.", { variant: "error" });
          }
        } else {
          // This is the success case
          enqueueSnackbar("Ruta agregada exitosamente.", { variant: "success" });
          resetForm();
        }
      } catch (error) {
        console.error("Error inesperado al agregar la Ruta:", error);
        enqueueSnackbar("Error inesperado al agregar la Ruta.", { variant: "error" });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const { errors, touched, handleSubmit, getFieldProps } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={12}>
              <Card sx={{ p: 3 }}>
                <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                  <Typography variant="h5" gutterBottom align="center">
                    Agregar nueva ruta
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Nombre del modulo"
                        {...getFieldProps("perfil_modulo_id")}
                        error={Boolean(touched.perfil_modulo_id && errors.perfil_modulo_id)}
                        helperText={touched.perfil_modulo_id && errors.perfil_modulo_id}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Nombre de la ruta"
                        {...getFieldProps("name_detalle")}
                        error={Boolean(touched.name_detalle && errors.name_detalle)}
                        helperText={touched.name_detalle && errors.name_detalle}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Ruta"
                        {...getFieldProps("route_detalle")}
                        error={Boolean(touched.route_detalle && errors.route_detalle)}
                        helperText={touched.route_detalle && errors.route_detalle}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Descripcion de la ruta"
                        {...getFieldProps("descr_dettalle")}
                        error={Boolean(touched.descr_dettalle && errors.descr_dettalle)}
                        helperText={touched.descr_dettalle && errors.descr_dettalle}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        select
                        label="Estado"
                        {...getFieldProps("is_active")}
                        error={Boolean(touched.is_active && errors.is_active)}
                        helperText={touched.is_active && errors.is_active}
                        SelectProps={{
                          native: true,
                        }}
                      >
                        <option value={1}>Activo</option>
                        <option value={0}>Inactivo</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} container spacing={2}>
                      <Grid item xs={6}>
                        <StyledButton
                          fullWidth
                          variant="contained"
                          color="primary"
                          type="submit"
                          disabled={isSubmitting}
                        >
                          Guardar
                        </StyledButton>
                      </Grid>
                    </Grid>
                  </Grid>
                </Form>
              </Card>
            </Grid>
          </Grid>
        </FormikProvider>
      </Box>
    </>
  );
};

export default PanelDetalleModulo;
