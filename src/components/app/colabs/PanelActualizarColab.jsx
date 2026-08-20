import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useColaborador } from "@/contexts/ColaboradorContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  IconButton,
  CssBaseline,
  Divider,
} from "@mui/material";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function ActualizarColab({ colaborador, onClose }) {
  const { actColaborador } = useColaborador();
  const { App, token } = useApp();
  const { enqueueSnackbar } = useSnackbar();

  const UpdateColabSchema = Yup.object().shape({
    nombres: Yup.string().required("El nombre es obligatorio"),
    ap_paterno: Yup.string().required("Apellido paterno obligatorio"),
    ap_materno: Yup.string().required("Apellido materno obligatorio"),
    tel_personal: Yup.string().required("Teléfono obligatorio"),
    curp: Yup.string().required("CURP obligatorio"),
    rfc: Yup.string().required("RFC obligatorio"),
    régimen: Yup.string().required("Régimen obligatorio"),
    calle: Yup.string().required("Calle obligatoria"),
    numero: Yup.string().required("Número obligatoria"),
    colonia: Yup.string().required("Colonia obligatoria"),
    municipio: Yup.string().required("Municipio obligatorio"),
    estado: Yup.string().required("Estado obligatorio"),
    país: Yup.string().required("País obligatorio"),
    cod_postal: Yup.string().required("Codigo Postal obligatorio"),
    num_seg_social: Yup.string().required("Número de seguro social obligatorio"),
    tip_sangre: Yup.string().required("Tipo de sangre obligatorio"),
    tel_emergencias: Yup.string().required("Telefono de Emergencias obligatorio"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      nombres: colaborador?.nombres || "",
      ap_paterno: colaborador?.ap_paterno || "",
      ap_materno: colaborador?.ap_materno || "",
      tel_personal: colaborador?.tel_personal || "",
      tel_emergencias: colaborador?.tel_emergencias || "",
      rfc: colaborador?.rfc || "",
      curp: colaborador?.curp || "",
      régimen: colaborador?.régimen || "",
      tip_sangre: colaborador?.tip_sangre || "",
      calle: colaborador?.calle || "",
      numero: colaborador?.numero || "",
      colonia: colaborador?.colonia || "",
      municipio: colaborador?.municipio || "",
      estado: colaborador?.estado || "",
      país: colaborador?.país || "",
      cod_postal: colaborador?.cod_postal || "",
      num_seg_social: colaborador?.num_seg_social || "",
    },
    validationSchema: UpdateColabSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const payload = {
          ...values,
          id_bot: App?.id_bot || 110,
        };

        await actColaborador(token, colaborador?.id_colaborador, payload);

        enqueueSnackbar("Colaborador actualizado correctamente", {
          variant: "success",
        });

        onClose && onClose();
      } catch (error) {
        console.error(error);

        enqueueSnackbar("Error al actualizar colaborador", {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { handleSubmit, getFieldProps, touched, errors } = formik;

  useEffect(() => {
    console.log("Colaborador recibido:", colaborador);
  }, [colaborador]);

  return (
    <>
      <CssBaseline />
      <FormikProvider value={formik}>
        <Form noValidate onSubmit={handleSubmit}>
          <Card sx={{ p: 3, maxWidth: 1000 }}>
            <Stack spacing={3}>
              <Typography variant="h4" textAlign="center">
                Actualizar Colaborador
              </Typography>

              <Box>
                <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                  Datos personales
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Nombres"
                      {...getFieldProps("nombres")}
                      error={touched.nombres && Boolean(errors.nombres)}
                      helperText={touched.nombres && errors.nombres}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Apellido paterno"
                      {...getFieldProps("ap_paterno")}
                      error={touched.ap_paterno && Boolean(errors.ap_paterno)}
                      helperText={touched.ap_paterno && errors.ap_paterno}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Apellido materno"
                      {...getFieldProps("ap_materno")}
                      error={touched.ap_materno && Boolean(errors.ap_materno)}
                      helperText={touched.ap_materno && errors.ap_materno}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*CURP"
                      {...getFieldProps("curp")}
                      error={touched.curp && Boolean(errors.curp)}
                      helperText={touched.curp && errors.curp}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*RFC"
                      {...getFieldProps("rfc")}
                      error={touched.rfc && Boolean(errors.rfc)}
                      helperText={touched.rfc && errors.rfc}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*Tipo de sangre"
                      {...getFieldProps("tip_sangre")}
                      error={touched.tip_sangre && Boolean(errors.tip_sangre)}
                      helperText={touched.tip_sangre && errors.tip_sangre}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*NSS"
                      {...getFieldProps("num_seg_social")}
                      error={touched.num_seg_social && Boolean(errors.num_seg_social)}
                      helperText={touched.num_seg_social && errors.num_seg_social}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label="*Régimen"
                      {...getFieldProps("régimen")}
                      error={touched.régimen && Boolean(errors.régimen)}
                      helperText={touched.régimen && errors.régimen}
                      SelectProps={{
                        native: true,
                      }}
                    >
                      <option value=""></option>

                      <option value="Sueldos y Salarios">
                        Sueldos y Salarios e Ingresos Asimilados a Salarios
                      </option>

                      <option value="Asimilados a Salarios">Asimilados a Salarios</option>

                      <option value="RESICO PF">
                        Régimen Simplificado de Confianza (RESICO) – Personas Físicas
                      </option>

                      <option value="Actividad Empresarial">
                        Actividad Empresarial y Profesional
                      </option>

                      <option value="RIF">Régimen de Incorporación Fiscal (RIF)</option>

                      <option value="Régimen General PM">
                        Régimen General de Ley de Personas Morales
                      </option>

                      <option value="RESICO PM">
                        Régimen Simplificado de Confianza (RESICO) – Personas Morales
                      </option>

                      <option value="Sin Fines de Lucro">
                        Personas Morales con Fines No Lucrativos
                      </option>
                    </TextField>
                  </Grid>
                </Grid>
              </Box>

              <Box>
                <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                  Datos de contacto
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*Teléfono personal"
                      {...getFieldProps("tel_personal")}
                      error={touched.tel_personal && Boolean(errors.tel_personal)}
                      helperText={touched.tel_personal && errors.tel_personal}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*Teléfono emergencias"
                      {...getFieldProps("tel_emergencias")}
                      error={touched.tel_emergencias && Boolean(errors.tel_emergencias)}
                      helperText={touched.tel_emergencias && errors.tel_emergencias}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Box>
                <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                  Domicilio
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*Calle"
                      {...getFieldProps("calle")}
                      error={touched.calle && Boolean(errors.calle)}
                      helperText={touched.calle && errors.calle}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*Colonia"
                      {...getFieldProps("colonia")}
                      error={touched.colonia && Boolean(errors.colonia)}
                      helperText={touched.colonia && errors.colonia}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*Municipio"
                      {...getFieldProps("municipio")}
                      error={touched.municipio && Boolean(errors.municipio)}
                      helperText={touched.municipio && errors.municipio}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="*Estado"
                      {...getFieldProps("estado")}
                      error={touched.estado && Boolean(errors.estado)}
                      helperText={touched.estado && errors.estado}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*País"
                      {...getFieldProps("país")}
                      error={touched.país && Boolean(errors.país)}
                      helperText={touched.país && errors.país}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Número"
                      {...getFieldProps("numero")}
                      error={touched.numero && Boolean(errors.numero)}
                      helperText={touched.numero && errors.numero}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Código postal"
                      {...getFieldProps("cod_postal")}
                      error={touched.cod_postal && Boolean(errors.cod_postal)}
                      helperText={touched.cod_postal && errors.cod_postal}
                    />
                  </Grid>
                </Grid>
              </Box>
              {/* === BOTÓNES === */}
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
        </Form>
      </FormikProvider>
    </>
  );
}
