import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import { usePagoSusc } from "@/contexts/SuscripcionesContext.jsx";
import { useSuscripciones } from "@/contexts/SuscripcionesContext.jsx";
import {
  Box,
  Card,
  Stack,
  TextField,
  Autocomplete,
  InputAdornment,
  IconButton,
  Typography,
} from "@mui/material";
import { blue } from "@mui/material/colors";
import useFirestore from "@/hooks/firestore.jsx";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import "dayjs/locale/es";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

// Formato del numero para el input de valor
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// Complementa lo de arriba
const parseNumber = (str) => {
  return parseFloat(str.replace(/,/g, "")) || 0;
};

export default function PanelEditarPagoSusc({ pagoSusc, onClose, isEditing = true }) {
  const [inputValueSusc, setInputValueSusc] = useState("");
  const { updPagoSusc } = usePagoSusc();
  const { App, token, configCollections } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const { suscripciones } = configCollections;
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  const { updListaSusc } = useSuscripciones();
  const collectionSuscripciones = useMemo(
    () => ({
      ...suscripciones,
      updateContext: updListaSusc,
    }),
    [updListaSusc, suscripciones],
  );
  const { rowsMap: listaSuscripciones } = useFirestore(collectionSuscripciones);

  const idbot = App?.idbot || 0;

  // Esquema de validación con Yup
  const updatePagoSuscSchema = Yup.object().shape({
    id_suscripcion: Yup.number().required("La suscripción es necesaria"),
    folio: Yup.string()
      .required("El folio es necesario")
      .matches(/^[a-zA-Z0-9-]+$/, "El folio solo puede contener letras, números y guiones"),
    fecha_pago: Yup.date()
      .required("La fecha de pago es necesaria")
      .nullable()
      .transform((value, originalValue) => (originalValue ? dayjs(originalValue).toDate() : null)),
    concepto: Yup.string()
      .required("El concepto es necesario")
      .max(255, "El concepto no puede tener más de 255 caracteres"),
    referencia: Yup.string()
      .required("La referencia es necesaria")
      .nullable()
      .max(100, "La referencia no puede tener más de 100 caracteres"),
    cantidad_pago: Yup.number()
      .required("La cantidad de pago es necesaria")
      .typeError("Ingresa una cantidad de pago valida")
      .min(0, "La cantidad de pago no puede ser negativa"),
    comision: Yup.number()
      .typeError("La comisión debe ser un número")
      .min(0, "La comisión no puede ser negativa")
      .max(100, "La comisión no puede ser mayor a 100"),
  });

  const handleChangeSuscripcion = (event, newInputValue) => {
    event ? setInputValueSusc(newInputValue) : "";
  };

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

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_pago_suscr: pagoSusc?.id_pago_suscr || "",
      id_suscripcion: pagoSusc?.id_suscripcion_bot || "",
      folio: pagoSusc?.folio || "",
      fecha_pago: pagoSusc?.fecha_pago || "",
      concepto: pagoSusc?.concepto || "",
      referencia: pagoSusc?.referencia || "",
      cantidad_pago: pagoSusc?.cantidad_pago || 0,
      comision: pagoSusc?.comision || 0,
    },
    validationSchema: updatePagoSuscSchema,
    onSubmit: async (valuesForm, { setErrors, setSubmitting, resetForm }) => {
      try {
        valuesForm = {
          idbot: idbot,
          ...valuesForm,
          id_suscripcion_bot: Number(values.id_suscripcion),
          comision: Number(values.comision),
          cantidad_pago: Number(values.cantidad_pago),
          id_pago_suscr: Number(values.id_pago_suscr),
        };

        let pagoSusc_id = Number(valuesForm.id_pago_suscr);

        await updPagoSusc(token, pagoSusc_id, valuesForm);
        enqueueSnackbar("Gracias,Se Actualizo su información de pago.", {
          variant: "success",
          style: { backgroundColor: blue[300], color: "white" },
        });
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al Actualizar el pago " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps } = formik;

  const listaArrSusc = Array.from(listaSuscripciones.values()).map((e) => ({
    ...e,
    id_suscripcion: e.id_suscripcion.toString(),
  }));
  useEffect(() => {
    if (!inputValueSusc && pagoSusc && listaArrSusc.length > 0) {
      const found = listaArrSusc.find((e) => e.id_suscripcion == pagoSusc?.id_suscripcion_bot);
      setInputValueSusc(found?.id_suscripcion || "");
    }
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [pagoSusc, listaArrSusc]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          {/* <Grid container spacing={3}> */}
          {/* <Grid item xs={12} md={8}> */}
          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="h4" component="h2" gutterBottom>
                  Actualizar Pago
                </Typography>
              </Box>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                <Autocomplete
                  id="controllable-states-demo"
                  fullWidth
                  inputValue={inputValueSusc}
                  value={listaArrSusc.find((susc) => susc.id_suscripcion === values.id_suscripcion)}
                  onInputChange={handleChangeSuscripcion}
                  options={listaArrSusc}
                  getOptionLabel={(option) => option.id_suscripcion}
                  onChange={(event, value) =>
                    formik.setFieldValue("id_suscripcion", value?.id_suscripcion)
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="* Suscripción"
                      {...getFieldProps("id_suscripcion")}
                      error={Boolean(touched.id_suscripcion && errors.id_suscripcion)}
                      helperText={touched.id_suscripcion && errors.id_suscripcion}
                    />
                  )}
                />

                <TextField
                  fullWidth
                  label="* Folio"
                  {...getFieldProps("folio")}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z-0-9-]/g, "");
                  }}
                  error={Boolean(touched.folio && errors.folio)}
                  helperText={touched.folio && errors.folio}
                  inputProps={{ maxLength: 10 }}
                  onChange={(e) => {
                    const inputValue = e.target.value;

                    if (inputValue === "") {
                      formik.setFieldValue("folio", "");
                      return;
                    }
                    const formattedValue = inputValue?.toUpperCase();
                    formik.setFieldValue("folio", formattedValue);
                  }}
                />
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                <TextField
                  fullWidth
                  label="* Concepto"
                  {...getFieldProps("concepto")}
                  error={Boolean(touched.concepto && errors.concepto)}
                  helperText={touched.concepto && errors.concepto}
                  inputProps={{ maxLength: 20 }}
                  onChange={(e) => {
                    const inputValue = e.target.value;

                    if (inputValue === "") {
                      formik.setFieldValue("concepto", "");
                      return;
                    }
                    const formattedValue = inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
                    formik.setFieldValue("concepto", formattedValue);
                  }}
                />
                <TextField
                  fullWidth
                  label="* Referencia"
                  {...getFieldProps("referencia")}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^a-zA-Z-0-9\s]/g, "");
                  }}
                  error={Boolean(touched.referencia && errors.referencia)}
                  helperText={touched.referencia && errors.referencia}
                  inputProps={{ maxLength: 15 }}
                  onChange={(e) => {
                    const inputValue = e.target.value;

                    if (inputValue === "") {
                      formik.setFieldValue("referencia", "");
                      return;
                    }
                    const formattedValue = inputValue?.toUpperCase();
                    formik.setFieldValue("referencia", formattedValue);
                  }}
                />
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                <DatePicker
                  label="* Fecha de Pago"
                  value={dayjs(values.fecha_pago)}
                  onChange={(newValue) => {
                    formik.setFieldValue(
                      "fecha_pago",
                      newValue ? newValue.format("YYYY-MM-DD") : null,
                    );
                  }}
                  minDate={dayjs()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(touched.fecha_pago && errors.fecha_pago),
                      helperText: touched.fecha_pago && errors.fecha_pago,
                    },
                    day: {
                      sx: {
                        ['&[data-mui-date="true"] .Mui-selected']: {
                          backgroundColor: "blue",
                        },
                        ":not(.Mui-selected)": {
                          backgroundColor: "#fff",
                          borderColor: "#37a380",
                        },
                        "&.MuiPickersDay-root.Mui-selected": {
                          color: "#fff",
                          backgroundColor: "#38C697",
                          borderColor: "#37a380",
                          ":hover": {
                            color: "#fff",
                            backgroundColor: "#38C697",
                            borderColor: "#37a380",
                          },
                        },
                        ":hover": {
                          color: "#fff",
                          backgroundColor: "#38C697",
                          borderColor: "#37a380",
                        },
                      },
                    },
                  }}
                />
                <TextField
                  fullWidth
                  label="* Cantidad"
                  value={values.cantidad_pago}
                  onChange={handleValueChange}
                  onBlur={formik.handleBlur}
                  name="cantidad"
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^0-9.]/g, "");

                    const value = e.target.value;
                    const decimalIndex = value.indexOf(".");

                    if (decimalIndex !== -1) {
                      const integerPart = value.substring(0, decimalIndex);
                      const decimalPart = value.substring(decimalIndex + 1, decimalIndex + 3);
                      e.target.value = `${integerPart}.${decimalPart}`;
                    }

                    const parts = e.target.value.split(".");
                    if (parts[0].length > 8) {
                      e.target.value = parts[0].slice(0, 8) + (parts[1] ? "." + parts[1] : "");
                    }
                  }}
                  inputProps={{ maxLength: 11 }}
                  {...getFieldProps("cantidad_pago")}
                  error={Boolean(touched.cantidad_pago && errors.cantidad_pago)}
                  helperText={
                    (touched.cantidad_pago && (errors.cantidad_pago || errors.cantidad_pago)) || ""
                  }
                  InputProps={{
                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  }}
                />

                <TextField
                  fullWidth
                  label="Comisión"
                  value={values.comision}
                  onChange={handleValueChange}
                  onBlur={formik.handleBlur}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/[^0-9]/g, "");
                  }}
                  inputProps={{ maxLength: 3 }}
                  {...getFieldProps("comision")}
                  error={Boolean(touched.comision && (errors.comision || errors.comision))}
                  helperText={(touched.comision && (errors.comision || errors.comision)) || ""}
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
          {/* </Grid> */}
          {/* </Grid>  */}
        </Form>
      </FormikProvider>
    </LocalizationProvider>
  );
}
