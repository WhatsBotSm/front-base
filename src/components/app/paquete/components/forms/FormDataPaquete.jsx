import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useApp } from "@/contexts/AppContext.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  CssBaseline,
  Autocomplete,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useState } from "react";

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

export default function FormDataPaquete({ paquete, action }) {
  const { savePaquete, actPaquete } = usePaquete(); //context para insertar paquete
  const { App, token } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const id_admin_bot = Number(App?.id_admin_bot || 0);
  const listaArrPaq = [];
  const listaArrDesc = [];
  const [openDialog, setOpenDialog] = useState(true);
  const [habilitado, setHabilitado] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const estado = [
    { code: "Inactivo", label: "Inactivo" },
    { code: "Activo", label: "Activo" },
  ];
  // Esquema de validación para la actualización del paquete usando Yup
  const PackageSchema = Yup.object().shape({
    id_paquete: Yup.string().required("ID del Paquete es necesario"),
    status_paquete: Yup.string().required("Estado del Paquete es necesario"),
    nombre_paquete: Yup.string().required("Nombre del Paquete es necesario"),
    descripcion_paquete: Yup.string().required("Descripción del Paquete es necesario"),
    descuento_id: Yup.string().typeError("Selecciona una opción de la lista"),
    // .required('ID Descuento es necesario')
    // .min(0, 'Debe ser un número positivo o cero')
    // .integer('Debe ser un número entero'),
  });

  const handleChange = (event) => {
    setHabilitado(event.target.checked);
  };

  const handleIChangeDescuento = (event, newInputValue) => {
    setInputValue(newInputValue || "");
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_paquete: paquete.id_paquete,
      status_paquete: paquete.status_paquete,
      nombre_paquete: paquete.nombre_paquete,
      descripcion_paquete: paquete.descripcion_paquete,
      descuento_id: paquete.descuento_id,
    },
    validationSchema: PackageSchema,
    // Manejo del envío del formulario
    onSubmit: async (paquete, { setErrors, setSubmitting, resetForm }) => {
      try {
        paquete.descuento_id = Number(paquete.descuento_id);
        let id_client_admin_bot = Number(App?.id_admin_bot);
        let idbot = Number(App?.idbot);
        paquete = {
          id_client_admin_bot: id_admin_bot,
          idbot: idbot,
          ...paquete,
        };
        let paq_id = paquete.id_paquete;
        let tmpListaPaq = [...listaArrPaq];
        switch (action) {
          case "actualizar":
            actPaquete(token, paq_id, paquete, tmpListaPaq);
            enqueueSnackbar("El paquete fue actualizado correctamente", { variant: "success" });
            break;
          case "insertar":
            savePaquete(token, paq_id, paquete, tmpListaPaq);
            enqueueSnackbar("El paquete fue registrado correctamente", { variant: "success" });
            break;
        }
        setOpenDialog(false);
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el paquete: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const {
    values,
    errors,
    touched,
    isSubmitting,
    setValues,
    handleSubmit,
    getFieldProps,
    resetForm,
  } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Box>
              <Typography variant="h4" component="h2" gutterBottom>
                Actualizar Paquete
              </Typography>
            </Box>
            <Grid container spacing={3} justifycontent="center">
              <Grid item xs={12}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={3}>
                    {/* <TextField
                          fullWidth
                          label="ID Paquete"
                          {...getFieldProps('id_paquete')}
                          disabled
                          error={Boolean(touched.id_paquete && errors.id_paquete)}
                          helperText={touched.id_paquete && errors.id_paquete}
                        /> */}
                    <TextField
                      fullWidth
                      label="Nombre del Paquete"
                      inputProps={{ maxLength: 50 }}
                      {...getFieldProps("nombre_paquete")}
                      error={Boolean(touched.nombre_paquete && errors.nombre_paquete)}
                      helperText={touched.nombre_paquete && errors.nombre_paquete}
                    />
                    <TextField
                      select
                      fullWidth
                      label="Estado del Paquete"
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
                    <label>
                      <input type="checkbox" checked={habilitado} onChange={handleChange} />
                      Aplicar descuento
                    </label>
                    <Autocomplete
                      id="combo-box-demo"
                      fullWidth
                      inputValue={inputValue}
                      onInputChange={handleIChangeDescuento}
                      disabled={!habilitado}
                      options={listaArrDesc}
                      getOptionLabel={(option) => option.nombre}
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
                    <TextField
                      fullWidth
                      label="Descripción del Paquete"
                      inputProps={{ maxLength: 250 }}
                      {...getFieldProps("descripcion_paquete")}
                      multiline
                      rows={4}
                      error={Boolean(touched.descripcion_paquete && errors.descripcion_paquete)}
                      helperText={touched.descripcion_paquete && errors.descripcion_paquete}
                    />
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
                      <StyledButton
                        type="submit"
                        variant="contained"
                        loading={isSubmitting ? 1 : 0}
                      >
                        Actualizar Información
                      </StyledButton>
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
