import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { usePersonas } from "@/contexts/PersonasContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  Button,
  Box,
  Grid,
  Stack,
  TextField,
  IconButton,
  Typography,
  CssBaseline,
} from "@mui/material";
import { blue } from "@mui/material/colors";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

export default function PanelEditarPersonas({ onClose, persona, isEditing = true }) {
  // Esquema de validación con Yup
  const updatePersonaSchema = Yup.object().shape({
    nombre: Yup.string()
      .max(40, "El nombre no puede tener más de 40 caracteres")
      .required("El nombre es obligatorio"),
    apaterno: Yup.string()
      .max(40, "El apellido paterno no puede tener más de 40 caracteres")
      .required("El apellido paterno es obligatorio"),
    amaterno: Yup.string()
      .max(40, "El apellido materno no puede tener más de 40 caracteres")
      .required("El apellido materno es obligatorio"),
    status: Yup.boolean().required("El estado es obligatorio"),
    phone: Yup.string()
      .matches(/^\+?[1-9]\d{1,14}$/, "Ingrese un número de teléfono válido")
      .max(15, "El número de teléfono no puede tener más de 15 caracteres")
      .required("El teléfono es obligatorio"),
    correo: Yup.string()
      .email("Ingrese un correo electrónico válido")
      .max(80, "El correo no puede tener más de 80 caracteres")
      .required("El correo es obligatorio"),
  });

  const status = [
    { code: true, label: "Activa" },
    { code: false, label: "Inactiva" },
  ];
  const { App, token } = useApp();

  const { updPersona, listaPersonas } = usePersonas();
  const { enqueueSnackbar } = useSnackbar();
  const [intentos, setIntentos] = useState(0);

  const listaArrPers = Array.from(listaPersonas.values());

  let phoneC = persona?.phone || "";
  let phone = phoneC.slice(-10);
  let areaCode = phoneC.slice(0, -10);

  const [selectedCountry, setSelectedCountry] = useState(areaCode || "521");

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone", temp_phone);
  };

  // Hook useFormik para manejar el estado del formulario
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_persona: persona?.id_persona,
      nombre: persona?.nombre || "",
      apaterno: persona?.apaterno || "",
      amaterno: persona?.amaterno || "",
      status: persona?.status || "",
      phone: persona?.phone || "",
      correo: persona?.correo || "",
    },
    validationSchema: updatePersonaSchema,
    onSubmit: async (valuesForm, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${valuesForm.phone}`;
        let idbot = App?.idbot || 0;

        valuesForm = {
          ...valuesForm,
          phone: temp_phonePais,
          status: valuesForm.status === "true",
        };

        let pers_id = valuesForm.id_persona;

        updPersona(token, pers_id, valuesForm);
        resetForm();
        setSelectedCountry("521");
        enqueueSnackbar("Gracias, Se Actualizo su información de persona.", {
          variant: "success",
          style: { backgroundColor: blue[300], color: "white" },
        });
        // onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al Actualizar la persona " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const {
    values,
    errors,
    touched,
    setValues,
    setFieldValue,
    handleSubmit,
    getFieldProps,
    isSubmitting,
  } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12}>
                <Stack spacing={3.5}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Actualizar Persona Provisional
                    </Typography>
                  </Box>
                  <Stack spacing={3}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <TextField
                        fullWidth
                        label="* ID Persona"
                        {...getFieldProps("id_persona")}
                        onInput={(e) => {
                          e.target.value = e.target.value.replace(/[^0-9]/g, "");
                        }}
                        //   sx={{ width: 250 }}
                        onBlur={(e) => {
                          const numericValue = parseInt(e.target.value, 10) || 0;
                          formik.setFieldValue("id_persona", numericValue);
                        }}
                        error={Boolean(touched.id_persona && errors.id_persona)}
                        helperText={touched.id_persona && errors.id_persona}
                      />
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
                    </Stack>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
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
                      <TextField
                        select
                        fullWidth
                        label="* Estatus"
                        SelectProps={{
                          native: true,
                        }}
                        {...getFieldProps("status")}
                        error={Boolean(touched.status && errors.status)}
                        helperText={touched.status && errors.status}
                      >
                        <option value="" />
                        {status.map((option) => (
                          <option key={option.code} value={option.code}>
                            {option.label}
                          </option>
                        ))}
                      </TextField>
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
                </Stack>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
