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

export default function EditarModulo({ permiso, onClose }) {
  const { enqueueSnackbar } = useSnackbar();
  const { upModulo } = useAdmin();
  const { App, token } = useApp();

  const ModuloSchema = Yup.object().shape({
    name: Yup.string().required("Nombre es requerido"),
    view: Yup.string().required("Vista es requerida"),
    webpath: Yup.string().required("Ruta Web es requerida"),
    is_active: Yup.boolean().required("Estado es requerido"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: permiso?.name || "",
      view: permiso?.view || "",
      webpath: permiso?.webpath || "",
      is_active: permiso?.is_active || false,
    },
    validationSchema: ModuloSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const isactive =
          values.is_active === true ||
          values.is_active === "true" ||
          values.is_active === 1 ||
          values.is_active === "1"
            ? 1
            : 0;
        let id_bot = App?.idbot || 0;
        const perfil_modulo_id = Number(permiso.perfil_modulo_id);
        let user = App?.username || "user";

        let datosMod = {
          datos: {
            name: values.name,
            view: permiso.view,
            webpath: values.webpath,
            isactive: isactive,
            perfil_modulo_id: perfil_modulo_id,
            modifiedby: user,
          },
        };
        await upModulo(token, perfil_modulo_id, datosMod);
        enqueueSnackbar("Módulo actualizado correctamente", { variant: "success" });
        onClose();
      } catch (error) {
        enqueueSnackbar("Error al actualizar el módulo: " + error.message, { variant: "error" });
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
                  <Typography variant="h5">Editar Módulo</Typography>
                </Box>

                <TextField
                  fullWidth
                  label="*Nombre"
                  {...getFieldProps("name")}
                  error={Boolean(touched.name && errors.name)}
                  helperText={touched.name && errors.name}
                />
                {/* <TextField
              fullWidth
              label="*Ruta Web"
              {...getFieldProps("webpath")}
              error={Boolean(touched.webpath && errors.webpath)}
              helperText={touched.webpath && errors.webpath}
            /> */}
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

                  <IconButton type="submit" disabled={isSubmitting}>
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
