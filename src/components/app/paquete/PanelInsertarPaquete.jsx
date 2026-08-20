//importaciones necesarias
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import InsertarDetPaquete from "../detalle_paquete/InsertarDetaPaquete.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  IconButton,
  CssBaseline,
} from "@mui/material";
import { useEffect, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

//funcion principal
export default function InsertarPaquete() {
  //se definen los componentes necesarios
  const { savePaquete } = usePaquete(); //context para insertar paquete
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;
  const { enqueueSnackbar } = useSnackbar(); //muestra notificaciones
  const { getAllDescuentosPaginados, listaDescuento } = useDescuento(); // llama desde context de descuento, para desplegar lista
  const [openProductDialog, setOpenProductDialog] = useState(false); //abrir y cerrar dialogo
  const [productFormValues, setProductFormValues] = useState(null); //almacena datos para una posterior operacion
  const [intentos, setIntentos] = useState(0); //maneja los intentos para evitar multiples llamadas
  const [habilitado, setHabilitado] = useState(false); //habilita si se puede usar descuento desde el checkBox
  const [inputValue, setInputValue] = useState("sin valor"); //ayuda a guardar los estados de descuento
  const { updListaProd, listaProducto } = useProducto();

  //valores para el select
  const estado = [
    { code: "Inactivo", label: "Inactivo" },
    { code: "Activo", label: "Activo" },
  ];

  const listaArrDesc = Array.from(listaDescuento.values());

  //esquema para el formulario
  const UpdatePackageSchema = Yup.object().shape({
    // status_paquete: Yup.string().required("Estado del Paquete es necesario"),
    nombre_paquete: Yup.string().required("Nombre del Paquete es necesario"),
    descripcion_paquete: Yup.string().required("Descripción del Paquete es necesario"),
    // descuento_id: Yup.number().typeError("Selecciona una opción de la lista"),
    // .required('Descuento es necesario')
    // .min(0, 'Debe ser un número positivo o cero')
    // .integer('Debe ser un número entero'),
  });

  //handle para cerrar dialogo
  const handleCloseProductDialog = () => {
    setOpenProductDialog(false);
    setProductFormValues(null);
  };

  //formulario para ingresar paquete
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      //valores iniciales
      // status_paquete: "Activo",
      nombre_paquete: "",
      descripcion_paquete: "",
      // descuento_id: "",
    },
    validationSchema: UpdatePackageSchema, //validar esquema
    onSubmit: async (paquete, { setErrors, setSubmitting, resetForm }) => {
      try {
        // if (!habilitado) {
        //   //si el checkBox esta desactivado descuento pasa a 0
        //   paquete.descuento_id = 0;
        // }
        // paquete.descuento_id = Number(paquete.descuento_id);
        let id_admin_bot = App?.id_admin_bot || 0; //obtiene el id_admin desde App
        let id_bot = App?.idbot || 0; //obtiene el id_bot desde App
        paquete = {
          //agrega los anteriores valores al pquete
          id_client_admin_bot: id_admin_bot,
          idbot: id_bot,
          ...paquete,
          status_paquete: "Activo",
          descuento_id: 0,
        };
        savePaquete(token, paquete); //ingresa el paquete
        enqueueSnackbar("El paquete fue ingresado correctamente", { variant: "success" }); //muestra notificacion de exito
        setInputValue("sin valor"); //valor de descuento vuelve a 0
        resetForm(); //resetea el formulario
        setHabilitado(false);
      } catch (error) {
        // en caso de haber un error entra en el catch y muestra el porque
        setErrors({ submit: error.message });
        // Mostrar notificación de error
        enqueueSnackbar("Error al ingresar el paquete: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  //maneja el estado del checkBox y cambia el valor de descuento
  const handleChange = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValue("");
    if (!isChecked) {
      setInputValue("Sin valor");
    }
  };

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;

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
                      Ingresar Paquete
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

                  {/* Estado y Aplicar Descuento 
              {/* Estado y Aplicar Descuento 
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                {/* Campo Estado del Paquete *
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
              </Stack>
               Estado y Aplicar Descuento */}
                  {/* Campo Descuento
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                {/* Autocomplete Descuento 
                {/* Autocomplete Descuento 
                <Autocomplete
                  id="autocomplete-descuento"
                  // inputValue={inputValue}
                  // onInputChange={handleIChangeDescuento}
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
                 CheckBox Aplicar Descuento *
                <label>
                  <input type="checkbox" checked={habilitado} onChange={handleChange} />
                  Aplicar descuento
                </label>
              </Stack>
               Campo Descuento */}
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

                  {/* Botón Insertar Información */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                    <IconButton type="submit" disabled={formik.isSubmitting}>
                      <GuardarIcon width="48" height="48" />
                    </IconButton>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          </Form>

          {/* Dialog para agregar productos */}
          <Dialog open={openProductDialog} onClose={handleCloseProductDialog}>
            <DialogContent>
              {productFormValues && (
                <InsertarDetPaquete
                  paquete={productFormValues}
                  onClose={handleCloseProductDialog}
                />
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseProductDialog} color="primary">
                Cancelar
              </Button>
            </DialogActions>
          </Dialog>
        </FormikProvider>
      </Box>
    </>
  );
}
