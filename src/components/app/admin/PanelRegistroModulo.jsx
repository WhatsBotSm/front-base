import React, { useState } from "react";
import { Button, Typography, TextField, Grid, Card, CssBaseline } from "@mui/material";
import { Form, FormikProvider, useFormik } from "formik";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { styled } from "@mui/material/styles";
import * as Yup from "yup";

// Styled components
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
  },
}));

const PanelModulo = ({ perfil, onClose }) => {
  const { createWeb, listaModulos, listaPerfiles } = useAdmin();
  const { token, App } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const nombre_aplicativo = App?.username || "";

  const [isSubmitting, setIsSubmitting] = useState(false);

  const AgregarWebSchema = Yup.object().shape({
    webpath: Yup.string().required("El nombre del perfil es necesario"),
    is_active: Yup.boolean().required("El estado de actividad es necesario"),
    perfil_bot_id: Yup.string().required("El nombre del perfil es requerido"),
  });

  const formik = useFormik({
    initialValues: {
      perfil_bot_id: 0,
      webpath: "",
      is_active: "1",
    },
    validationSchema: AgregarWebSchema,
    onSubmit: async (values, { setErrors, resetForm }) => {
      try {
        setIsSubmitting(true);

        // Check for duplicate webpath
        const isDuplicate = listaModulos.some(
          (existingWeb) => existingWeb.webpath === values.webpath,
        );

        if (isDuplicate) {
          enqueueSnackbar("El valor de Modulo ya existe y no se pueden duplicar", {
            variant: "warning",
            autoHideDuration: 5000,
            anchorOrigin: {
              vertical: "top",
              horizontal: "center",
            },
          });
          setIsSubmitting(false);
          return;
        }

        const newweb = {
          perfil_bot_id: Number(values.perfil_bot_id),
          webpath: values.webpath,
          isactive: Number(values.is_active),
          createdon: new Date().toISOString(),
          createdby: nombre_aplicativo,
          modifiedon: new Date().toISOString(),
          modifiedby: nombre_aplicativo,
        };

        const payload = { datos: newweb };

        const response = await createWeb(token, payload);

        if (response === null) {
          // Handle case where service returned null (unknown error)
          enqueueSnackbar("Error desconocido al agregar el Modulo.", { variant: "error" });
        } else if (response.response && response.response.data) {
          // This is the error case where we have a response from the server
          const { data } = response.response;
          if (data.codigo === "011") {
            enqueueSnackbar(
              data.mensaje || "El valor de Modulo ya existe y no se pueden duplicar",
              {
                variant: "warning",
                autoHideDuration: 5000,
                anchorOrigin: {
                  vertical: "top",
                  horizontal: "center",
                },
              },
            );
          } else if (data.errores && data.errores.length > 0) {
            enqueueSnackbar("Error al agregar el Modulo: " + data.errores[0], { variant: "error" });
          } else {
            enqueueSnackbar("Error al agregar el Modulo.", { variant: "error" });
          }
        } else {
          // This is the success case
          enqueueSnackbar("Modulo agregado exitosamente.", { variant: "success" });
          resetForm();
        }
      } catch (error) {
        console.error("Error inesperado al agregar el Modulo:", error);
        enqueueSnackbar("Error inesperado al agregar el Modulo.", { variant: "error" });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const { errors, touched, handleSubmit, getFieldProps } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={12}>
              <Card sx={{ p: 3 }}>
                <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                  <Typography variant="h5" gutterBottom align="center">
                    Agregar Nuevo Modulo
                  </Typography>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Nombre del Modulo"
                        {...getFieldProps("webpath")}
                        error={Boolean(touched.webpath && errors.webpath)}
                        helperText={touched.webpath && errors.webpath}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Nombre del perfil"
                        {...getFieldProps("perfil_bot_id")}
                        error={Boolean(touched.perfil_bot_id && errors.perfil_bot_id)}
                        helperText={touched.perfil_bot_id && errors.perfil_bot_id}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        select
                        label="Estado"
                        {...getFieldProps("is_active")}
                        error={Boolean(touched.is_active && errors.is_active)}
                        helperText={touched.is_active && errors.is_active}
                        SelectProps={{
                          native: true,
                        }}
                      >
                        <option value={1}>Activo</option>
                        <option value={0}>Inactivo</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} container spacing={2}>
                      <Grid item xs={6}>
                        <StyledButton
                          fullWidth
                          variant="contained"
                          color="primary"
                          type="submit"
                          disabled={isSubmitting}
                        >
                          Guardar
                        </StyledButton>
                      </Grid>
                    </Grid>
                  </Grid>
                </Form>
              </Card>
            </Grid>
          </Grid>
        </FormikProvider>
      </Box>
    </>
  );
};

export default PanelModulo;
