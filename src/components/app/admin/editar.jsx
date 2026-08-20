import React, { useState, useEffect, useCallback } from "react";
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { useAdmin } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  Autocomplete,
  CssBaseline,
} from "@mui/material";
import { styled } from "@mui/material/styles";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

const LabelStyle = styled(Typography)(({ theme }) => ({
  ...theme.typography.subtitle2,
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(1),
}));

export default function PanelPermiso({ userbot, onClose }) {
  const [intentos, setIntentos] = useState(0);
  const [selectedModulo, setSelectedModulo] = useState(null);
  const [selectedPerfil, setSelectedPerfil] = useState(null);
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;
  const [perfilesAccesoActivos, setPerfilesAccesoActivos] = useState([]);
  const [webpathsActivos, setModulosActivos] = useState([]);
  const [detallesActivos, setDetallesActivos] = useState([]);

  const [loading, setLoading] = useState(true);

  const [inputValuePerfil, setInputValuePerfil] = useState("");
  const [inputValueModulo, setInputValueModulo] = useState("");
  const [inputValueDetalle, setInputValueDetalle] = useState("");

  const {
    listaPerfiles,
    listaDetalleModulos,
    listaModulos,
    getAllPerfiles,
    getDetalleModulos,
    getAllWeb,
  } = useAdmin();

  const userbot_id_pass = userbot.userbot_id;

  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async (attempt = 1) => {
      try {
        const realizarConsulta = userbot && token && intentos < INTENTOS_LOADVIEW;

        if (realizarConsulta) {
          setIntentos(intentos + 1);

          if (listaPerfiles.length === 0) {
            await getAllPerfiles(token);
          }

          if (listaModulos.length === 0) {
            await getAllWeb(token, userbot_id_pass);
          }

          const perfilesAccesoActivos = listaPerfiles.filter((perfil) => perfil.is_active === "1");
          setPerfilesAccesoActivos(perfilesAccesoActivos);

          const webpathsActivos = listaModulos.filter((webpath) => webpath.isactive === "1");
          setModulosActivos(webpathsActivos);
        }

        if (selectedModulo) {
          await getDetalleModulos(token, selectedModulo.perfil_modulo_id);
          const detallesActivos = listaDetalleModulos.filter((route) => route.is_active === "1");
          setDetallesActivos(detallesActivos);
        } else {
          setDetallesActivos([]);
        }
      } catch (error) {
        console.error("Error al obtener los datos:", error);
        if (attempt < INTENTOS_LOADVIEW) {
          fetchData(attempt + 1);
        }
      }
    };

    fetchData();
  }, [
    selectedModulo,
    listaPerfiles,
    listaModulos,
    listaDetalleModulos,
    getAllPerfiles,
    getAllWeb,
    getDetalleModulos,
    token,
    intentos,
  ]);

  const InsertPermisoSchema = Yup.object().shape({
    id_perfil: Yup.string().required("*"),
    id_webpath: Yup.string().required("*"),
    id_detalle: Yup.string().required("*"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_perfil: "",
      id_webpath: "",
      id_detalle: "",
    },
    validationSchema: InsertPermisoSchema,
    onSubmit: async (formValues, { setErrors, setSubmitting }) => {
      try {
        let idbot = App?.idbot || 0;
        let permiso = {
          idbot: idbot,
          id_usuario: userbot.userbot_id,
          ...formValues,
        };

        await savePermiso(token, permiso);
        formik.resetForm();
        onClose();
        enqueueSnackbar("Gracias, se insertó su información de Permiso.", { variant: "success" });

        await actualizarListas();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al guardar permiso: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, resetForm } = formik;

  // if (loading) {
  //     return (
  //         <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
  //             <CircularProgress />
  //         </Box>
  //     );
  // }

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
                      Agregar permisos al usuario: {userbot.userbot}
                    </Typography>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 2, sm: 1 }}>
                      <Autocomplete
                        fullWidth
                        options={perfilesAccesoActivos}
                        inputValue={inputValuePerfil}
                        onInputChange={(event, newInputValue) => setInputValuePerfil(newInputValue)}
                        getOptionLabel={(option) => option.name_perfil || ""}
                        isOptionEqualToValue={(option, value) =>
                          option.perfil_acess_id === value.perfil_acess_id
                        }
                        onChange={(event, value) => {
                          formik.setFieldValue("id_perfil", value?.perfil_acess_id || "");
                          setSelectedPerfil(value);
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Selecciona el perfil"
                            error={Boolean(touched.id_perfil && errors.id_perfil)}
                            helperText={touched.id_perfil && errors.id_perfil}
                          />
                        )}
                      />

                      <Autocomplete
                        fullWidth
                        options={webpathsActivos}
                        inputValue={inputValueModulo}
                        onInputChange={(event, newInputValue) => setInputValueModulo(newInputValue)}
                        getOptionLabel={(option) => option.webpath || ""}
                        isOptionEqualToValue={(option, value) =>
                          option.perfil_modulo_id === value.perfil_modulo_id
                        }
                        onChange={(event, value) => {
                          formik.setFieldValue("id_webpath", value?.perfil_modulo_id || "");
                          setSelectedModulo(value);
                          formik.setFieldValue("id_detalle", "");
                          setInputValueDetalle("");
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
                        onInputChange={(event, newInputValue) =>
                          setInputValueDetalle(newInputValue)
                        }
                        getOptionLabel={(option) => option.route_detalle || ""}
                        isOptionEqualToValue={(option, value) =>
                          option.detalle_perfil_id === value.detalle_perfil_id
                        }
                        onChange={(event, value) => {
                          formik.setFieldValue("id_detalle", value?.detalle_perfil_id || "");
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Selecciona el detalle"
                            error={Boolean(touched.id_detalle && errors.id_detalle)}
                            helperText={touched.id_detalle && errors.id_detalle}
                          />
                        )}
                      />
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
