import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { Box, Grid, Card, Stack, TextField, IconButton, CssBaseline } from "@mui/material";

import "dayjs/locale/es";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import { useNavigate } from "react-router-dom";
import { usePersonas } from "@/contexts/PersonasContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

export default function PanelRegistroPersonas() {
  // Acceso a funciones y datos de contextos
  const { savePersona } = usePersonas();
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;

  const [intentos, setIntentos] = useState(0);
  const [valueG, setValue] = useState();

  // Hook para mostrar notificaciones
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  // Validación del formulario usando Yup
  const InsertarPersonaSchema = Yup.object().shape({
    nombre: Yup.string()
      .max(40, "El nombre no puede tener más de 40 caracteres")
      .required("El nombre es obligatorio"),
    apaterno: Yup.string()
      .max(40, "El apellido paterno no puede tener más de 40 caracteres")
      .required("El apellido paterno es obligatorio"),
    amaterno: Yup.string()
      .max(40, "El apellido materno no puede tener más de 40 caracteres")
      .required("El apellido materno es obligatorio"),
    phone: Yup.string()
      .matches(/^\+?[1-9]\d{1,9}$/, "Ingrese un número de teléfono válido")
      .length(10, "El número de teléfono debe tener 10 caracteres")
      .required("El número de teléfono es obligatorio"),
    correo: Yup.string()
      .email("Ingrese un correo electrónico válido")
      .max(80, "El correo no puede tener más de 80 caracteres")
      .required("El correo es obligatorio"),
  });

  // Inicialización del formulario con Formik
  const formik = useFormik({
    initialValues: {
      nombre: "",
      apaterno: "",
      amaterno: "",
      status: false,
      phone: "",
      correo: "",
    },
    validationSchema: InsertarPersonaSchema,
    onSubmit: async (persona, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${persona.phone}`;
        persona = {
          ...persona,
          phone: temp_phonePais,
        };
        savePersona(token, persona);
        enqueueSnackbar("Gracias, su persona ha sido insertada.", { variant: "success" });
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Desestructuración de valores y funciones de Formik
  const {
    values,
    errors,
    touched,
    isSubmitting,
    setFieldValue,
    handleSubmit,
    getFieldProps,
    resetForm,
  } = formik;

  const [selectedCountry, setSelectedCountry] = useState("521");
  const [phone, setPhone] = useState("55");

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    const temp_phone = e.target.value.replace(/[^0-9]/g, "");
    setPhone(temp_phone);
    setFieldValue("phone", temp_phone);
  };

  //inicio de la vista con sus campos necesarios
  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Nombre(s)"
                      {...getFieldProps("nombre")}
                      error={Boolean(touched.nombre && errors.nombre)}
                      helperText={touched.nombre && errors.nombre}
                    />
                    <TextField
                      fullWidth
                      label="* Apellido Paterno"
                      {...getFieldProps("apaterno")}
                      error={Boolean(touched.apaterno && errors.apaterno)}
                      helperText={touched.apaterno && errors.apaterno}
                    />
                    <TextField
                      fullWidth
                      label="* Apellido Materno"
                      {...getFieldProps("amaterno")}
                      error={Boolean(touched.amaterno && errors.amaterno)}
                      helperText={touched.amaterno && errors.amaterno}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <CountryPhoneInput
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      phone={values.phone}
                      onPhoneChange={handleChangePhone}
                      error={Boolean(touched.phone && errors.phone)}
                      helperText={touched.phone && errors.phone}
                    />
                    <TextField
                      fullWidth
                      label="* Correo Electrónico"
                      {...getFieldProps("correo")}
                      type="email"
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^a-zA-Z0-9@._-]/g, "");
                      }}
                      error={Boolean(touched.correo && errors.correo)}
                      helperText={touched.correo && errors.correo}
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
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
