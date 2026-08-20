import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { useState, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Button,
  Box,
  Stack,
  Grid,
  FormControlLabel,
  Autocomplete,
  Checkbox,
  TextField,
  Typography,
  CssBaseline,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useAdmin } from "@/contexts/AdminContext";
import { useApp } from "@/contexts/AppContext";
import useFirestore from "@/hooks/firestore.jsx";

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));
const AgregarPerfil = () => {
  const { createPerfilAcces } = useAdmin(); // Renombrado a `addPerfil` según el contexto
  const { token, App, configCollections } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const nombre_aplicativo = App?.username || "";
  const idbot = App?.idbot || 0;
  const [usePerfilExistente, setUsePerfilExistente] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [selectedOption, setSelectedOption] = useState(null);
  const [userLista, setUserLista] = useState([]);
  const { perfil_access } = configCollections || {};

  const [isSubmitting, setIsSubmitting] = useState(false);

  const AgregarPerfilSchema = Yup.object().shape({
    name_perfil: Yup.string()
      .required("El nombre del perfil es necesario")
      .min(3, "El nombre debe tener al menos 3 caracteres")
      .max(20, "El nombre no puede exceder los 20 caracteres"),
    // descr_perfil: Yup.string()
    //   .required("La descripción del perfil es necesaria")
    //   .min(5, "La descripción debe tener al menos 5 caracteres")
    //   .max(200, "La descripción no puede exceder los 200 caracteres"),
    // is_active: Yup.boolean().required("El estado de actividad es necesario"),
  });

  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone", temp_phone);
  };

  const formik = useFormik({
    initialValues: {
      name_perfil: "",
      // descr_perfil: "",
      // is_active: 1, // Por defecto activo
      perfil_acess_id: "",
    },
    validationSchema: AgregarPerfilSchema,
    onSubmit: async (values, { setErrors, resetForm }) => {
      try {
        setIsSubmitting(true);

        const newPerfil = {
          name_perfil: values.name_perfil,
          descr_perfil: "descr_perfil",
          is_active: 1,
          createdby: nombre_aplicativo,
          modifiedon: new Date().toISOString(),
          modifiedby: nombre_aplicativo,
          idbot: idbot,
        };

        const payload = {
          datos: newPerfil,
          perfilSelec: values.perfil_acess_id,
          idbot_or: idbot,
        };

        const perfilInsert = await createPerfilAcces(token, payload);
        // console.log("perfilInsert ", perfilInsert.resultado);
        // setPerfil(perfilInsert.resultado);
        setUsePerfilExistente(false);
        setInputValue("");
        setSelectedOption(null);
        enqueueSnackbar("Perfil agregado exitosamente.", { variant: "success" });
        resetForm();
      } catch (error) {
        console.error("Error al agregar el perfil:", error);
        setErrors({ submit: "Error al agregar el perfil." });
        enqueueSnackbar("Error al agregar el perfil.", { variant: "error" });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const collectionCatUsers = useMemo(
    () => ({
      ...perfil_access,
      updateContext: setUserLista,
    }),
    [setUserLista, perfil_access],
  );
  const { rowsMap: usuarios } = useFirestore(collectionCatUsers);
  const listaUsuarios = Array.from(usuarios.values());
  const lista = listaUsuarios.map((user) => ({
    label: user.name_perfil, // lo que se muestra
    value: user.perfil_acess_id, // lo que se guarda
  }));

  const { errors, touched, handleSubmit, getFieldProps, setFieldValue } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              // minHeight: '100vh',
              p: 3,
            }}
          >
            <Box
              sx={{
                width: "100%",
                maxWidth: 600,
                p: 3,
                boxShadow: 3,
                borderRadius: 2,

                backgroundColor: "background.paper",
              }}
            >
              <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
                <Typography variant="h5" gutterBottom align="center">
                  Agregar Nuevo Perfil
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Nombre del Perfil"
                      {...getFieldProps("name_perfil")}
                      error={Boolean(touched.name_perfil && errors.name_perfil)}
                      helperText={touched.name_perfil && errors.name_perfil}
                    />
                  </Grid>
                  {/* <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Descripción del Perfil"
                      {...getFieldProps("descr_perfil")}
                      error={Boolean(touched.descr_perfil && errors.descr_perfil)}
                      helperText={touched.descr_perfil && errors.descr_perfil}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      select
                      label="Estado de Actividad"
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
                  </Grid> */}
                  <Grid item xs={12}>
                    <Autocomplete
                      id="autocomplete-perfil"
                      fullWidth
                      options={lista}
                      getOptionLabel={(option) => option.label}
                      value={selectedOption} // Valor visual seleccionado
                      onChange={(event, value) => {
                        setSelectedOption(value); // Actualiza la opción visual
                        setFieldValue("perfil_acess_id", value ? value.value : "");
                      }}
                      inputValue={inputValue}
                      onInputChange={(event, newInputValue) => {
                        setInputValue(newInputValue);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="*Seleccionar réplica de perfil"
                          error={Boolean(touched.perfil_acess_id && errors.perfil_acess_id)}
                          helperText={touched.perfil_acess_id && errors.perfil_acess_id}
                        />
                      )}
                    />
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
            </Box>
          </Box>
        </FormikProvider>
      </Box>
    </>
  );
};

export default AgregarPerfil;
