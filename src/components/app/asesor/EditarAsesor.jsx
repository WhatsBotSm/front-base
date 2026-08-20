import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useApp } from "@/contexts/AppContext.jsx";
import { useAsesor } from "@/contexts/AsesorContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  IconButton,
  CssBaseline,
  MenuItem,
} from "@mui/material";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

export default function EditarAsesor({ onClose, asesor, isEditing = true }) {
  const { registraAsesor } = useAsesor();
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;

  const { enqueueSnackbar } = useSnackbar();
  const [selectedCountry, setSelectedCountry] = useState("521");

  const updateAsesorSchema = Yup.object().shape({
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
    prioridad: Yup.number()
      .min(1, "La prioridad mínima es 1")
      .max(5, "La prioridad máxima es 5")
      .required("La prioridad es obligatoria")
      .typeError("Debe ser un número válido"),
  });

  const formik = useFormik({
    initialValues: {
      id_bot: idbot,
      nombre: "",
      phone: "",
      descripcion: "",
      estado: "",
      prioridad: 1,
    },
    validationSchema: updateAsesorSchema,
    onSubmit: async (asesor, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${asesor.phone}`;
        asesor = {
          // id_bot: idbot,
          ...asesor,
          phone: temp_phonePais,
          prioridad: Number(asesor.prioridad),
        };
        await registraAsesor(token, asesor);
        enqueueSnackbar("Gracias, su asesor ha sido registrado.", { variant: "success" });
        resetForm();
        setSelectedCountry("521");
        formik.setFieldValue("prioridad", 1);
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

  const estadosDisponibles = [
    { value: "Disponible", label: "Disponible" },
    { value: "Ocupado", label: "Ocupado" },
    { value: "Pausa", label: "Pausa" },
    { value: "Offline", label: "Desconectado" },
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
    setFieldValue("country", e.target.value);
  };
  const handleChangePhone = (e) => {
    setFieldValue("phone", e.target.value.replace(/[^0-9]/g, ""));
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

                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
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
