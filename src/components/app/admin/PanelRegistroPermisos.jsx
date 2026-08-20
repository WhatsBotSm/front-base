import React from "react";
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { Form, FormikProvider, useFormik } from "formik";
import { Button, Box, Grid, Card, Stack, TextField, Typography, CssBaseline } from "@mui/material";
import { styled } from "@mui/material/styles";

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

export default function PanelPermiso({ userbot, onClose }) {
  const { App, token } = useApp();
  const nombre_aplicativo = App?.username || "";

  const { createPermisos } = useAdmin();

  // const userbot_id_pass = userbot.userbot_id;

  const { enqueueSnackbar } = useSnackbar();

  const InsertPermisoSchema = Yup.object().shape({
    id_perfil: Yup.string().required("*"),
    detalle_perfil_id: Yup.string().required("*"),
    is_active: Yup.boolean().required("El estado de actividad es necesario"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_usuario: "80",
      id_perfil: "40",
      detalle_perfil_id: "",
      is_active: "1",
    },
    validationSchema: InsertPermisoSchema,
    onSubmit: async (formValues, { setErrors, setSubmitting, resetForm }) => {
      try {
        let permiso = {
          userbot_id: Number(formValues.id_usuario),
          perfil_id: Number(formValues.id_perfil),
          detalle_perfil_id: Number(formValues.detalle_perfil_id),
          is_active: Number(formValues.is_active),
          created_on: new Date().toISOString(),
          created_by: nombre_aplicativo,
          modified_on: new Date().toISOString(),
          modified_by: nombre_aplicativo,
        };

        const payload = { datos: permiso };

        await createPermisos(token, payload);
        // onClose();
        enqueueSnackbar("Gracias, se insertó su información de Permiso.", { variant: "success" });
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al guardar permiso: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { errors, touched, handleSubmit, getFieldProps, resetForm, isSubmitting } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={12}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={5}>
                    <Typography variant="h6">
                      {/* Agregar permisos al usuario: {userbot.userbot} */}
                    </Typography>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 2, sm: 1 }}>
                      {/* <Autocomplete
                                        fullWidth
                                        options={perfilesAccesoActivos}
                                        inputValue={inputValuePerfil}
                                        onInputChange={(event, newInputValue) => setInputValuePerfil(newInputValue)}
                                        getOptionLabel={(option) => option.name_perfil || ''}
                                        isOptionEqualToValue={(option, value) => option.perfil_acess_id === value.perfil_acess_id}
                                        onChange={(event, value) => {
                                            formik.setFieldValue('perfil_id', value?.perfil_acess_id || '');
                                            setSelectedPerfil(value);
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Selecciona el perfil"
                                                error={Boolean(touched.perfil_id && errors.perfil_id)}
                                                helperText={touched.perfil_id && errors.perfil_id}
                                            />
                                        )}
                                    />

                                    <Autocomplete
                                        fullWidth
                                        options={webpathsActivos}
                                        inputValue={inputValueModulo}
                                        onInputChange={(event, newInputValue) => setInputValueModulo(newInputValue)}
                                        getOptionLabel={(option) => option.webpath || ''}
                                        isOptionEqualToValue={(option, value) => option.perfil_modulo_id === value.perfil_modulo_id}
                                        onChange={(event, value) => {
                                            formik.setFieldValue('id_webpath', value?.perfil_modulo_id || '');
                                            setSelectedModulo(value);
                                            formik.setFieldValue('id_detalle', '');
                                            setInputValueDetalle('');
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Selecciona el webpath"
                                                error={Boolean(touched.id_webpath && errors.id_webpath)}
                                                helperText={touched.id_webpath && errors.id_webpath}
                                            />
                                        )}
                                    />

                                    <Autocomplete
                                        fullWidth
                                        options={detallesActivos}
                                        inputValue={inputValueDetalle}
                                        onInputChange={(event, newInputValue) => setInputValueDetalle(newInputValue)}
                                        getOptionLabel={(option) => option.route_detalle || ''}
                                        isOptionEqualToValue={(option, value) => option.detalle_perfil_id === value.detalle_perfil_id}
                                        onChange={(event, value) => {
                                            formik.setFieldValue('detalle_perfil_id', value?.detalle_perfil_id || '');
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Selecciona el detalle"
                                                error={Boolean(touched.detalle_perfil_id && errors.detalle_perfil_id)}
                                                helperText={touched.detalle_perfil_id && errors.detalle_perfil_id}
                                            />
                                        )}
                                    /> */}
                      <TextField
                        fullWidth
                        label="Selecciona el usuario"
                        {...getFieldProps("id_usuario")}
                        error={Boolean(touched.id_usuario && errors.id_usuario)}
                        helperText={touched.id_usuario && errors.id_usuario}
                      />

                      <TextField
                        fullWidth
                        label="Selecciona el perfil"
                        {...getFieldProps("id_perfil")}
                        error={Boolean(touched.id_perfil && errors.id_perfil)}
                        helperText={touched.id_perfil && errors.id_perfil}
                      />

                      <TextField
                        fullWidth
                        label="Selecciona el detalle"
                        {...getFieldProps("detalle_perfil_id")}
                        error={Boolean(touched.detalle_perfil_id && errors.detalle_perfil_id)}
                        helperText={touched.detalle_perfil_id && errors.detalle_perfil_id}
                      />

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
                    </Stack>

                    <Stack direction="row" spacing={2}>
                      <StyledButton
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={isSubmitting}
                      >
                        Guardar
                      </StyledButton>
                      <Button variant="outlined" onClick={resetForm}>
                        Cancelar
                      </Button>
                    </Stack>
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
