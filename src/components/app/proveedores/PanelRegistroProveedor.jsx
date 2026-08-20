import React, { useState } from "react";
import * as Yup from "yup";
import {
  Button,
  Box,
  Grid,
  TextField,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import { useProveedor } from "@/contexts/ProveedorContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

export default function RegistroProveedor() {
  const { App, token } = useApp();
  const idbot = App?.idbot || 0;
  const { insertProvider, proveedores: proveedores_ctx } = useProveedor();
  const { configCollections } = useApp();
  const proveedor = configCollections?.proveedor;

  const { enqueueSnackbar } = useSnackbar();

  const InsertProved = Yup.object().shape({
    nombre: Yup.string().required("El nombre es obligatorio").max(100, "Máximo 100 caracteres"),
    // razonSocial: Yup.string()
    //   .required("La razón social es obligatoria")
    //   .max(100, "Máximo 100 caracteres"),
    telefono: Yup.string()
      .matches(/^[0-9]+$/, "Solo se permiten números")
      .required("El teléfono es obligatorio"),
    email: Yup.string()
      .email("Correo electrónico no válido")
      .required("El correo electrónico es obligatorio"),
    calificacion: Yup.number()
      .typeError("La calificación debe ser un número")
      .min(1, "Mínimo 1")
      .max(5, "Máximo 5")
      .required("La calificación es obligatoria"),
    email_2: Yup.string().email("Correo electrónico no válido").notRequired(),
    telefono_2: Yup.string()
      .matches(/^[0-9]+$/, "Solo se permiten números")
      .notRequired(),
  });

  // Inicialización del formulario con Formik
  const formik = useFormik({
    initialValues: {
      nombre: "",
      direccion: "",
      razon_social: "",
      telefono: "",
      email: "",
      img_prov: "",
      calificacion: "",
      email_2: "",
      telefono_2: "",
    },
    validationSchema: InsertProved,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${values.telefono}`;
        let temp_phonePais2 = values.telefono_2 ? `${selectedCountry2}${values.telefono_2}` : "";

        const prov = {
          idbot: idbot,
          ...values,
          nombre: values.nombre,
          direccion: values.direccion,
          telefono: temp_phonePais,
          email: values.email,
          razon_social: values.razon_social,
          img_prov: String(values.img_prov) || "http://image.png/",
          calificacion: Number(values.calificacion),
          email_2: values.email_2,
          telefono_2: temp_phonePais2,
        };
        console.log("Enviando proveedor:", prov);
        await insertProvider(token, prov);
        enqueueSnackbar("El proveedor se registró correctamente", { variant: "success" });
        setSelectedCountry("521");
        setSelectedCountry2("521");
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al registrar el proveedor: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const {
    values,
    errors,
    touched,
    isSubmitting,
    setValues,
    handleSubmit,
    getFieldProps,
    resetForm,
    setFieldValue,
  } = formik;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      formik.setFieldValue("img_prov", file.name);
      //
    }
  };

  const handleFileUpload = (file) => {
    const storage = getStorage();
    const storageRef = ref(storage, `images/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on("state_changed", null, null, async () => {
      const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
      formik.setFieldValue("img_prov", downloadURL);
    });
  };

  //Telefono
  const [selectedCountry, setSelectedCountry] = useState("521");
  const handleCountryChange1 = (e) => {
    event ? setSelectedCountry(e.target.value) : "";
  };
  const handleChange1 = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("telefono", temp_phone);
  };

  //Telfono 2
  const [selectedCountry2, setSelectedCountry2] = useState("521");
  const handleCountryChange2 = (e) => {
    event ? setSelectedCountry2(e.target.value) : "";
  };
  const handleChange2 = (e) => {
    let temp_phone2 = e.target.value;
    setFieldValue("telefono_2", temp_phone2);
  };

  //SI es un archivo no png etc, marcara error
  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography variant="h5" mb={4}>
        Registrar Proveedor
      </Typography>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
          <Grid container spacing={3} justifyContent="center">
            <Grid item xs={6.0}>
              <TextField
                fullWidth
                label="*Nombre del Proveedor"
                {...getFieldProps("nombre")}
                error={Boolean(touched.nombre && errors.nombre)}
                helperText={touched.nombre && errors.nombre}
                inputProps={{ maxLength: 30 }}
              />
            </Grid>

            <Grid item xs={6.0}>
              <TextField
                fullWidth
                label="*Razón Social"
                {...getFieldProps("razon_social")}
                error={Boolean(touched.razon_social && errors.razon_social)}
                helperText={touched.razon_social && errors.razon_social}
                inputProps={{ maxLength: 50 }}
              />
            </Grid>

            <Grid item xs={6.0}>
              <TextField
                rows={5.2}
                fullWidth
                label="*Dirección"
                multiline
                {...getFieldProps("direccion")}
                error={Boolean(touched.direccion && errors.direccion)}
                helperText={touched.direccion && errors.direccion}
              />
            </Grid>

            {/* correo */}
            <Grid item xs={6.0}>
              <Box sx={{ display: "flex", alignItems: "end", mt: 1, gap: 3 }}>
                <CountryPhoneInput
                  selectedCountry={selectedCountry}
                  onCountryChange={handleCountryChange1}
                  phone={values.telefono}
                  onPhoneChange={handleChange1}
                  error={Boolean(errors.telefono)}
                  helperText={touched.telefono && errors.telefono}
                  label="*Número 1"
                />
              </Box>

              {/* Correo 2 */}
              <Box sx={{ display: "flex", alignItems: "end", mt: 1, gap: 3 }}>
                <CountryPhoneInput
                  selectedCountry={selectedCountry2}
                  onCountryChange={handleCountryChange2}
                  phone={values.telefono_2}
                  onPhoneChange={handleChange2}
                  error={Boolean(errors.telefono_2)}
                  helperText={touched.telefono_2 && errors.telefono_2}
                  label="Número 2 (opcional)"
                />
              </Box>
            </Grid>

            <Grid item xs={6.0}>
              <TextField
                fullWidth
                label="*Correo 1"
                inputProps={{ maxLength: 30 }}
                {...getFieldProps("email")}
                error={Boolean(touched.email && errors.email)}
                helperText={touched.email && errors.email}
              />
            </Grid>

            <Grid item xs={6.0}>
              <TextField
                fullWidth
                label="Correo 2 (opcional)"
                inputProps={{ maxLength: 30 }}
                {...getFieldProps("email_2")}
                error={Boolean(touched.email_2 && errors.email_2)}
                helperText={touched.email_2 && errors.email_2}
              />
            </Grid>

            <Grid item xs={3.4}>
              <TextField
                fullWidth
                label="*Calificación del Proveedor"
                type="number"
                {...getFieldProps("calificacion")}
                inputProps={{ maxLength: 50, style: { textAlign: "center" } }}
                error={Boolean(touched.calificacion && errors.calificacion)}
                helperText={touched.calificacion && errors.calificacion}
              />
            </Grid>

            {/* Pre inserta imagen*/}
            <FormControl fullWidth>
              <InputLabel shrink htmlFor="image-upload">
                Sólo se permiten 3 imágenes
              </InputLabel>

              <Box sx={{ display: "flex", alignItems: "center", mt: 2.3 }}>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleImageChange}
                />

                <label htmlFor="image-upload" style={{ display: "block", textAlign: "center" }}>
                  <Button variant="contained" component="span" style={{ margin: "0 auto" }}>
                    Seleccionar imagen
                  </Button>
                </label>

                <TextField
                  fullWidth
                  value={values.img_prov ? values.img_prov : ""}
                  sx={{ ml: 2 }}
                  InputProps={{
                    readOnly: true,
                  }}
                />
              </Box>
            </FormControl>

            {/* Botón Guardar final abajo */}
            <Grid item xs={10} sx={{ textAlign: "center", mt: 4 }}>
              <IconButton type="submit" disabled={formik.isSubmitting}>
                <GuardarIcon width="48" height="48" />
              </IconButton>
            </Grid>
          </Grid>
        </Form>
      </FormikProvider>
    </Box>
  );
}
