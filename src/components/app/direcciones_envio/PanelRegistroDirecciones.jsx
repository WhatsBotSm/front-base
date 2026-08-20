import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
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
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useDirecciones } from "@/contexts/DireccionesEnvioContext.jsx";
import { usePersonas } from "@/contexts/PersonasContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

// Estilos texto boton blanco

// Formato del numero para el input de valor
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// Complementa lo de arriba
const parseNumber = (str) => {
  return parseFloat(str.replace(/,/g, "")) || 0;
};

export default function PanelRegistroDirecciones() {
  const { saveDireccion } = useDirecciones();
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;

  const { getListaPersona, listaPersonas } = usePersonas();

  // Estado local para manejar intentos de carga y valores de campo
  const [intentos, setIntentos] = useState(0);
  const [valueG, setValue] = useState();
  const [inputValuePers, setInputValuePers] = useState("");
  // Hook para mostrar notificaciones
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

  const InsertarDIreccionesSchema = Yup.object().shape({
    id_persona: Yup.number().required("El ID de persona es necesario"),
    nombre: Yup.string()
      .max(40, "El nombre debe tener como máximo 40 caracteres")
      .required("El nombre es necesario"),
    descripcion: Yup.string().max(80, "La descripción debe tener como máximo 80 caracteres"),
    num_contacto: Yup.string()
      .matches(/^\d{10,14}$/, "El número de contacto debe ser de entre 10 y 12 dígitos")
      .required("El número de contacto es necesario"),
    calle: Yup.string()
      .max(80, "La calle debe tener como máximo 80 caracteres")
      .required("La calle es necesaria"),
    num_int: Yup.string()
      .max(5, "El número interior debe tener como máximo 5 caracteres")
      .required("El número interior es necesario"),
    num_ext: Yup.string()
      .max(5, "El número exterior debe tener como máximo 5 caracteres")
      .required("El número exterior es necesario"),
    colonia: Yup.string()
      .max(60, "La colonia debe tener como máximo 60 caracteres")
      .required("La colonia es necesaria"),
    municipio: Yup.string()
      .max(60, "El municipio debe tener como máximo 60 caracteres")
      .required("El municipio es necesario"),
    estado: Yup.string()
      .max(60, "El estado debe tener como máximo 60 caracteres")
      .required("El estado es necesario"),
    pais: Yup.string()
      .max(60, "El país debe tener como máximo 60 caracteres")
      .required("El país es necesario"),
    c_p: Yup.string()
      .matches(/^\d{5}$/, "El código postal debe tener 5 dígitos")
      .required("El código postal es necesario")
      .length(5, "El código postal debe tener 5 caracteres"),
  });

  const formik = useFormik({
    initialValues: {
      id_persona: 1,
      nombre: "",
      descripcion: "",
      num_contacto: "",
      calle: "",
      num_int: "",
      num_ext: "",
      colonia: "",
      municipio: "",
      estado: "",
      pais: "",
      c_p: "",
    },
    validationSchema: InsertarDIreccionesSchema,
    onSubmit: async (direccion, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${direccion.num_contacto}`;

        direccion = {
          ...direccion,
          num_contacto: temp_phonePais,
        };

        saveDireccion(token, direccion);
        enqueueSnackbar("Gracias, su dirección ha sido insertada.", { variant: "success" });
        setInputValuePers("");
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const listaArrPers = Array.from(listaPersonas.values());

  // Desestructuración de valores y funciones de Formik
  const { values, errors, touched, setFieldValue, handleSubmit, getFieldProps, resetForm } = formik;

  const handleChangePers = (event, newInputValue) => {
    setInputValuePers(newInputValue);
  };

  const [selectedCountry, setSelectedCountry] = useState("521");
  const [phone, setPhone] = useState("55");

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("num_contacto", temp_phone);
  };

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            {/* <Grid container spacing={3}> */}
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3.5}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Nombre"
                      {...getFieldProps("nombre")}
                      error={Boolean(touched.nombre && errors.nombre)}
                      helperText={touched.nombre && errors.nombre}
                      inputProps={{ maxLength: 40 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("nombre", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("nombre", formattedValue);
                      }}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <CountryPhoneInput
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      phone={values.num_contacto}
                      onPhoneChange={handleChangePhone}
                      error={Boolean(touched.num_contacto && errors.num_contacto)}
                      helperText={touched.num_contacto && errors.num_contacto}
                    />
                    <TextField
                      fullWidth
                      label="* Persona"
                      {...getFieldProps("id_persona")}
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                      }}
                      onBlur={(e) => {
                        const numericValue = parseInt(e.target.value, 10) || 0;
                        formik.setFieldValue("id_persona", numericValue);
                      }}
                      error={Boolean(touched.id_persona && errors.id_persona)}
                      helperText={touched.id_persona && errors.id_persona}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Descripción"
                      multiline
                      rows={4}
                      {...getFieldProps("descripcion")}
                      error={Boolean(touched.descripcion && errors.descripcion)}
                      helperText={touched.descripcion && errors.descripcion}
                      inputProps={{ maxLength: 80 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("descripcion", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("descripcion", formattedValue);
                      }}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Calle"
                      multiline
                      {...getFieldProps("calle")}
                      error={Boolean(touched.calle && errors.calle)}
                      helperText={touched.calle && errors.calle}
                      inputProps={{ maxLength: 80 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("calle", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("calle", formattedValue);
                      }}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Num. Int."
                      multiline
                      {...getFieldProps("num_int")}
                      error={Boolean(touched.num_int && errors.num_int)}
                      helperText={touched.num_int && errors.num_int}
                      inputProps={{ maxLength: 5 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("num_int", "");
                          return;
                        }
                        const formattedValue = inputValue.toUpperCase();
                        formik.setFieldValue("num_int", formattedValue);
                      }}
                    />
                    <TextField
                      fullWidth
                      label="* Num. Ext."
                      multiline
                      {...getFieldProps("num_ext")}
                      error={Boolean(touched.num_ext && errors.num_ext)}
                      helperText={touched.num_ext && errors.num_ext}
                      inputProps={{ maxLength: 5 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("num_ext", "");
                          return;
                        }
                        const formattedValue = inputValue.toUpperCase();
                        formik.setFieldValue("num_ext", formattedValue);
                      }}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* Colonia"
                      multiline
                      {...getFieldProps("colonia")}
                      error={Boolean(touched.colonia && errors.colonia)}
                      helperText={touched.colonia && errors.colonia}
                      inputProps={{ maxLength: 60 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("colonia", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("colonia", formattedValue);
                      }}
                    />
                    <TextField
                      fullWidth
                      label="* Municipio"
                      multiline
                      {...getFieldProps("municipio")}
                      error={Boolean(touched.municipio && errors.municipio)}
                      helperText={touched.municipio && errors.municipio}
                      inputProps={{ maxLength: 60 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("municipio", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("municipio", formattedValue);
                      }}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="* País"
                      multiline
                      {...getFieldProps("pais")}
                      error={Boolean(touched.pais && errors.pais)}
                      helperText={touched.pais && errors.pais}
                      inputProps={{ maxLength: 60 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("pais", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("pais", formattedValue);
                      }}
                    />
                    <TextField
                      fullWidth
                      label="* Estado "
                      multiline
                      {...getFieldProps("estado")}
                      error={Boolean(touched.estado && errors.estado)}
                      helperText={touched.estado && errors.estado}
                      inputProps={{ maxLength: 60 }}
                      onChange={(e) => {
                        const inputValue = e.target.value;

                        if (inputValue === "") {
                          formik.setFieldValue("estado", "");
                          return;
                        }
                        const formattedValue =
                          inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                        formik.setFieldValue("estado", formattedValue);
                      }}
                    />
                    <TextField
                      fullWidth
                      label="* Código Postal"
                      multiline
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                      }}
                      inputProps={{ maxLength: 5 }}
                      {...getFieldProps("c_p")}
                      error={Boolean(touched.c_p && errors.c_p)}
                      helperText={touched.c_p && errors.c_p}
                    />
                  </Stack>
                </Stack>
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                  <IconButton type="submit" disabled={formik.isSubmitting}>
                    <GuardarIcon width="48" height="48" />
                  </IconButton>
                </Box>
              </Card>
            </Grid>
            {/* </Grid> */}
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
