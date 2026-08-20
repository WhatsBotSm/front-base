import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { useEffect, useState } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  IconButton,
  CssBaseline,
  MenuItem,
} from "@mui/material";
import "dayjs/locale/es";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useAsesor } from "@/contexts/AsesorContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

export default function PanelRegistroAsesor({ onClose, asesorBot, isEditing = false }) {
  const { registraAsesor, actualizaAsesor } = useAsesor();
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;

  const { enqueueSnackbar } = useSnackbar();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const [selectedCountry, setSelectedCountry] = useState("521");

  const AsesorSchema = Yup.object().shape({
    nombre: Yup.string()
      .max(40, "El nombre del asesor no puede tener más de 40 caracteres")
      .required("El nombre del asesor es obligatorio")
      .matches(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]*$/, "Solo se permiten letras, números y espacios"),
    phone: Yup.string()
      .max(15, "El teléfono no puede tener más de 15 caracteres")
      .required("El teléfono es obligatorio")
      .matches(/^[0-9]*$/, "Solo se permiten números"),
    descripcion: Yup.string()
      .max(90, "La descripción no puede tener más de 90 caracteres")
      .required("La descripción es obligatoria"),
    estado: Yup.string()
      .max(20, "El estado no puede tener más de 20 caracteres")
      .required("El estado es obligatorio"),
    especialidad: Yup.string().max(30, "La especialidad no puede tener más de 30 caracteres"),
    zona: Yup.string().max(30, "La zona no puede tener más de 30 caracteres"),
    max_sol_activas: Yup.number()
      .min(1, "Mínimo 1 solicitud activa")
      .max(50, "Máximo 50 solicitudes activas")
      .required("El máximo de solicitudes activas es obligatorio")
      .typeError("Debe ser un número válido"),
    nivel: Yup.number()
      .min(1, "El nivel mínimo es 1")
      .max(3, "El nivel máximo es 3")
      .required("El nivel es obligatorio")
      .typeError("Debe ser un número válido"),
    score: Yup.number()
      .min(0, "El score mínimo es 0")
      .max(1, "El score máximo es 1")
      .required("El score es obligatorio")
      .typeError("Debe ser un número entre 0 y 1"),
    prioridad: Yup.number()
      .min(1, "La prioridad mínima es 1")
      .max(5, "La prioridad máxima es 5")
      .required("La prioridad es obligatoria")
      .typeError("Debe ser un número válido"),
  });

  const formik = useFormik({
    initialValues: {
      id_bot: idbot,
      nombre: asesorBot?.nombre || "",
      phone: asesorBot?.phone || "",
      descripcion: asesorBot?.descripcion || "",
      especialidad: asesorBot?.especialidad || "",
      zona: asesorBot?.zona || "",
      estado: asesorBot?.estado || "",
      max_sol_activas: asesorBot?.max_sol_activas || 1,
      nivel: asesorBot?.nivel || 1,
      score: asesorBot?.score || 0.1,
      prioridad: asesorBot?.prioridad || 1,
    },
    validationSchema: AsesorSchema,
    onSubmit: async (asesor, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${asesor.phone}`;
        asesor = {
          // id_bot: idbot,
          ...asesor,
          phone: temp_phonePais,
          max_sol_activas: Number(asesor.max_sol_activas),
          nivel: Number(asesor.nivel),
          prioridad: Number(asesor.prioridad),
          score: asesor.score.toString(),
        };
        if (isEditing && asesorBot?.id_asesor) {
          await actualizaAsesor(token, asesorBot.id_asesor, asesor);
          enqueueSnackbar("Gracias, su asesor ha sido actualizado.", { variant: "success" });
        } else {
          await registraAsesor(token, asesor);
          enqueueSnackbar("Gracias, su asesor ha sido registrado.", { variant: "success" });
        }
        resetForm();
        setSelectedCountry("521");
        formik.setFieldValue("score", 0.1);
        formik.setFieldValue("max_sol_activas", 1);
        formik.setFieldValue("nivel", 1);
        formik.setFieldValue("prioridad", 1);
        onClose && onClose();
      } catch (error) {
        console.error("Error al registrar asesor:", error);
        enqueueSnackbar(
          error.message || "Error al registrar el asesor. Por favor, intente nuevamente.",
          {
            variant: "error",
          },
        );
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
  }, [App, isAuthenticated, navigate]);

  const estadosDisponibles = [
    { value: "Disponible", label: "Disponible" },
    { value: "Ocupado", label: "Ocupado" },
    { value: "Pausa", label: "Pausa" },
    { value: "Offline", label: "Desconectado" },
  ];

  const niveles = [
    { value: 1, label: "Nivel 1" },
    { value: 2, label: "Nivel 2" },
    { value: 3, label: "Nivel 3" },
  ];

  const prioridades = [
    { value: 1, label: "1" },
    { value: 2, label: "2" },
    { value: 3, label: "3" },
    { value: 4, label: "4" },
    { value: 5, label: "5" },
  ];

  const { values, errors, touched, handleSubmit, getFieldProps, setFieldValue, isSubmitting } =
    formik;

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };

  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone", temp_phone);
  };

  const handleScoreChange = (e) => {
    const value = e.target.value;
    if (value === "") {
      setFieldValue("score", "");
      return;
    }

    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      if (numValue < 0) {
        setFieldValue("score", 0);
      } else if (numValue > 1) {
        setFieldValue("score", 1);
      } else {
        setFieldValue("score", Math.round(numValue * 10) / 10);
      }
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      <CssBaseline />
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  {/* Información Básica */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      label="Nombre del Asesor *"
                      {...getFieldProps("nombre")}
                      error={Boolean(touched.nombre && errors.nombre)}
                      helperText={touched.nombre && errors.nombre}
                      fullWidth
                    />

                    <TextField
                      select
                      label="Estado *"
                      {...getFieldProps("estado")}
                      error={Boolean(touched.estado && errors.estado)}
                      helperText={touched.estado && errors.estado}
                      fullWidth
                    >
                      {estadosDisponibles.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <CountryPhoneInput
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      phone={values.phone}
                      onPhoneChange={handleChangePhone}
                      error={Boolean(touched.phone && errors.phone)}
                      helperText={touched.phone && errors.phone}
                      fullWidth
                    />

                    <TextField
                      label="Especialidad"
                      {...getFieldProps("especialidad")}
                      error={Boolean(touched.especialidad && errors.especialidad)}
                      helperText={touched.especialidad && errors.especialidad}
                      fullWidth
                    />
                  </Stack>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      label="Zona"
                      {...getFieldProps("zona")}
                      error={Boolean(touched.zona && errors.zona)}
                      helperText={touched.zona && errors.zona}
                      fullWidth
                    />

                    <TextField
                      select
                      label="Nivel *"
                      {...getFieldProps("nivel")}
                      error={Boolean(touched.nivel && errors.nivel)}
                      helperText={touched.nivel && errors.nivel}
                      fullWidth
                    >
                      {niveles.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  <TextField
                    label="Descripción *"
                    {...getFieldProps("descripcion")}
                    error={Boolean(touched.descripcion && errors.descripcion)}
                    helperText={touched.descripcion && errors.descripcion}
                    multiline
                    rows={3}
                    fullWidth
                  />

                  {/* Configuración Avanzada */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      label="Máx. Solicitudes Activas *"
                      type="number"
                      {...getFieldProps("max_sol_activas")}
                      error={Boolean(touched.max_sol_activas && errors.max_sol_activas)}
                      helperText={touched.max_sol_activas && errors.max_sol_activas}
                      fullWidth
                    />

                    <TextField
                      label="Score (0-1) *"
                      type="number"
                      {...getFieldProps("score")}
                      onChange={handleScoreChange}
                      error={Boolean(touched.score && errors.score)}
                      helperText={touched.score && errors.score}
                      fullWidth
                      InputProps={{
                        inputProps: {
                          min: 0,
                          max: 1,
                          step: 0.1,
                        },
                      }}
                    />

                    <TextField
                      select
                      label="Prioridad de Asignación *"
                      {...getFieldProps("prioridad")}
                      error={Boolean(touched.prioridad && errors.prioridad)}
                      helperText={touched.prioridad && errors.prioridad}
                      fullWidth
                    >
                      {prioridades.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  {/* Botón Insertar Información */}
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
          </Grid>
        </Form>
      </FormikProvider>
    </Box>
  );
}
