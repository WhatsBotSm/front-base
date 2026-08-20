import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useProveedor } from "@/contexts/ProveedorContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import Image from "../../loadimage/ImagePreview.jsx";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import {
  Button,
  Box,
  Grid,
  Card,
  Autocomplete,
  Stack,
  TextField,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  styled,
} from "@mui/material";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "dayjs/locale/es";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

export default function PanelRegistroProvEdit({ onClose, proveedor, isEditing = true }) {
  const updInvallSchema = Yup.object().shape({
    nombre: Yup.string().required("El nombre es obligatorio").max(100, "Máximo 100 caracteres"),
    telefono: Yup.string()
      .matches(/^[0-9]+$/, "Solo se permiten números")
      .required("El teléfono es obligatorio")
      .max(14, "Máximo 10 dígitos"),
    direccion: Yup.string().required("El nombre es obligatorio").max(100, "Máximo 100 caracteres"),
    calificacion: Yup.number()
      .typeError("La calificación debe ser un número")
      .min(1, "Mínimo 1")
      .max(5, "Máximo 5")
      .required("La calificación es obligatoria"),
    email: Yup.string()
      .email("Correo electrónico no válido")
      .required("El correo electrónico es obligatorio")
      .max(100, "Máximo 100 caracteres"),
    email_2: Yup.string()
      .email("Correo electrónico no válido")
      .notRequired()
      .max(100, "Máximo 100 caracteres"),
    telefono_2: Yup.string()
      .matches(/^[0-9]+$/, "Solo se permiten números")
      .notRequired()
      .max(14, "Máximo 10 dígitos"),
  });

  // const estado = [
  //   { code: "Inactivo", label: "Inactivo" },
  //   { code: "Activo", label: "Activo" },
  // ];

  const { App, token } = useApp();
  const idbot = App?.idbot || 0;
  const { actProveedor, nombres } = useProveedor();
  const { enqueueSnackbar } = useSnackbar();
  const [inputValue, setInputValue] = useState("0");
  const [ImagePreview, setImagePreview] = useState("");
  const [FilePreview, setFilePreview] = useState([]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_proveedor: proveedor?.id_proveedor || "",
      nombre: proveedor?.nombre || "",
      direccion: proveedor?.direccion || "",
      telefono: proveedor?.telefono || "",
      img_prov: proveedor?.img_prov || "default",
      email: proveedor?.email || "",
      razon_social: proveedor?.razon_social || "",
      calificacion: proveedor?.calificacion || "",
      email_2: proveedor?.email_2 || "",
      telefono_2: proveedor?.telefono_2 || "",
    },
    validationSchema: updInvallSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        let idbot = App?.idbot || 0;

        const proveedor = {
          idbot: idbot,
          ...values,
          nombre: String(values.nombre),
          direccion: String(values.direccion),
          telefono: String(values.telefono),
          email: String(values.email),
          razon_social: String(values.razon_social),
          img_prov: String(values.img_prov) || "http://i mage.png",
          calificacion: Number(values.calificacion),
          email_2: String(values.email_2),
          telefono_2: String(values.telefono_2),
        };

        console.log("Datos enviados:", { proveedor });

        const id_prov = proveedor.id_proveedor;

        if (!App?.idbot) {
          enqueueSnackbar("Error: no se encontró el ID del bot (idbot).", { variant: "error" });
          return;
        }
        await actProveedor(token, id_prov, proveedor);

        enqueueSnackbar("El Proveedor fue actualizado correctamente", {
          variant: "success",
        });

        resetForm();
        setInputValue(0);
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el Proveedor: " + error.message, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps } = formik;

  const deleteFileFromStorage = async (fileName) => {
    const storage = getStorage();
    await deleteObject(ref(storage, `images/${fileName}`));
  };

  const handleUploadError = (error) => {
    console.error("Error al subir la imagen:", error);
    enqueueSnackbar("Error al subir la imagen", { variant: "error" });
  };

  const onChange = (event) => {
    const files = Array.from(event.target.files);

    files.forEach((file) => {
      if (file instanceof File) {
        handleFileUpload(file);
      } else {
        console.error("El objeto no es un archivo válido.");
      }
    });

    event.target.value = null;
  };

  const handleFileUpload = (file) => {
    if (FilePreview.length > 0) {
      const previousFile = FilePreview[0];
      deleteFileFromStorage(previousFile.name);
    }

    setFilePreview([file]);
    formik.setFieldValue("img", file.name);
    uploadFileToStorage(file);
  };

  const uploadFileToStorage = (file) => {
    const storage = getStorage();
    const metadata = {
      contentType: "image/jpeg",
    };

    const storageRef = ref(storage, "images/" + file.name);
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        switch (snapshot.state) {
          case "paused":
            break;
          case "running":
            break;
        }
      },
      (error) => {
        handleUploadError(error);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          formik.setFieldValue("img", downloadURL);
        });
        // getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => { });
      },
    );
  };

  const handleRemoveClick = (index) => {
    const list = [...FilePreview];
    list.splice(index, 1);
    setFilePreview(list);
  };

  const fileData = () => {
    if (FilePreview.length > 0) {
      const settings = {
        dots: true,
        infinite: false,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
      };

      return (
        <div>
          <Slider {...settings}>
            {FilePreview.map((item, index) => {
              return (
                <div
                  key={index}
                  style={{
                    position: "relative",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "300px",
                  }}
                >
                  <span
                    onClick={() => handleRemoveClick(index)}
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      cursor: "pointer",
                      fontSize: "20px",
                      zIndex: 52,
                      color: "black",
                    }}
                  >
                    <i className="fas fa-times"></i>
                  </span>
                  <img
                    src={URL.createObjectURL(item)}
                    alt={`Preview ${index}`}
                    style={{
                      maxWidth: "100%",
                      maxHeight: "300px",
                      objectFit: "contain",
                      boxSizing: "border-box",
                      margin: "0 auto",
                      display: "block",
                    }}
                  />
                </div>
              );
            })}
          </Slider>
        </div>
      );
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid item xs={12} md={12}>
            <Card sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" component="h2" gutterBottom>
                    Actualizar Proveedor
                  </Typography>
                </Box>

                {/* Primera fila: Nombre y Categoría del Producto */}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 3 }}>
                  <TextField
                    fullWidth
                    label="Nombre"
                    {...getFieldProps("nombre")}
                    error={Boolean(touched.nombre && errors.nombre)}
                    helperText={touched.nombre && errors.nombre}
                  />

                  <TextField
                    fullWidth
                    label="Razón Social"
                    {...getFieldProps("razon_social")}
                    error={Boolean(touched.razon_social && errors.razon_social)}
                    helperText={touched.razon_social && errors.razon_social}
                  />
                </Stack>

                {/* Descripcion jon  */}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 3 }}>
                  <Grid item xs={6}>
                    <TextField
                      rows={5.5}
                      fullWidth
                      label="Dirección"
                      multiline
                      {...getFieldProps("direccion")}
                      error={Boolean(touched.direccion && errors.direccion)}
                      helperText={touched.direccion && errors.direccion}
                    />
                  </Grid>

                  <Grid item xs={6.0}>
                    <Box sx={{ display: "flex", alignItems: "end", mt: 2, gap: 2 }}>
                      <TextField
                        rows={7}
                        fullWidth
                        label="Telefono"
                        {...getFieldProps("telefono")}
                        error={Boolean(touched.telefono && errors.telefono)}
                        helperText={touched.telefono && errors.telefono}
                      />
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "end", mt: 2, gap: 2 }}>
                      <TextField
                        fullWidth
                        label="Teléfono 2"
                        {...getFieldProps("telefono_2")}
                        error={Boolean(touched.telefono_2 && errors.telefono_2)}
                        helperText={touched.telefono_2 && errors.telefono_2}
                      />
                    </Box>
                  </Grid>
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 3 }}>
                  <TextField
                    fullWidth
                    label="Correo Electronico"
                    {...getFieldProps("email")}
                    error={Boolean(touched.email && errors.email)}
                    helperText={touched.email && errors.email}
                  />

                  <TextField
                    fullWidth
                    label="Correo Electrónico 2"
                    {...getFieldProps("email_2")}
                    error={Boolean(touched.email_2 && errors.email_2)}
                    helperText={touched.email_2 && errors.email_2}
                  />
                </Stack>

                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <Grid item xs={3.4}>
                    <TextField
                      fullWidth
                      label="Calificación"
                      type="number"
                      {...getFieldProps("calificacion")}
                      inputProps={{ maxLength: 50, style: { textAlign: "center" } }}
                      error={Boolean(touched.calificacion && errors.calificacion)}
                      helperText={touched.calificacion && errors.calificacion}
                    />
                  </Grid>
                </Box>

                {/* Subir Imagen */}
                <FormControl fullWidth>
                  <InputLabel shrink htmlFor="image-upload">
                    Sólo se permiten 3 imágenes
                  </InputLabel>
                  <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={onChange}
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
                {fileData()}

                {/* Botón Insertar Información */}
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                  <IconButton type="submit" disabled={formik.isSubmitting}>
                    <GuardarIcon width="48" height="48" />
                  </IconButton>

                  <IconButton onClick={onClose}>
                    <CancelarIcon width="48" height="48" />
                  </IconButton>
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Form>
      </FormikProvider>
    </LocalizationProvider>
  );
}
