import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState } from "react";
import { FormikProvider, useFormik, Form } from "formik";
import {
  Button,
  Box,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CssBaseline,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useAdmin } from "@/contexts/AdminContext";
import { useApp } from "@/contexts/AppContext";

// StyledButton for styling the save button
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  backgroundColor: theme.palette.primary.main,
  "&:hover": {
    backgroundColor: theme.palette.primary.dark,
  },
}));

const EditarPerfiles = ({ perfiles, onClose }) => {
  const { updatePerfil } = useAdmin();
  const { token, App } = useApp();
  const { enqueueSnackbar } = useSnackbar();

  const nombre_aplicativo = App?.namebot || "";

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation schema for form
  const EditarPerfilSchema = Yup.object().shape({
    name_perfil: Yup.string().required("Nombre del perfil es requerido."),
    descr_perfil: Yup.string().required("Descripción es requerida."),
    is_active: Yup.number()
      .oneOf([0, 1], "El estado es requerido.")
      .required("El estado es requerido."),
  });

  // Formik configuration
  const formik = useFormik({
    initialValues: {
      name_perfil: perfiles?.name_perfil || "",
      descr_perfil: perfiles?.descr_perfil || "",
      is_active: perfiles?.is_active || 0, // Convertir a entero
    },
    validationSchema: EditarPerfilSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setErrors, resetForm }) => {
      try {
        setIsSubmitting(true);

        const updatedPerfil = {
          name_perfil: values.name_perfil,
          descr_perfil: values.descr_perfil,
          is_active: Number(values.is_active), // Mantener como entero
          modifiedon: new Date().toISOString(),
          modifiedby: nombre_aplicativo,
          perfil_acess_id: perfiles.perfil_acess_id, // Mantener el mismo ID
        };

        // Payload for the update request
        const payload = { datos: updatedPerfil };

        await updatePerfil(token, perfiles.perfil_acess_id, payload);

        enqueueSnackbar("Perfil actualizado exitosamente.", { variant: "success" });
        resetForm();
        onClose(); // Cierra el diálogo después de actualizar
      } catch (error) {
        console.error("Error al actualizar el Perfil:", error);
        setErrors({ submit: "Error al actualizar el Perfil." });
        enqueueSnackbar("Error al actualizar el Perfil.", { variant: "error" });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const { errors, touched, handleSubmit, getFieldProps, setFieldValue, values } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Box p={3}>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Box mb={2}>
                <TextField
                  fullWidth
                  label="Nombre del Perfil"
                  {...getFieldProps("name_perfil")}
                  error={Boolean(touched.name_perfil && errors.name_perfil)}
                  helperText={touched.name_perfil && errors.name_perfil}
                  variant="outlined"
                />
              </Box>
              <Box mb={2}>
                <TextField
                  fullWidth
                  label="Descripción del Perfil"
                  {...getFieldProps("descr_perfil")}
                  error={Boolean(touched.descr_perfil && errors.descr_perfil)}
                  helperText={touched.descr_perfil && errors.descr_perfil}
                  variant="outlined"
                />
              </Box>
              <Box mb={2}>
                <FormControl fullWidth>
                  <InputLabel>Estado</InputLabel>
                  <Select
                    name="is_active"
                    value={values.is_active}
                    onChange={(e) => {
                      const value = Number(e.target.value); // Convertir a número
                      formik.setFieldValue("is_active", value);
                    }}
                    error={Boolean(touched.is_active && errors.is_active)}
                    variant="outlined"
                  >
                    <MenuItem value={1}>Activo</MenuItem>
                    <MenuItem value={0}>Inactivo</MenuItem>
                  </Select>
                  {touched.is_active && errors.is_active && (
                    <Typography color="error" variant="caption">
                      {errors.is_active}
                    </Typography>
                  )}
                </FormControl>
              </Box>
              <Box mt={2} display="flex" justifyContent="center" spacing={2}>
                <StyledButton type="submit" variant="contained" disabled={isSubmitting}>
                  Guardar
                </StyledButton>
                <Button variant="outlined" color="secondary" onClick={onClose}>
                  Cancelar
                </Button>
              </Box>
            </Form>
          </Box>
        </FormikProvider>
      </Box>
    </>
  );
};

export default EditarPerfiles;
