import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useMemo, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Button,
  Grid,
  Stack,
  Typography,
  Dialog,
  DialogContent,
  DialogActions,
  IconButton,
  Box,
  Card,
  TextField,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import { useAdmin } from "@/contexts/AdminContext";
import { useApp } from "@/contexts/AppContext";
import useFirestore from "@/hooks/firestore.jsx";
import Autocomplete from "@mui/material/Autocomplete";

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  margin: theme.spacing(0.5),
  backgroundColor: theme.palette.primary.main,
  borderRadius: theme.shape.borderRadius,
  transition: "background-color 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.dark,
  },
}));

const FormContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(3),
}));

const EditarAdmin = ({ usuarioSeleccionado, onClose }) => {
  const { updtUser } = useAdmin();
  const { App, token, configCollections } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const nombre_aplicativo = App?.username || "";
  const [selectedCountry, setSelectedCountry] = useState("521");
  const [inputValue, setInputValue] = useState("");
  const [userLista, setUserLista] = useState([]);
  const [usePerfilExistente, setUsePerfilExistente] = useState(true);
  const [selectedOption, setSelectedOption] = useState(null);

  const { perfil_access } = configCollections || {};

  useEffect(() => {
    if (usuarioSeleccionado?.userbot) {
      const match = usuarioSeleccionado.userbot.match(/^(\d{1,3})(\d+)$/);
      if (match) {
        setSelectedCountry(match[1]);
        formik.setFieldValue("phone", match[2]);
      }
      formik.setFieldValue("perfil_acess_id", usuarioSeleccionado.perfil_acess_id || "");
    }
  }, [usuarioSeleccionado]);

  const formik = useFormik({
    initialValues: {
      phone: "",
      perfil_acess_id: "",
    },
    validationSchema: Yup.object().shape({
      phone: Yup.string()
        .matches(/^\+?[1-9]\d{1,9}$/, "Ingrese un número de teléfono válido")
        .required("El número de teléfono es obligatorio"),
    }),
    onSubmit: async (values, { setErrors }) => {
      try {
        const phoneNumber = values.phone.replace(/[^0-9]/g, "");
        const updatedAdmin = {
          idbot: App.idbot,
          userbot_id: usuarioSeleccionado.userbot_id,
          userbot: selectedCountry + phoneNumber,
          perfil_acess_id: values.perfil_acess_id,
          modified_by: nombre_aplicativo,
        };

        const response = await updtUser(token, updatedAdmin);

        if (response.codigo === "000") {
          enqueueSnackbar("Usuario actualizado exitosamente.", { variant: "success" });
          onClose(); // Cerrar modal o diálogo
        } else {
          enqueueSnackbar("Error al actualizar el Usuario: " + response.mensaje, {
            variant: "error",
          });
        }
      } catch (error) {
        console.error("Error al actualizar el Usuario:", error);
        setErrors({ submit: "Error al actualizar el Usuario." });
        enqueueSnackbar("Error al actualizar el Usuario.", { variant: "error" });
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
    label: user.name_perfil,
    value: user.perfil_acess_id,
  }));

  const { values, errors, touched, handleSubmit, setFieldValue } = formik;

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };

  const handleChangePhone = (e) => {
    setFieldValue("phone", e.target.value);
  };

  return (
    <FormContainer>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid item xs={12} md={14}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" component="h2" gutterBottom>
                    Editar Usuario
                  </Typography>
                </Box>

                <CountryPhoneInput
                  selectedCountry={selectedCountry}
                  onCountryChange={handleCountryChange}
                  phone={values.phone}
                  disabled={true}
                  onPhoneChange={handleChangePhone}
                  error={Boolean(touched.phone && errors.phone)}
                  helperText={touched.phone && errors.phone}
                />

                {/* <FormControlLabel
                  control={
                    <Checkbox
                      checked={usePerfilExistente}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setUsePerfilExistente(checked);
                        if (!checked) {
                          setFieldValue("perfil_acess_id", "");
                          setInputValue("");
                          setSelectedOption(null);
                        }
                      }}
                      name="usePerfilExistente"
                      color="primary"
                    />
                  }
                  label="Usar conf. de un perfil existente"
                /> */}

                <Autocomplete
                  id="autocomplete-perfil"
                  fullWidth
                  options={lista}
                  getOptionLabel={(option) => option.label}
                  value={selectedOption}
                  onChange={(event, value) => {
                    setSelectedOption(value);
                    setFieldValue("perfil_acess_id", value ? value.value : "");
                  }}
                  inputValue={inputValue}
                  onInputChange={(event, newInputValue) => {
                    setInputValue(newInputValue);
                  }}
                  disabled={!usePerfilExistente}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="*Seleccionar réplica de perfil"
                      error={Boolean(touched.perfil_acess_id && errors.perfil_acess_id)}
                      helperText={touched.perfil_acess_id && errors.perfil_acess_id}
                    />
                  )}
                />

                <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                  <IconButton type="submit" disabled={formik.isSubmitting}>
                    <GuardarIcon width="48" height="48" />
                  </IconButton>
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Form>
      </FormikProvider>
    </FormContainer>
  );
};

export default EditarAdmin;
