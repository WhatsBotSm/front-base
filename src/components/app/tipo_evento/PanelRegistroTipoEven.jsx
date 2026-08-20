import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { Box, Grid, Card, Stack, TextField, IconButton, CssBaseline } from "@mui/material";
import "dayjs/locale/es";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useTipoEvento } from "@/contexts/TipoEventoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import TextFieldWithCounter from "../../forms/theme-elements/TextFieldWithCounter.jsx";

export default function PanelRegistroPersonas() {
  // Acceso a funciones y datos de contextos
  const { saveTipoEvento } = useTipoEvento();
  const { App, token } = useApp();

  // Constantes para los límites de caracteres
  const DESCRIPCION_MAX_LENGTH = 80;

  // Hook para mostrar notificaciones
  const { enqueueSnackbar } = useSnackbar();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  // Validación del formulario usando Yup
  const InsertarTipoEventoSchema = Yup.object().shape({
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

  // Inicialización del formulario con Formik
  const formik = useFormik({
    initialValues: {
      tipo_evento: "",
      descripcion_tipo_evento: "",
    },
    validationSchema: InsertarTipoEventoSchema,
    onSubmit: async (tipoEvento, { setErrors, setSubmitting, resetForm }) => {
      try {
        tipoEvento = {
          ...tipoEvento,
        };
        saveTipoEvento(token, tipoEvento);
        enqueueSnackbar("Gracias, su tipo de evento ha sido insertado.", { variant: "success" });
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, []);

  // Desestructuración de valores y funciones de Formik
  const { errors, touched, handleSubmit, getFieldProps } = formik;

  //inicio de la vista con sus campos necesarios
  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={3}>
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
                        helperText={
                          touched.descripcion_tipo_evento && errors.descripcion_tipo_evento
                        }
                      />
                    </Stack>
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                      <IconButton type="submit" disabled={formik.isSubmitting}>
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
