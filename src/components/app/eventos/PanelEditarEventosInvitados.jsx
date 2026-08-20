import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import { useEventos } from "@/contexts/EventosContext.jsx";
import { useInvitados } from "@/contexts/InvitadosContext.jsx";
import useFirestore from "@/hooks/firestore";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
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

export default function PanelEditarInvitados({ onClose, invitado, isEditing = true }) {
  // Esquema de validación con Yup
  const updateInvitadoSchema = Yup.object().shape({
    id_persona: Yup.number().required("La persona es necesaria"),
    id_evento: Yup.number().required("El evento es necesario"),
    asistencia: Yup.string()
      .required("La asistencia es necesaria")
      .max(50, "La asistencia no puede tener más de 50 caracteres"),
    phone: Yup.string()
      .matches(/^\+?[1-9]\d{1,9}$/, "Ingrese un número de teléfono válido")
      .required("El número de teléfono es obligatorio"),
  });

  const { App, token, configCollections } = useApp();
  const navigate = useNavigate();
  const { updInvitado } = useInvitados();
  const { enqueueSnackbar } = useSnackbar();
  const [inputValueEven, setInputValueEven] = useState("");
  const { eventos } = configCollections;
  const { updListaEventos } = useEventos();

  const isAuthenticated = useIsAuthenticated();
  const collectionEventos = useMemo(
    () => ({
      ...eventos,
      updateContext: updListaEventos,
    }),
    [eventos, updListaEventos],
  );
  const { rowsMap: listaEventos } = useFirestore(collectionEventos);

  let phoneS = invitado?.phone || "";
  let phone = phoneS.slice(-10);
  let areaCode = phoneS.slice(0, -10);

  const [selectedCountry, setSelectedCountry] = useState(areaCode);

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone", temp_phone);
  };

  // Hook useFormik para manejar el estado del formulario
  const formik = useFormik({
    initialValues: {
      id_persona: invitado?.id_persona,
      id_evento: invitado?.id_evento,
      asistencia: invitado?.asistencia,
      phone: phone || "",
      estatus: invitado?.estatus || "invitado",
    },
    validationSchema: updateInvitadoSchema,
    onSubmit: async (valuesForm, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${valuesForm.phone}`;

        valuesForm = {
          ...valuesForm,
          phone: temp_phonePais,
          asistencia: invitado?.asistencia,
        };
        let invi_id = valuesForm.id_evento;

        updInvitado(token, invi_id, valuesForm);
        enqueueSnackbar("Gracias, se actualizo su información de invitado.", {
          variant: "success",
          style: { backgroundColor: blue[300], color: "white" },
        });
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el invitado " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const { values, errors, touched, handleSubmit, getFieldProps, setFieldValue } = formik;

  const listaArrEven = Array.from(listaEventos.values());

  useEffect(() => {
    if (!inputValueEven && invitado && listaArrEven.length > 0) {
      const foundEvent = listaArrEven.find((e) => e.id_evento === invitado.id_evento);
      setInputValueEven(foundEvent?.titulo || "");
    }
    if (!isAuthenticated() && !App) {
      navigate("/auth/login");
    } else if (location.pathname === "/") {
      navigate("/panel");
    }
  }, [invitado, listaArrEven, inputValueEven, isAuthenticated, App, navigate]);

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
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Actualizar Invitado
                    </Typography>
                  </Box>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <TextField
                      fullWidth
                      disabled={true}
                      label="* Persona"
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
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <CountryPhoneInput
                      disabled={true}
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      phone={values.phone}
                      onPhoneChange={handleChangePhone}
                      error={Boolean(touched.phone && errors.phone)}
                      helperText={touched.phone && errors.phone}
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
            {/* </Grid> */}
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
