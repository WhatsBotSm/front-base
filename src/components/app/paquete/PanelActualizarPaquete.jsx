import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useEffect, useState } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import Autocomplete from "@mui/material/Autocomplete";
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
// import GuardarIcon from '@/assets/iconos/guardar.svg';
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

export default function ActualizarPaquete({ paquete, onClose, isEditing = true }) {
  const { actPaquete, listaPaquete } = usePaquete();
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;
  const { enqueueSnackbar } = useSnackbar();
  const { getAllDescuentosPaginados, listaDescuento } = useDescuento(); // llama desde context de descuento, para desplegar lista
  const [inputValue, setInputValue] = useState("Sin valor"); //almacena la opcion del descuento
  const [habilitado, setHabilitado] = useState(false); //se usa para el checkBox para habilitar el descuento
  const [intentos, setIntentos] = useState(0); //almacena los intentos para llamar las listas

  const listaArrDesc = Array.from(listaDescuento.values());
  const listaArrPaq = Array.from(listaPaquete.values());

  const estado = [
    { code: "Inactivo", label: "Inactivo" },
    { code: "Activo", label: "Activo" },
  ];

  const UpdatePackageSchema = Yup.object().shape({
    id_paquete: Yup.string().required("ID del Paquete es necesario"),
    status_paquete: Yup.string().required("Estado del Paquete es necesario"),
    nombre_paquete: Yup.string().required("Nombre del Paquete es necesario"),
    descripcion_paquete: Yup.string().required("Descripción del Paquete es necesario"),
    // descuento_id: Yup.number()
    //   .typeError('Debe ser un número')
    //   .required('ID Descuento es necesario')
    //   .min(0, 'Debe ser un número positivo o cero')
    //   .integer('Debe ser un número entero'),
  });

  useEffect(() => {
    const found = listaArrDesc?.find((e) => e.id_descuento === paquete.descuento_id.toString());
    setInputValue(found?.nombre || "Sin valor");
  }, [paquete]);

  // Configuración de Formik para manejar el formulario de actualización del paquete
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_paquete: paquete?.id_paquete || "",
      status_paquete: paquete?.status_paquete || "",
      nombre_paquete: paquete?.nombre_paquete || "",
      descripcion_paquete: paquete?.descripcion_paquete || "",
      // descuento_id: paquete?.descuento_id || "",
    },
    validationSchema: UpdatePackageSchema,
    // Manejo del envío del formulario
    onSubmit: async (paquete, { setErrors, setSubmitting, resetForm }) => {
      try {
        // if (!habilitado) {
        //   paquete.descuento_id = 0;
        // }
        // paquete.descuento_id = Number(paquete.descuento_id);
        let id_admin_bot = App?.id_admin_bot || 0;
        let idbot = App?.idbot || 0;
        paquete = {
          id_client_admin_bot: id_admin_bot,
          idbot: idbot,
          descuento_id: 0,
          ...paquete,
        };
        let paq_id = paquete.id_paquete;
        let tmpListaPaq = [...listaArrPaq];
        let resupd = actPaquete(token, paq_id, paquete, tmpListaPaq);
        enqueueSnackbar("El paquete fue actualizado correctamente", { variant: "success" });
        onClose();
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el paquete: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleIChangeDescuento = (event, newInputValue) => {
    event ? setInputValue(newInputValue) : "";
  };

  const handleChange = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValue("");
    if (!isChecked) {
      setInputValue("Sin valor");
    }
  };

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setValues } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  {/* Título del formulario */}
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Actualizar Paquete
                    </Typography>
                  </Box>

                  {/* Campo Nombre del Paquete */}
                  <TextField
                    fullWidth
                    label="*Nombre del Paquete"
                    inputProps={{ maxLength: 50 }}
                    {...getFieldProps("nombre_paquete")}
                    error={Boolean(touched.nombre_paquete && errors.nombre_paquete)}
                    helperText={touched.nombre_paquete && errors.nombre_paquete}
                  />

                  {/* Campo Estado del Paquete */}
                  <TextField
                    select
                    fullWidth
                    label="*Estado del Paquete"
                    SelectProps={{
                      native: true,
                    }}
                    {...getFieldProps("status_paquete")}
                    error={Boolean(touched.status_paquete && errors.status_paquete)}
                    helperText={touched.status_paquete && errors.status_paquete}
                  >
                    <option value="" />
                    {estado.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </TextField>

                  {/* CheckBox Aplicar Descuento *
              <label>
                <input type="checkbox" checked={habilitado} onChange={handleChange} />
                Aplicar descuento
              </label>

              {/* Autocomplete Descuento *
              <Autocomplete
                id="autocomplete-descuento"
                inputValue={inputValue}
                onInputChange={handleIChangeDescuento}
                fullWidth
                disabled={!habilitado}
                options={listaArrDesc.map((e) => ({
                  label: e.nombre,
                  id_descuento: e.id_descuento,
                }))}
                onChange={(event, value) =>
                  formik.setFieldValue("descuento_id", value?.id_descuento)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Descuento"
                    {...getFieldProps("descuento_id")}
                    error={Boolean(touched.descuento_id && errors.descuento_id)}
                    helperText={touched.descuento_id && errors.descuento_id}
                  />
                )}
              />

              {/* Campo Descripción del Paquete */}
                  <TextField
                    fullWidth
                    label="*Descripción del Paquete"
                    multiline
                    rows={4}
                    inputProps={{ maxLength: 250 }}
                    {...getFieldProps("descripcion_paquete")}
                    error={Boolean(touched.descripcion_paquete && errors.descripcion_paquete)}
                    helperText={touched.descripcion_paquete && errors.descripcion_paquete}
                  />

                  {/* Botón Actualizar Información */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                    <IconButton onClick={onClose}>
                      <CancelarIcon width="48" height="48" />
                    </IconButton>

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
