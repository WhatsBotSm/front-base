//inicio de importaciones necesarias para el formulario
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext.jsx";
import { useCatPedido } from "@/contexts/CategoriaPedidoContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";

import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  CssBaseline,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
//fin de importaciones

//estilo para el boton
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  // backgroundColor: theme.palette.primary.main,
  "&:hover": {
    // backgroundColor: theme.palette.primary.dark,
  },
  width: 100,
  height: 50,
  borderRadius: "20px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: 0,
}));

// Componente funcional que maneja la Inserción de categorías de pedidos
export default function PanelCatPedidos() {
  const { saveCatPedido } = useCatPedido();
  const { App, token } = useApp();

  const { enqueueSnackbar } = useSnackbar(); // uso de notificaciones
  const navigate = useNavigate();
  //opciones para el campo de prioridad
  const priorities = [
    { code: "Alta", label: "Alta" },
    { code: "Media", label: "Media" },
    { code: "Baja", label: "Baja" },
  ];
  //validaciones para el formulario
  const InsertarCatPedidoSchema = Yup.object().shape({
    title: Yup.string()
      .matches(/^[^\d].*$/, "El título no puede comenzar con números")
      .required("*El titulo es necesario"),
    prioridad: Yup.string().required("*Elige una opción"),
    descrip: Yup.string().required("*Es importante"),
  });
  const formik = useFormik({
    initialValues: {
      title: "",
      prioridad: "Alta",
      descrip: "",
    },
    validationSchema: InsertarCatPedidoSchema,
    //funcion para el boton de insertar categoria pedido
    onSubmit: async (categoria, { setErrors, setSubmitting }) => {
      try {
        let idbot = App?.idbot || 0;
        categoria = {
          idbot: idbot,
          ...categoria,
        };
        // let resultado = await saveCatPedido(token, categoria);
        saveCatPedido(token, categoria);
        enqueueSnackbar("Gracias,Se Inserto su información de Categoria Pedido.", {
          variant: "success",
        }); //notificacion de exitoso
        resetForm(); //reseteo de formulario
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  //funciones de Formik
  const { resetForm, values, errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;
  //inicio de Formulario para insertar
  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Ingresar Categoria
                    </Typography>
                  </Box>

                  {/* Campo de Título y Prioridad */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      fullWidth
                      label="*Título"
                      {...getFieldProps("title")}
                      error={Boolean(touched.title && errors.title)}
                      helperText={touched.title && errors.title}
                    />
                    <TextField
                      select
                      fullWidth
                      label="*Prioridad"
                      placeholder="Prioridad"
                      {...getFieldProps("prioridad")}
                      SelectProps={{ native: true }}
                      error={Boolean(touched.prioridad && errors.prioridad)}
                      helperText={touched.prioridad && errors.prioridad}
                    >
                      <option value="" />
                      {priorities.map((option) => (
                        <option key={option.code} value={option.code}>
                          {option.label}
                        </option>
                      ))}
                    </TextField>
                  </Stack>

                  {/* Campo de Descripción */}
                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    label="*Descripción"
                    {...getFieldProps("descrip")}
                    error={Boolean(touched.descrip && errors.descrip)}
                    helperText={touched.descrip && errors.descrip}
                    style={{ resize: "none" }}
                  />

                  {/* Botón de Insertar */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                    <IconButton type="submit" loading={isSubmitting ? 1 : 0}>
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
