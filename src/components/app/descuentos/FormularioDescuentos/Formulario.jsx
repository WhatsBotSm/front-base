import { FormikProvider, useFormik } from "formik";
import { Box, Grid, Card, Stack, Typography, IconButton } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";
import utc from "dayjs/plugin/utc";
import { useSnackbar } from "notistack";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { DescuentoSchema } from "./DescuentoSchema";
import { formatNumber, parseNumber } from "./Utils";
import DescuentoFormFields from "./DescuentoFormFields";
import { getInitialValues, createPayload } from "./DescuentoHelpers";
import ProtectedRoute from "../../../permissions/ProtectedRoute.jsx";

import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

dayjs.extend(utc);

export default function DescuentoForm({ descuento, onClose, isEditing }) {
  // Contexto
  const { saveDescuento, updtDescuento, listaDescuento } = useDescuento();
  // App
  const { App, token } = useApp();
  // Notificaciones
  const { enqueueSnackbar } = useSnackbar();

  // Se obtienen los valores iniciales mandando los necesario para saber si es edicion o no
  const initialValues = getInitialValues(descuento, isEditing);

  const formik = useFormik({
    // Se establecen los valores iniciales
    initialValues,
    // Y el esquema de validación
    validationSchema: DescuentoSchema,
    // Cuando se le da al boton de registrar/editar
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        // Se crea el payload para el backend
        const payload = createPayload(values, App?.idbot, isEditing);

        // Dependiendo de si es edicion o registro, el payload se manda a un contexto u otro
        if (isEditing) {
          await updtDescuento(token, descuento.id_descuento, { descount: payload }, listaDescuento);
          enqueueSnackbar("Descuento actualizado exitosamente.", { variant: "success" });
        } else {
          await saveDescuento(token, payload);
          enqueueSnackbar("El descuento se registró correctamente", { variant: "success" });
        }

        resetForm();
        if (onClose) onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar(`Error: ${error.message}`, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Funcion para agregarle las comas (,) a los numeros del campo valor para que se separe cada tres digitos haciendo
  // mas facil la lectura de nuemros grandes
  const handleValueChange = (e) => {
    const { value } = e.target;
    const numericValue = value.replace(/[^0-9]/g, "");
    if (numericValue) {
      const limitedValue = numericValue.slice(0, 7);
      const formattedValue = formatNumber(limitedValue);
      formik.setFieldValue("valor", formattedValue);
      formik.setFieldValue("valorNumerico", parseNumber(formattedValue));
    } else {
      formik.setFieldValue("valor", "");
      formik.setFieldValue("valorNumerico", "");
    }
    formik.setFieldTouched("valor", true, false);
    formik.setFieldTouched("valorNumerico", true, false);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <FormikProvider value={formik}>
        <form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3}>
                {/* Se renderiza el titulo del formulario dependiendo de la funcion que tenga */}
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" component="h2" gutterBottom>
                    {isEditing ? "Editar Descuento" : "Registrar Descuento"}
                  </Typography>
                </Box>

                {/* Se renderizan los campos del formulario */}
                <DescuentoFormFields formik={formik} handleValueChange={handleValueChange} />

                {/* Se renderizan los botones dependiendo de su funcion */}
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                  {isEditing && (
                    <IconButton onClick={onClose}>
                      <CancelarIcon width="48" height="48" />
                    </IconButton>
                  )}
                  {/* <ProtectedRoute module="descuento" action="create"> */}
                  <IconButton type="submit" disabled={formik.isSubmitting}>
                    <GuardarIcon width="48" height="48" />
                  </IconButton>
                  {/* </ProtectedRoute> */}
                </Box>
              </Stack>
            </Card>
          </Grid>
        </form>
      </FormikProvider>
    </LocalizationProvider>
  );
}
