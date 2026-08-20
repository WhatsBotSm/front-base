import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import { useEventos } from "@/contexts/EventosContext.jsx";
import { useInvitados } from "@/contexts/InvitadosContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import { Box, Grid, Card, Stack, IconButton, Typography, CssBaseline } from "@mui/material";
import { blue } from "@mui/material/colors";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function PanelEditarInvitados({ onClose, invitado, isEditing = true }) {
  // Esquema de validación con Yup
  const updateInvitadoSchema = Yup.object().shape({
    id_evento: Yup.number().required("El evento es necesario"),
    asistencia: Yup.string()
      .required("La asistencia es necesaria")
      .max(50, "La asistencia no puede tener más de 50 caracteres"),
    phone: Yup.string()
      .matches(/^\+?[1-9]\d{1,9}$/, "Ingrese un número de teléfono válido")
      .required("El número de teléfono es obligatorio"),
  });

  const { App, token, configCollections } = useApp();
  const isAuthenticated = useIsAuthenticated();

  const { saveInvitado } = useInvitados();
  const { enqueueSnackbar } = useSnackbar();
  const [inputValueEven, setInputValueEven] = useState("");
  const navigate = useNavigate();

  const { eventos } = configCollections;

  const { updListaEventos } = useEventos();

  const collectionEventos = useMemo(
    () => ({
      ...eventos,
      updateContext: updListaEventos,
    }),
    [updListaEventos, eventos],
  );
  const { rowsMap: listaEventos } = useFirestore(collectionEventos);

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone", temp_phone);
  };

  const [selectedCountry, setSelectedCountry] = useState("521");

  // Hook useFormik para manejar el estado del formulario
  const formik = useFormik({
    initialValues: {
      id_evento: invitado?.id_evento,
      asistencia: false,
      phone: "",
      estatus: "invitado",
    },
    validationSchema: updateInvitadoSchema,
    onSubmit: async (valuesForm, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${valuesForm.phone}`;

        valuesForm = {
          ...valuesForm,
          asistencia: valuesForm.asistencia === "true",
          phone: temp_phonePais,
        };

        saveInvitado(token, valuesForm);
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
  const { values, errors, touched, handleSubmit, setFieldValue } = formik;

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
  }, [App, inputValueEven, isAuthenticated, navigate, invitado, listaArrEven]);

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3.5}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Agregar Invitado
                    </Typography>
                  </Box>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}></Stack>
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
