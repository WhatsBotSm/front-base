import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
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
import dayjs from "dayjs";
import "dayjs/locale/es";

export default function PanelProductosedit({ onClose, producto, isEditing = true }) {
  const updateProductSchema = Yup.object().shape({
    status_prod: Yup.string().required("El estado del producto es necesario"),
    id_cat_prod: Yup.number().required("Debe seleccionar una categoria"),
    name_prod: Yup.string().required("El nombre es necesario"),
    price: Yup.number()
      .required("El precio es necesario")
      .min(1, "El precio no puede ser menor a 1"),
    //descuento_id: Yup.number().required("El ID es necesario").min(0, "El ID no puede ser negativo"),
    nivel_max: Yup.number().min(1, "El nivel máximo no puede ser menor a 1"),
    nivel_min: Yup.number().min(1, "El nivel mínimo no puede ser menor a 1"),
  });

  const estado = [
    { code: "Inactivo", label: "Inactivo" },
    { code: "Activo", label: "Activo" },
  ];

  const { App, token } = useApp();
  const idbot = App?.idbot || 0;
  const { actProducto, categorias } = useProducto();
  const { enqueueSnackbar } = useSnackbar();
  const [inputValueCat, setInputValueCat] = useState("");
  const [FilePreview, setFilePreview] = useState([]);

  const deleteFileFromStorage = async (fileName) => {
    try {
      const storage = getStorage();
      const imageRef = ref(storage, `images/${fileName}`);
      await deleteObject(imageRef);
      console.log("Imagen eliminada del Storage:", fileName);
    } catch (error) {
      console.error("Error al eliminar imagen:", error);
    }
  };

  //const listaArrDesc = Array.from(listaDescuento.values());
  const listaArrcat = Array.from(categorias.values());

  const handleIChangeCategoria = (event, newInputValue) => {
    event ? setInputValueCat(newInputValue) : "";
  };

  const categoria = listaArrcat?.find((cat) => cat.id_cat_prod === producto?.id_cat_prod) || {
    name_cat: "sin datos",
  };

  useEffect(() => {
    if (!inputValueCat) {
      setInputValueCat(categoria.name_cat);
    }
    if (producto?.img && FilePreview.length === 0) {
      setFilePreview([{ src: producto.img, isURL: true }]);
      formik.setFieldValue("img", producto.img);
    }
  }, [producto]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_producto: producto?.id_producto || "",
      status_prod: producto?.status_prod || "",
      name_prod: producto?.name_prod || "",
      descrip: producto?.descrip || "",
      img: producto?.img || "",
      price: producto?.price || "",
      price_unit: producto?.costo_por_pieza || "",
      descuento_id: producto?.descuento_id || 0,
      cantid_prod: producto?.cantidad_disponible || "",
      id_cat_prod: producto?.id_cat_prod || "",
      nivel_min: producto?.nivel_min || "",
      nivel_max: producto?.nivel_max || "",
      fecha_de_compra: producto?.fecha_de_compra
        ? dayjs.unix(producto.fecha_de_compra.seconds).format("YYYY-MM-DD")
        : null,
      // fecha_caducidad: producto?.fecha_caducidad
      //   ? dayjs.unix(producto.fecha_caducidad.seconds).format('YYYY-MM-DD')
      //   : null,
      ubicacion: producto?.ubicacion || "",
      //cantidad_comprada: producto?.cantidad_comprada || '',
      //cantid_prod: producto?.cantid_prod || producto?.cantidad_disponible || '',
    },
    validationSchema: updateProductSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        let idbot = App?.idbot || 0;

        const producto = {
          idbot: idbot,
          ...values,
          price: Number(values.price),
          cantid_prod: Number(values.cantid_prod),
          descuento_id: Number(values.descuento_id),
          img: String(values.img),
          nivel_min: Number(values.nivel_min),
          nivel_max: Number(values.nivel_max),
        };
        if (!producto.img || producto.img === "http://image.png") {
          delete producto.img;
        }
        // let inventario = {
        //   id_inventario: producto.id_inventario,
        //   //cantidad_comprada: Number(values.cantidad_comprada),
        //   ubicacion: values.ubicacion,
        //   fecha_de_compra: values.fecha_de_compra,
        //   // fecha_caducidad: values.fecha_caducidad,
        //   cantidad_disponible: Number(values.cantidad_disponible),
        // };
        let inventario = {
          id_inventario: producto.id_inventario,
          ubicacion: values.ubicacion,
          fecha_de_compra: values.fecha_de_compra,
          cantidad_disponible: Number(values.cantid_prod),
          costo_por_pieza: values.price_unit,
        };
        console.log("Datos enviados:", { producto, inventario });

        const id_prod = producto.id_producto;
        await actProducto(token, id_prod, producto, inventario);

        enqueueSnackbar("El Producto e Inventario fueron actualizados correctamente", {
          variant: "success",
        });

        resetForm();
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el Producto e Inventario: " + error.message, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps } = formik;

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

      if (previousFile.isURL && previousFile.src) {
        deleteFileFromFirebaseURL(previousFile.src);
      }

      // 🔵 Si era un archivo local (previo), elimínalo también
      if (!previousFile.isURL && previousFile.name) {
        deleteFileFromStorage(previousFile.name);
      }

      setFilePreview([]); // limpia el estado
    }

    setFilePreview([file]);
    formik.setFieldValue("img", file.downloadURL);

    if (producto?.id_producto) {
      uploadFileToStorage(file, producto.id_producto);
    }
  };

  const deleteFileFromFirebaseURL = async (url) => {
    try {
      const storage = getStorage();
      const decodedUrl = decodeURIComponent(url.split("?")[0]);
      const baseUrl = "https://firebasestorage.googleapis.com/v0/b/";
      const bucketPath = decodedUrl.replace(baseUrl, "").split("/o/")[1];
      const fullPath = bucketPath.replaceAll("%2F", "/");

      const fileRef = ref(storage, fullPath);
      await deleteObject(fileRef);
      console.log("Imagen anterior eliminada de Firebase");
    } catch (error) {
      console.error("Error al eliminar imagen anterior:", error);
    }
  };

  const uploadFileToStorage = (file, id_producto) => {
    const storage = getStorage();
    const path = `images/id_bot_${idbot}/productos_bot_${id_producto}/${file.name}`;
    const storageRef = ref(storage, path);
    const metadata = { contentType: "image/jpeg" };
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on(
      "state_changed",
      null,
      (error) => {
        console.error("Error al subir imagen:", error);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          formik.setFieldValue("img", downloadURL);
          setFilePreview([{ isURL: true, src: downloadURL }]);
        });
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
      return (
        <div>
          {FilePreview.map((item, index) => {
            const imageSrc = item.isURL ? item.src : URL.createObjectURL(item);
            if (!imageSrc || imageSrc.includes("http://image.png")) return null;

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
                  src={imageSrc}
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
        </div>
      );
    }
    return null;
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
                    Actualizar Producto
                  </Typography>
                </Box>

                {/* Primera fila: Nombre y Categoría del Producto */}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <Autocomplete
                    id="combo-box-demo"
                    fullWidth
                    inputValue={inputValueCat}
                    onInputChange={handleIChangeCategoria}
                    options={listaArrcat}
                    getOptionLabel={(option) => option.name_cat}
                    onChange={(event, newValue) => {
                      formik.setFieldValue("id_cat_prod", newValue ? newValue.id_cat_prod : "");
                    }}
                    // Asignar los props de Formik
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Categoria producto"
                        {...getFieldProps("id_cat_prod")}
                        error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                        helperText={touched.id_cat_prod && errors.id_cat_prod}
                      />
                    )}
                    value={
                      listaArrcat.find((cat) => cat.id_cat_prod === values.id_cat_prod) || null
                    }
                  />
                  <TextField
                    fullWidth
                    label="Nombre del Producto"
                    {...getFieldProps("name_prod")}
                    error={Boolean(touched.name_prod && errors.name_prod)}
                    helperText={touched.name_prod && errors.name_prod}
                  />

                  <TextField
                    fullWidth
                    label="Precio Venta"
                    type="number"
                    rows={4}
                    {...getFieldProps("price")}
                    error={Boolean(touched.price && errors.price)}
                    helperText={touched.price && errors.price}
                  />

                  {/* <TextField
                    fullWidth
                    label="Cantidad Comprada"
                    inputProps={{ maxLength: 50 }}
                    {...getFieldProps('cantidad_comprada')}
                    error={Boolean(touched.cantidad_comprada && errors.cantidad_comprada)}
                    helperText={touched.cantidad_comprada && errors.cantidad_comprada}
                  /> */}
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  {/* <TextField
                    fullWidth
                    label="Cantidad Actual"
                    type="number"
                    {...getFieldProps('cantid_prod')}
                    error={Boolean(touched.cantid_prod && errors.cantid_prod)}
                    helperText={touched.cantid_prod && errors.cantid_prod}
                  /> */}

                  {/* <DatePicker
                    label="Fecha de Compra"
                    value={formik.values.fecha_de_compra ? dayjs(formik.values.fecha_de_compra) : null}
                    onChange={(newValue) => {
                      formik.setFieldValue(
                        'fecha_de_compra',
                        newValue ? newValue.format('YYYY-MM-DD') : null
                      );
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(formik.touched.fecha_de_compra && formik.errors.fecha_de_compra),
                        helperText: formik.touched.fecha_de_compra && formik.errors.fecha_de_compra,
                      },
                    }}
                  /> */}
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  <TextField
                    rows={7}
                    fullWidth
                    label="Descripción"
                    multiline
                    {...getFieldProps("descrip")}
                    error={Boolean(touched.descrip && errors.descrip)}
                    helperText={touched.descrip && errors.descrip}
                  />

                  <Stack direction={{ xs: "row", sm: "column" }} spacing={{ xs: 3, sm: 1.6 }}>
                    {/* <TextField
                      fullWidth
                      label="Precio Compra"
                      type="number"
                      {...formik.getFieldProps('price_unit')}
                      error={Boolean(formik.touched.price_unit && formik.errors.price_unit)}
                      helperText={formik.touched.price_unit && formik.errors.price_unit}
                      inputProps={{ min: 0, maxLength: 10, step: 1 }}
                    /> */}
                    <TextField
                      select
                      fullWidth
                      label="Estado del producto"
                      SelectProps={{
                        native: true,
                      }}
                      {...getFieldProps("status_prod")}
                      error={Boolean(touched.status_prod && errors.status_prod)}
                      helperText={touched.status_prod && errors.status_prod}
                    >
                      {estado.map((option) => (
                        <option key={option.code} value={option.code}>
                          {option.label}
                        </option>
                      ))}
                    </TextField>
                    <TextField
                      fullWidth
                      label="Nivel mínimo"
                      type="number"
                      {...formik.getFieldProps("nivel_min")}
                      error={Boolean(touched.nivel_min && errors.nivel_min)}
                      helperText={touched.nivel_min && errors.nivel_min}
                      inputProps={{ min: 0, maxLength: 10, step: 1 }}
                    />
                    <TextField
                      fullWidth
                      label=" Nivel máximo"
                      type="number"
                      {...getFieldProps("nivel_max")}
                      error={Boolean(touched.nivel_max && errors.nivel_max)}
                      helperText={touched.nivel_max && errors.nivel_max}
                    />

                    {/* <TextField
                      fullWidth
                      label="Comision del Producto"
                      {...getFieldProps('comision')}
                      rows={4}
                      error={Boolean(touched.comision && errors.comision)}
                      helperText={touched.comision && errors.comision}
                    /> */}
                  </Stack>
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                  {/* <label>
                    <input type="checkbox" checked={habilitado} onChange={handleChange} />
                    Aplicar descuento
                  </label>
                  <Autocomplete
                    id="combo-box-demo"
                    fullWidth
                    inputValue={inputValue}
                    onInputChange={handleIChangeDescuento}
                    options={listaArrDesc}
                    disabled={!habilitado} // Deshabilitar el Autocomplete si no está habilitado
                    getOptionLabel={(option) => option.nombre}
                    onChange={(event, value) =>
                      formik.setFieldValue('descuento_id', value?.id_descuento)
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Descuento"
                        {...getFieldProps('descuento_id')}
                        error={Boolean(touched.descuento_id && errors.descuento_id)}
                        helperText={touched.descuento_id && errors.descuento_id}
                      />
                    )}
                  /> */}

                  {/* <TextField
                    fullWidth
                    label="Ubicación"
                    inputProps={{ maxLength: 50 }}
                    {...getFieldProps('ubicacion')}
                    error={Boolean(touched.ubicacion && errors.ubicacion)}
                    helperText={touched.ubicacion && errors.ubicacion}
                  /> */}
                  {/* <DatePicker
                    label="Fecha de Caducidad"
                    value={values.fecha_caducidad ? dayjs(values.fecha_caducidad) : null}
                    onChange={(newValue) => {
                      formik.setFieldValue(
                        'fecha_caducidad',
                        newValue ? newValue.format('YYYY-MM-DD') : null
                      );
                    }}
                    minDate={dayjs(values.fecha_caducidad)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: Boolean(touched.fecha_caducidad && errors.fecha_caducidad),
                        helperText: touched.fecha_caducidad && errors.fecha_caducidad
                      },
                    }}
                  /> */}
                </Stack>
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
                      value={values.img || ""}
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
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Form>
      </FormikProvider>
    </LocalizationProvider>
  );
}
