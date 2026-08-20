import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext.jsx";
import { useIsAuthenticated } from "react-auth-kit";
import { useEventos } from "@/contexts/EventosContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import useFirestore from "@/hooks/firestore";
import { useTipoEvento } from "@/contexts/TipoEventoContext.jsx";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Autocomplete,
  IconButton,
  Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { blue } from "@mui/material/colors";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function PanelEditarEventos({ onClose, evento, isEditing = true }) {
  const updateEventoSchema = Yup.object().shape({
    id_tipo_evento: Yup.number()
      .required("Debe seleccionar un tipo de evento")
      .min(1, "Debe seleccionar un tipo de evento")
      .typeError("Debe seleccionar un tipo de evento"),
    idusuario: Yup.number().required("El usuario es necesario"),
    titulo: Yup.string()
      .required("El título es necesario")
      .max(40, "El título no puede tener más de 80 caracteres"),
    descripcion: Yup.string()
      .required("La descripción es necesaria")
      .max(200, "La descripción no puede tener más de 100 caracteres"),
    ubicacion: Yup.string()
      .required("La ubicación es necesaria")
      .max(40, "La ubicación no puede tener más de 40 caracteres"),
    fecha_inicio_evento: Yup.date()
      .required("La fecha de inicio del evento es necesaria")
      .nullable()
      .transform((originalValue) => (originalValue ? dayjs(originalValue).toDate() : null)),
    fecha_fin_evento: Yup.date()
      .required("La fecha de fin del evento es necesaria")
      .nullable()
      .transform((originalValue) => (originalValue ? dayjs(originalValue).toDate() : null)),
    hora_fin_evento: Yup.string()
      .required("La hora de fin del evento es necesaria")
      .matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "La hora de fin debe estar en formato HH:mm")
      .test(
        "hora-fin-mayor",
        "La hora de término no puede ser menor a la hora de inicio cuando el evento es el mismo día",
        function (value) {
          const { fecha_inicio_evento, fecha_fin_evento, hora_inicio_evento } = this.parent;
          if (isSameDay(fecha_inicio_evento, fecha_fin_evento)) {
            const horaInicio = dayjs(`2000-01-01 ${hora_inicio_evento}`);
            const horaFin = dayjs(`2000-01-01 ${value}`);
            return horaFin.isAfter(horaInicio);
          }
          return true;
        },
      ),
    hora_inicio_evento: Yup.string()
      .required("La hora de inicio del evento es necesaria")
      .matches(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "La hora de inicio debe estar en formato HH:mm"),
    link_event: Yup.string()
      .required("El enlace del evento es necesario")
      .max(40, "El link no puede tener más de 50 caracteres"),
    uuidgl: Yup.string()
      .required("El uuidgl del evento es necesario")
      .max(40, "El uuidgl no puede tener más de 80 caracteres"),
    periodicidad: Yup.string().test(
      "periodicidad-required",
      "Debe seleccionar al menos un día cuando el evento dura múltiples días",
      function (value) {
        const { fecha_inicio_evento, fecha_fin_evento } = this.parent;
        if (!isSameDay(fecha_inicio_evento, fecha_fin_evento)) {
          return value && value.length > 0;
        }
        return true;
      },
    ),
    status: Yup.string()
      .required("El estatus del evento es necesario")
      .max(15, "El estatus no puede tener más de 15 caracteres"),
  });

  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const { tipos_evento, productos, paquetes, categorias_prod } = configCollections;

  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const [buttonDisabled, setButtonDisabled] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const [inputValueProd, setInputValueProd] = useState("");
  const [inputValuePaqu, setInputValuePaqu] = useState("");
  const [inputValueEven, setInputValueEven] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [isCategorySelected, setIsCategorySelected] = useState(false);

  const { updListaCat, updListaProd } = useProducto();
  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  const { rowsMap: categorias } = useFirestore(collectionCatProd);

  const { updListaPaqu } = usePaquete();
  const collectionPaqu = useMemo(
    () => ({
      ...paquetes,
      updateContext: updListaPaqu,
    }),
    [updListaPaqu, paquetes],
  );
  const { rowsMap: listaPaquete } = useFirestore(collectionPaqu);

  const { updListaTipo } = useTipoEvento();
  const collectionTipoEv = useMemo(
    () => ({
      ...tipos_evento,
      updateContext: updListaTipo,
    }),
    [updListaTipo, tipos_evento],
  );
  const { rowsMap: listaTipos } = useFirestore(collectionTipoEv);

  const { updEvento } = useEventos();

  const handleChangeProd = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue || "") : "";
  };

  const handleChangePaqu = (event, newInputValue) => {
    event ? setInputValuePaqu(newInputValue || "") : "";
  };

  const handleChangeEven = (event, newInputValue) => {
    event ? setInputValueEven(newInputValue || "") : "";
  };

  const handleCategoryChange = (event, value, newInputValue) => {
    formik.setFieldValue("id_cat_prod", value?.id_cat_prod);
    if (value) {
      setIsCategorySelected(true);
      setInputValueProd("");
    } else {
      setIsCategorySelected(false);
      setInputValueProd("");
    }
  };

  const formik = useFormik({
    initialValues: {
      id_evento: evento?.id_evento || 0,
      id_tipo_evento: evento?.id_tipo_evento || 0,
      id_producto: evento?.id_producto || 0,
      id_paquete: evento?.id_paquete || 0,
      idusuario: evento?.idusuario || 0,
      uuidgl: evento?.uuidgl || "",
      titulo: evento?.titulo || "",
      descripcion: evento?.descripcion || "",
      status: evento?.status || "",
      ubicacion: evento?.ubicacion || "",
      fecha_inicio_evento: evento?.fecha_inicio_evento || "",
      fecha_fin_evento: evento?.fecha_fin_evento || "",
      periodicidad: evento?.periodicidad || "",
      hora_inicio_evento: evento?.hora_inicio_evento || "",
      hora_fin_evento: evento?.hora_fin_evento || "",
      link_event: evento?.link_event || "",
    },
    validationSchema: updateEventoSchema,
    onSubmit: async (valuesForm, { setErrors, setSubmitting }) => {
      try {
        setSubmitting(true);
        setButtonDisabled(true);
        const starttime = `${valuesForm.fecha_inicio_evento} ${valuesForm.hora_inicio_evento}:00`;
        const endtime = `${valuesForm.fecha_fin_evento} ${valuesForm.hora_fin_evento}:00`;
        let periodicidadConcatenada = Object.keys(selectedDays)
          .filter((day) => selectedDays[day])
          .join("");
        if (isSameDay(valuesForm.fecha_inicio_evento, valuesForm.fecha_fin_evento)) {
          periodicidadConcatenada = getDayInitial(valuesForm.fecha_inicio_evento);
        }
        valuesForm = {
          ...valuesForm,
          starttime,
          endtime,
          periodicidad: periodicidadConcatenada,
          id_evento: Number(evento.id_evento),
        };
        let response = await updEvento(token, valuesForm.id_evento, valuesForm);
        if (response?.codigo == 400) {
          enqueueSnackbar("Error: " + response.mensaje, { variant: "error" });
        } else {
          enqueueSnackbar("Gracias, se actualizó su información de evento.", {
            variant: "success",
            style: { backgroundColor: blue[300], color: "white" },
          });
          onClose();
        }
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el evento: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
        setTimeout(() => {
          setButtonDisabled(false);
        }, 2000);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps } = formik;

  const tipo_status = [
    { code: "Pendiente", label: "Pendiente" },
    { code: "Confirmado", label: "Confirmado" },
    { code: "En Proceso", label: "En Proceso" },
    { code: "Completado", label: "Completado" },
    { code: "Cancelado", label: "Cancelado" },
  ];

  const dynamicRefProductos = useMemo(() => {
    return resolveCollectionPath(productos?.collectionName, {
      idCat: formik.values.id_cat_prod,
    });
  }, [productos?.collectionName, formik.values.id_cat_prod, resolveCollectionPath]);

  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  const { rowsMap: listaProducto } = useFirestore(collectionProd);

  const listaArrProd = Array.from(listaProducto.values());
  const listaArrPaqu = Array.from(listaPaquete.values());
  const listaArrTipos = Array.from(listaTipos.values());
  const listaCat = Array.from(categorias.values());

  useEffect(() => {
    if (!inputValueEven && evento && listaArrTipos.length > 0) {
      const foundEvent = listaArrTipos.find((e) => e.id_tipo_evento === evento.id_tipo_evento);
      setInputValueEven(foundEvent?.tipo_evento || "");
    }
    if (!inputValueProd && evento && listaArrProd.length > 0) {
      const foundProduct = listaArrProd.find((e) => e.id_producto === evento?.id_producto);
      setInputValueProd(foundProduct?.name_prod || "");
    }
    if (!inputValuePaqu && evento && listaArrPaqu.length > 0) {
      const foundPaque = listaArrPaqu.find((e) => e.id_paquete === evento?.id_paquete);
      setInputValuePaqu(foundPaque?.nombre_paquete || "");
    }
    if (evento?.periodicidad && !isInitialized) {
      const days = evento.periodicidad.split("");
      setSelectedDays((prevSelectedDays) =>
        days.reduce((acc, day) => ({ ...acc, [day]: true }), { ...prevSelectedDays }),
      );
      setIsInitialized(true);
    }
    if (!isAuthenticated() && !App) {
      navigate("/auth/login");
    }
  }, [
    evento,
    listaArrTipos,
    listaArrProd,
    listaArrPaqu,
    inputValueEven,
    inputValueProd,
    inputValuePaqu,
    isInitialized,
    isAuthenticated,
    App,
    navigate,
  ]);

  const [selectedDays, setSelectedDays] = useState({
    D: false,
    L: false,
    M: false,
    W: false,
    J: false,
    V: false,
    S: false,
  });

  const handleDayToggle = (day) => {
    const allowedDays = getDaysInRange(values.fecha_inicio_evento, values.fecha_fin_evento);
    if (!allowedDays.has(day)) {
      return;
    }
    setSelectedDays((prevSelectedDays) => {
      const newSelectedDays = {
        ...prevSelectedDays,
        [day]: !prevSelectedDays[day],
      };
      const periodicidadConcatenada = Object.keys(newSelectedDays)
        .filter((d) => newSelectedDays[d])
        .join("");
      formik.setFieldValue("periodicidad", periodicidadConcatenada);
      return newSelectedDays;
    });
  };

  const getDayInitial = (date) => {
    const daysMap = { 0: "D", 1: "L", 2: "M", 3: "W", 4: "J", 5: "V", 6: "S" };
    return daysMap[dayjs(date).day()];
  };

  const daysOfWeek = ["D", "L", "M", "W", "J", "V", "S"];

  const isSameDay = (date1, date2) => dayjs(date1).isSame(dayjs(date2), "day");

  const getDaysInRange = (startDate, endDate) => {
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    const days = new Set();
    let current = start;
    while (current.isBefore(end) || current.isSame(end, "day")) {
      days.add(daysOfWeek[current.day()]);
      current = current.add(1, "day");
    }
    return days;
  };

  useEffect(() => {
    const allowedDays = getDaysInRange(values.fecha_inicio_evento, values.fecha_fin_evento);
    setSelectedDays((prevSelectedDays) => {
      const updatedSelectedDays = { ...prevSelectedDays };
      Object.keys(updatedSelectedDays).forEach((day) => {
        if (!allowedDays.has(day)) {
          updatedSelectedDays[day] = false;
        }
      });
      return updatedSelectedDays;
    });
    const periodicidadConcatenada = Object.keys(selectedDays)
      .filter((day) => selectedDays[day])
      .join("");
    formik.setFieldValue("periodicidad", periodicidadConcatenada);
  }, [values.fecha_inicio_evento, values.fecha_fin_evento]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3.5}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" component="h2" gutterBottom>
                    Actualizar Evento
                  </Typography>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <Autocomplete
                    id="controllable-states-demo"
                    fullWidth
                    inputValue={inputValueEven}
                    onInputChange={handleChangeEven}
                    options={listaArrTipos}
                    getOptionLabel={(option) => option.tipo_evento}
                    isOptionEqualToValue={(option, value) =>
                      option.id_tipo_evento === value.id_tipo_evento
                    }
                    onChange={(event, value) => {
                      formik.setFieldValue("id_tipo_evento", value ? value.id_tipo_evento : "");
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="* Tipo de evento"
                        error={Boolean(touched.id_tipo_evento && errors.id_tipo_evento)}
                        helperText={touched.id_tipo_evento && errors.id_tipo_evento}
                        required
                      />
                    )}
                  />
                  <TextField
                    fullWidth
                    label="* Título"
                    {...getFieldProps("titulo")}
                    error={Boolean(touched.titulo && errors.titulo)}
                    helperText={touched.titulo && errors.titulo}
                    inputProps={{ maxLength: 40 }}
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    fullWidth
                    label="* Ubicación"
                    {...getFieldProps("ubicacion")}
                    error={Boolean(touched.ubicacion && errors.ubicacion)}
                    helperText={touched.ubicacion && errors.ubicacion}
                    inputProps={{ maxLength: 40 }}
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    fullWidth
                    label="* Descripción"
                    multiline
                    rows={6.8}
                    {...getFieldProps("descripcion")}
                    error={Boolean(touched.descripcion && errors.descripcion)}
                    helperText={touched.descripcion && errors.descripcion}
                    inputProps={{ maxLength: 200 }}
                  />
                  <Stack direction={{ xs: "row", sm: "column" }} spacing={{ xs: 3, sm: 1.6 }}>
                    <Autocomplete
                      id="autocomplete-categoria"
                      fullWidth
                      options={listaCat}
                      getOptionLabel={(option) => option?.name_cat || ""}
                      isOptionEqualToValue={(option, value) =>
                        option?.id_cat_prod === value?.id_cat_prod
                      }
                      onChange={handleCategoryChange}
                      sx={{ width: 220 }}
                      value={listaCat.find((cat) => cat.id_cat_prod === values.id_cat_prod) || null}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Categoría de producto"
                          {...getFieldProps("id_cat_prod")}
                          error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                          helperText={touched.id_cat_prod && errors.id_cat_prod}
                        />
                      )}
                    />
                    <Autocomplete
                      id="autocomplete-producto"
                      fullWidth
                      inputValue={inputValueProd}
                      onInputChange={handleChangeProd}
                      options={listaArrProd}
                      getOptionLabel={(option) => option?.name_prod || ""}
                      isOptionEqualToValue={(option, value) =>
                        option?.id_producto === value?.id_producto
                      }
                      onChange={(event, value) =>
                        formik.setFieldValue("id_producto", value?.id_producto)
                      }
                      sx={{ width: 220 }}
                      value={
                        listaArrProd.find((prod) => prod.id_producto === values.id_producto) || null
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Producto"
                          {...getFieldProps("id_producto")}
                          error={Boolean(touched.id_producto && errors.id_producto)}
                          helperText={touched.id_producto && errors.id_producto}
                        />
                      )}
                      disabled={!isCategorySelected}
                    />
                    <Autocomplete
                      options={listaArrPaqu}
                      getOptionLabel={(option) => option.nombre_paquete}
                      isOptionEqualToValue={(option, value) =>
                        option.id_paquete === value.id_paquete
                      }
                      inputValue={inputValuePaqu}
                      onInputChange={handleChangePaqu}
                      onChange={(event, value) => {
                        formik.setFieldValue("id_paquete", value?.id_paquete);
                      }}
                      value={
                        listaArrPaqu.find((paq) => paq.id_paquete === values.id_paquete) || null
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Paquete"
                          error={Boolean(touched.id_paquete && errors.id_paquete)}
                          helperText={touched.id_paquete && errors.id_paquete}
                        />
                      )}
                    />
                  </Stack>
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <DatePicker
                    fullWidth
                    label="* Fecha de Inicio"
                    value={dayjs(values.fecha_inicio_evento)}
                    minDate={dayjs().startOf("day")}
                    onChange={(newValue) => {
                      formik.setFieldValue(
                        "fecha_inicio_evento",
                        newValue ? newValue.format("YYYY-MM-DD") : null,
                      );
                      formik.setFieldValue(
                        "fecha_fin_evento",
                        dayjs(values.fecha_fin_evento).isBefore(newValue)
                          ? newValue.format("YYYY-MM-DD")
                          : values.fecha_fin_evento,
                      );
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(touched.fecha_inicio_evento && errors.fecha_inicio_evento),
                        helperText: touched.fecha_inicio_evento && errors.fecha_inicio_evento,
                      },
                    }}
                  />
                  <DatePicker
                    fullWidth
                    label="* Fecha de Término"
                    value={dayjs(values.fecha_fin_evento)}
                    onChange={(newValue) => {
                      formik.setFieldValue(
                        "fecha_fin_evento",
                        newValue ? newValue.format("YYYY-MM-DD") : null,
                      );
                    }}
                    minDate={dayjs(values.fecha_inicio_evento)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(touched.fecha_fin_evento && errors.fecha_fin_evento),
                        helperText: touched.fecha_fin_evento && errors.fecha_fin_evento,
                      },
                    }}
                  />
                </Stack>
                {!isSameDay(values.fecha_inicio_evento, values.fecha_fin_evento) && (
                  <Stack direction="column" spacing={1.5} alignItems="center">
                    <Typography variant="subtitle1" gutterBottom fontSize={17}>
                      *Periodicidad
                    </Typography>
                    <Stack direction="row" spacing={3}>
                      {daysOfWeek.map((day) => {
                        const allowedDays = getDaysInRange(
                          values.fecha_inicio_evento,
                          values.fecha_fin_evento,
                        );
                        const isAllowed = allowedDays.has(day);
                        return (
                          <Button
                            key={day}
                            variant="contained"
                            onClick={() => handleDayToggle(day)}
                            disabled={!isAllowed}
                            aria-pressed={selectedDays[day]}
                            sx={{
                              maxWidth: 40,
                              maxHeight: 40,
                              minWidth: 40,
                              minHeight: 40,
                              borderRadius: "40%",
                              backgroundColor: selectedDays[day] ? "primary.main" : "transparent",
                              color: isAllowed
                                ? selectedDays[day]
                                  ? "white"
                                  : "primary.main"
                                : "grey.400",
                              border: selectedDays[day] ? "none" : "1.8px solid",
                              borderColor: isAllowed ? "primary.main" : "grey.300",
                              opacity: isAllowed ? 1 : 0.5,
                              "&:hover": {
                                backgroundColor: isAllowed
                                  ? selectedDays[day]
                                    ? "primary.dark"
                                    : "rgba(0, 0, 0, 0.08)"
                                  : "transparent",
                                borderColor: isAllowed
                                  ? selectedDays[day]
                                    ? "primary.dark"
                                    : "primary.main"
                                  : "grey.300",
                              },
                            }}
                          >
                            {day}
                          </Button>
                        );
                      })}
                    </Stack>
                    {touched.periodicidad && errors.periodicidad && (
                      <Typography color="error" variant="caption">
                        {errors.periodicidad}
                      </Typography>
                    )}
                  </Stack>
                )}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TimePicker
                    fullWidth
                    label="* Hora de Inicio"
                    value={dayjs(values.hora_inicio_evento, "HH:mm")}
                    minTime={
                      dayjs(values.fecha_inicio_evento).isSame(dayjs(), "day")
                        ? dayjs().subtract(2, "hour")
                        : null
                    }
                    onChange={(newValue) => {
                      formik.setFieldValue(
                        "hora_inicio_evento",
                        newValue ? newValue.format("HH:mm") : null,
                      );
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(touched.hora_inicio_evento && errors.hora_inicio_evento),
                        helperText: touched.hora_inicio_evento && errors.hora_inicio_evento,
                      },
                    }}
                  />
                  <TimePicker
                    fullWidth
                    label="* Hora de Término"
                    value={dayjs(values.hora_fin_evento, "HH:mm")}
                    onChange={(newValue) => {
                      formik.setFieldValue(
                        "hora_fin_evento",
                        newValue ? newValue.format("HH:mm") : null,
                      );
                    }}
                    minTime={
                      isSameDay(values.fecha_inicio_evento, values.fecha_fin_evento)
                        ? dayjs(values.hora_inicio_evento, "HH:mm")
                        : null
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(touched.hora_fin_evento && errors.hora_fin_evento),
                        helperText: touched.hora_fin_evento && errors.hora_fin_evento,
                      },
                    }}
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    fullWidth
                    label="* uuidgl"
                    {...getFieldProps("uuidgl")}
                    error={Boolean(touched.uuidgl && errors.uuidgl)}
                    helperText={touched.uuidgl && errors.uuidgl}
                    inputProps={{ maxLength: 80 }}
                  ></TextField>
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
                    {tipo_status.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </TextField>
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    fullWidth
                    label="* Link"
                    {...getFieldProps("link_event")}
                    error={Boolean(touched.link_event && errors.link_event)}
                    helperText={touched.link_event && errors.link_event}
                    inputProps={{ maxLength: 50 }}
                  />
                </Stack>
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                  {isEditing && (
                    <IconButton onClick={onClose}>
                      <CancelarIcon width="48" height="48" />
                    </IconButton>
                  )}
                  <IconButton
                    type="submit"
                    disabled={formik.isSubmitting || buttonDisabled}
                    sx={{
                      opacity: formik.isSubmitting || buttonDisabled ? 0.5 : 1,
                      cursor: formik.isSubmitting || buttonDisabled ? "not-allowed" : "pointer",
                      transition: "opacity 0.2s",
                    }}
                  >
                    <GuardarIcon width="48" height="48" />
                  </IconButton>
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Form>
      </FormikProvider>
    </LocalizationProvider>
  );
}
