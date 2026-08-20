import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useMemo } from "react";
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

const FormContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  // minHeight: '100vh',
  padding: theme.spacing(3),
}));

const FormBox = styled(Box)(({ theme }) => ({
  backgroundColor: "white",
  padding: theme.spacing(4),
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[5],
  width: "100%",
  maxWidth: "500px",
  [theme.breakpoints.down("xs")]: {
    padding: theme.spacing(2),
  },
}));

const RegistroAdmin = () => {
  const { createAdminUser } = useAdmin();
  const { App, token, configCollections } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const nombre_aplicativo = App?.username || "";
  const [selectedCountry, setSelectedCountry] = useState("521");
  const [inputValue, setInputValue] = useState("");
  const [userLista, setUserLista] = useState([]);
  const { perfil_access } = configCollections || {};
  const [usePerfilExistente, setUsePerfilExistente] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  const [open, setOpen] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone", temp_phone);
  };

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
    onSubmit: async (values, { setErrors, resetForm }) => {
      try {
        const phoneNumber = values.phone.replace(/[^0-9]/g, ""); // solo números
        const newAdmin = {
          idbot: App.idbot,
          userbot: selectedCountry + phoneNumber,
          created_by: nombre_aplicativo,
          modified_by: nombre_aplicativo,
        };

        const payload = { datos: newAdmin, perfilSelec: values.perfil_acess_id };
        // Llamada a la API
        const response = await createAdminUser(token, payload);

        // Manejo de la respuesta
        if (response.codigo === "000") {
          setCreatedUser(response.resultado);
          setOpen(true);
          enqueueSnackbar("Usuario creado exitosamente.", { variant: "success" });
        } else {
          enqueueSnackbar("Error al crear el Usuario: " + response.mensaje, { variant: "error" });
        }
        setUsePerfilExistente(false);
        setInputValue("");
        setSelectedOption(null); // 🔥 limpia visualmente el Autocomplete

        resetForm();
      } catch (error) {
        console.error("Error al crear el Usuario:", error);
        setErrors({ submit: "Error al crear el Usuario." });
        enqueueSnackbar("Error al crear el Usuario.", { variant: "error" });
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

  const { values, errors, touched, handleSubmit, setFieldValue, isSubmitting } = formik;

  const handleClose = () => {
    setOpen(false);
    setCreatedUser(null);
  };

  return (
    <FormContainer>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3.5}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" component="h2" gutterBottom>
                    Agregar Usuario
                  </Typography>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}></Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <CountryPhoneInput
                    selectedCountry={selectedCountry}
                    onCountryChange={handleCountryChange}
                    phone={values.phone}
                    onPhoneChange={handleChangePhone}
                    error={Boolean(touched.phone && errors.phone)}
                    helperText={touched.phone && errors.phone}
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={usePerfilExistente}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setUsePerfilExistente(checked);
                          if (!checked) {
                            // Limpiar selección si se desactiva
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
                  />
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
                </Stack>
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

      <Dialog open={open} onClose={handleClose}>
        <DialogContent>
          <Typography variant="h6" gutterBottom>
            Usuario Creado Exitosamente
          </Typography>
          {createdUser && (
            <>
              <Typography variant="body1">
                <strong>Nombre del Usuario:</strong> {createdUser.userbot}
              </Typography>
              <Typography variant="body1">
                <strong>Contraseña:</strong> {createdUser.passw_user}
              </Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </FormContainer>
  );
};

export default RegistroAdmin;
