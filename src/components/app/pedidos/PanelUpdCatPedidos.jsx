import * as Yup from "yup"; // Importa Yup para la validación de esquemas
import { useSnackbar } from "notistack"; // Importa useSnackbar para mostrar notificaciones
import React, { useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik"; // Importa componentes de Formik para el manejo de formularios
import { useNavigate } from "react-router-dom"; // Importa useNavigate para la navegación
import { useApp } from "@/contexts/AppContext.jsx"; // Importa el contexto de UseApp
import { useCatPedido } from "@/contexts/CategoriaPedidoContext.jsx"; // Importa el  contexto para la categoría de pedido
import GuardarIcon from "@/assets/iconos/guardar.jsx";

import { Button, Box, Grid, Card, Stack, TextField, CssBaseline } from "@mui/material";
import { styled } from "@mui/material/styles";
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

// Componente funcional que maneja la actualización de categorías de pedidos
export default function PanelUpdCatPedidos({ categoria, onClose }) {
  const { actCatPedido, listaCatPedido } = useCatPedido();
  const { App, token } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  // Inicio de  Opciones para el estado de la categoría
  const statu = [
    { code: "Activo", label: "Activo" },
    { code: "Inactivo", label: "Inactivo" },
  ];
  const priori = [
    { code: "Alta", label: "Alta" },
    { code: "Media", label: "Media" },
    { code: "Baja", label: "Baja" },
  ];
  //Fin de Opciones

  // Esquema de validación para formulario
  const EditarPedidoSchema = Yup.object().shape({
    title: Yup.string().matches(/^[^\d].*$/, "El título no puede comenzar con números"),
    status: Yup.string().required("Eliga una opción"),
    prioridad: Yup.string().required("Elige una opción"),
  });

  //Inicialización para el formulario
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_cat_ped: "",
      status: "",
      title: "",
      descrip: "",
      prioridad: "",
    },
    validationSchema: EditarPedidoSchema,
    //onSubmit para el boton donde realiza sus funciones
    onSubmit: async (categoria, { setErrors, setSubmitting, resetForm }) => {
      try {
        let idbot = App?.idbot || 0; // Obtiene el ID del bot, o usa 0 si no esta el ID BOT
        categoria = {
          idbot: idbot,
          ...categoria,
        };
        let ped_id = categoria.id_cat_ped; // Obtiene el ID de la categoría de pedido
        let tpmListaCat = [...listaCatPedido]; // Copia la lista de categorías de pedido
        let resultupd = actCatPedido(token, ped_id, categoria, tpmListaCat);
        enqueueSnackbar("Gracias,Se Actualizo su información de Categoria Pedido.", {
          variant: "success",
        }); //notificacion
        resetForm(); // Reinicia el formulario
        onClose(); // Llama a la función para cerrar el formulario
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar la Categoria de Pedido", { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  //funciones de Formik
  const { errors, touched, isSubmitting, handleSubmit, setValues, getFieldProps } = formik;

  // Efecto para actualizar los valores del formulario cuando cambia la categoría
  useEffect(() => {
    if (categoria) {
      setValues({
        id_cat_ped: categoria.id_cat_ped || "",
        status: categoria.status || "",
        title: categoria.title || "",
        descrip: categoria.descrip || "",
        prioridad: categoria.prioridad || "",
      });
    }
  }, [categoria, setValues]);

  //Empieza Formulario
  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  {/* Campos para Título, Status y Prioridad */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      fullWidth
                      label="Título"
                      {...getFieldProps("title")}
                      error={Boolean(touched.title && errors.title)}
                      helperText={touched.title && errors.title}
                    />

                    <TextField
                      select
                      fullWidth
                      label="Prioridad"
                      {...getFieldProps("prioridad")}
                      SelectProps={{ native: true }}
                      error={Boolean(touched.prioridad && errors.prioridad)}
                      helperText={touched.prioridad && errors.prioridad}
                    >
                      <option value="" />
                      {priori.map((option) => (
                        <option key={option.code} value={option.label}>
                          {option.label}
                        </option>
                      ))}
                    </TextField>
                  </Stack>

                  <TextField
                    select
                    fullWidth
                    label="Status"
                    {...getFieldProps("status")}
                    SelectProps={{ native: true }}
                    error={Boolean(touched.status && errors.status)}
                    helperText={touched.status && errors.status}
                  >
                    <option value="" />
                    {statu.map((option) => (
                      <option key={option.code} value={option.label}>
                        {option.label}
                      </option>
                    ))}
                  </TextField>

                  <TextField
                    fullWidth
                    label="Descripción"
                    multiline
                    rows={4}
                    {...getFieldProps("descrip")}
                    error={Boolean(touched.descrip && errors.descrip)}
                    helperText={touched.descrip && errors.descrip}
                    style={{ resize: "none" }}
                  />

                  {/* Botón de Actualizar */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                    <StyledButton type="submit" loading={isSubmitting ? 1 : 0}>
                      <GuardarIcon width="48" height="48" />
                    </StyledButton>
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
