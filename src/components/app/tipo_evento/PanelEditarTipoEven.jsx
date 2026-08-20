import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useTipoEvento } from "@/contexts/TipoEventoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  IconButton,
  Typography,
  CssBaseline,
} from "@mui/material";
import { blue } from "@mui/material/colors";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import TextFieldWithCounter from "../../forms/theme-elements/TextFieldWithCounter.jsx";

export default function PanelEditarTipoEven({ onClose, tipoEvento, isEditing = true }) {
  // Constante para el límite de caracteres de la descripción
  const DESCRIPCION_MAX_LENGTH = 80;

  // Esquema de validación con Yup
  const updateTipoEventoSchema = Yup.object().shape({
    tipo_evento: Yup.string()
      .max(40, "El tipo de evento no puede tener más de 40 caracteres")
      .required("El tipo de evento es obligatorio")
      .matches(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]*$/, "Solo se permiten letras, números y espacios"),
    descripcion_tipo_evento: Yup.string()
      .max(
        DESCRIPCION_MAX_LENGTH,
        `La descripción del tipo de evento no puede tener más de ${DESCRIPCION_MAX_LENGTH} caracteres`,
      )
      .required("La descripción del tipo de evento es obligatoria")
      .matches(
        /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,;:¿?¡!()[\]-]*$/,
        "No se permiten caracteres especiales como <, >, &, $, #, @, *, +, =",
      ),
  });

  const { App, token } = useApp();

  const { updTipoEvento } = useTipoEvento();
  const { enqueueSnackbar } = useSnackbar();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, []);

  // Hook useFormik para manejar el estado del formulario
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_tipo_evento: tipoEvento?.id_tipo_evento || 0,
      tipo_evento: tipoEvento?.tipo_evento || "",
      descripcion_tipo_evento: tipoEvento?.descripcion_tipo_evento || "",
    },
    validationSchema: updateTipoEventoSchema,
    onSubmit: async (tipoEvento, { setErrors, setSubmitting }) => {
      try {
        tipoEvento = {
          ...tipoEvento,
          id_tipo_evento: tipoEvento.id_tipo_evento,
        };

        let tipo_id = tipoEvento.id_tipo_evento;

        updTipoEvento(token, tipo_id, tipoEvento);
        enqueueSnackbar("Gracias, Se Actualizo su información de tipo evento.", {
          variant: "success",
          style: { backgroundColor: blue[300], color: "white" },
        });
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el tipo de evento " + error.message, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const { errors, touched, handleSubmit, getFieldProps } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Actualizar Evento
                    </Typography>
                  </Box>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Tipo de evento"
                      {...getFieldProps("tipo_evento")}
                      error={Boolean(touched.tipo_evento && errors.tipo_evento)}
                      helperText={touched.tipo_evento && errors.tipo_evento}
                      inputProps={{ maxLength: 40 }}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextFieldWithCounter
                      id="descripcion_tipo_evento"
                      label="* Descripción"
                      maxLength={DESCRIPCION_MAX_LENGTH}
                      multiline={true}
                      rows={4}
                      formik={formik}
                      name="descripcion_tipo_evento"
                      error={Boolean(
                        touched.descripcion_tipo_evento && errors.descripcion_tipo_evento,
                      )}
                      helperText={touched.descripcion_tipo_evento && errors.descripcion_tipo_evento}
                    />
                  </Stack>
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                    {isEditing && (
                      <IconButton onClick={onClose}>
                        <CancelarIcon width="48" height="48" />
                      </IconButton>
                    )}
                    <IconButton type="submit" disabled={formik.isSubmitting}>
                      <GuardarIcon width="48" height="48" />
                    </IconButton>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
