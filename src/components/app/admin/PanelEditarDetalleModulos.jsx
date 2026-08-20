import * as Yup from "yup";
import React from "react";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Box,
  CssBaseline,
  Card,
  Grid,
  Stack,
  TextField,
  Typography,
  IconButton,
} from "@mui/material";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";

export default function EditarDetalleModulo({ detalle, onClose }) {
  const { enqueueSnackbar } = useSnackbar();
  const { updtDetalleModulo } = useAdmin(); // función que debes definir en el contexto
  const { App, token } = useApp();

  const DetalleSchema = Yup.object().shape({
    name_detalle: Yup.string().required("Nombre del detalle es requerido"),
    route_detalle: Yup.string().required("Ruta del detalle es requerida"),
    // descr_dettalle: Yup.string().required("Descripción es requerida"),
    is_active: Yup.boolean().required("Estado es requerido"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name_detalle: detalle?.name || "",
      route_detalle: detalle?.route || "",
      is_active: detalle?.is_active || false,
    },
    validationSchema: DetalleSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        let isactive = values.is_active === "true" || values.is_active === true ? 1 : 0;
        let id_bot = App?.idbot || 0;
        let user = App?.username || "user";
        const perfil_modulo_id = Number(detalle.perfil_modulo_id);
        const detalle_perfil_id = Number(detalle.detalle_perfil_id);

        const datosDetalle = {
          datos: {
            name_detalle: values.name_detalle,
            route_detalle: values.route_detalle,
            descr_dettalle: values.descr_dettalle,
            is_active: isactive,
            perfil_modulo_id,
            modified_by: user,
            detalle_perfil_id,
          },
        };

        await updtDetalleModulo(token, detalle_perfil_id, datosDetalle);
        enqueueSnackbar("Detalle actualizado correctamente", { variant: "success" });
        onClose();
      } catch (error) {
        enqueueSnackbar("Error al actualizar el detalle: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps, isSubmitting } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h5">Editar Detalle del Módulo</Typography>
                </Box>

                <TextField
                  fullWidth
                  label="*Nombre del Detalle"
                  {...getFieldProps("name_detalle")}
                  error={Boolean(touched.name_detalle && errors.name_detalle)}
                  helperText={touched.name_detalle && errors.name_detalle}
                />

                <TextField
                  fullWidth
                  disabled
                  label="*Ruta del Detalle"
                  {...getFieldProps("route_detalle")}
                  error={Boolean(touched.route_detalle && errors.route_detalle)}
                  helperText={touched.route_detalle && errors.route_detalle}
                />

                <TextField
                  select
                  fullWidth
                  label="*Estado"
                  SelectProps={{ native: true }}
                  {...getFieldProps("is_active")}
                  error={Boolean(touched.is_active && errors.is_active)}
                  helperText={touched.is_active && errors.is_active}
                >
                  <option value={true}>Activo</option>
                  <option value={false}>Inactivo</option>
                </TextField>

                <Box sx={{ display: "flex", justifyContent: "center", gap: 4, mt: 2 }}>
                  <IconButton onClick={onClose}>
                    <CancelarIcon width="48" height="48" />
                  </IconButton>
                  <IconButton type="submit">
                    <GuardarIcon width="48" height="48" />
                  </IconButton>
                </Box>
              </Stack>
            </Card>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
