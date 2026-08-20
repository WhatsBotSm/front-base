import React, { useState, useEffect, useMemo } from "react";
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import Autocomplete from "@mui/material/Autocomplete";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  CssBaseline,
} from "@mui/material";

import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import useFirestore from "@/hooks/firestore";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

export default function PanelProductos() {
  const { App, token, configCollections } = useApp();
  const idbot = App?.idbot || 0;
  const { saveProd, currentProd, updListaCat, categorias: categorias_ctx } = useProducto();
  const { listaDescuento } = useDescuento();
  // const [inputValue, setInputValue] = useState("0");
  const { enqueueSnackbar } = useSnackbar();
  // const [habilitado, setHabilitado] = useState(false);
  const { categorias_prod } = configCollections;
  const configCollection = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  // const [downloadURL, setDownloadURLs] = useState([]);
  // const { rowsMap: categorias, isLoading, fetchRows, lastVisible, error } = loadCollection;

  const {
    rowsMap: categorias,
    isLoading,
    fetchRows,
    lastVisible,
    error,
  } = useFirestore(configCollection);

  const [FilePreview, setFilePreview] = useState([]);
  const listaArrDesc = useMemo(() => Array.from(listaDescuento.values()), [listaDescuento]);
  const ListaCat = useMemo(() => Array.from(categorias.values()), [categorias_ctx]);
  const estado = [
    //{ code: 'Inactivo', label: 'Inactivo' },
    { code: "Activo", label: "Activo" },
  ];

  const [tipoCategoria, setTipoCategoria] = useState(null);

  const InsertProdschema = Yup.object().shape({
    id_cat_prod: Yup.string().required("La categoría es requerida"),
    //status_prod: Yup.string().required('El status es requerido'),
    name_prod: Yup.string()
      .transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
      .max(80, "El tipo de producto no puede exceder los 80 caracteres")
      .required("El nombre es necesario"),
    //descrip: Yup.string()
    // .transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
    // .max(300, "El tipo de producto no puede exceder los 300 caracteres")
    // .required("La descripción es necesaria"),
    price: Yup.number()
      .required("El precio es requerido")
      .min(1, "El precio no puede ser menor a 1"),
    //descuento_id: Yup.number().required("EL ID es requerido").min(0, "El ID no puede ser negativo"),
    cantid_prod: Yup.number()
      .required("La cantidad es requerida")
      .min(1, "La cantidad no debe ser menor a 1")
      .max(10000, "No se permiten cantidades superiores a 10,000"),
    ubicacion: Yup.string()
      //.transform((value) => (value ? value.replace(/\s+/g, " ").trim() : ""))
      .max(20, "La ubicación del producto no puede exceder los 20 caracteres"),
    //.required("La ubicación es necesaria"),
    //cantidad_comprada: Yup.number().required('La cantidad es requerida').min(1, 'La cantidad no debe ser negativa'),
    price_unit: Yup.number()
      .required("El precio es requerido")
      .min(1, "El precio no puede ser menor a 1"),
    fecha_caducidad: Yup.date()
      .nullable()
      .when("id_cat_prod", {
        is: () => tipoCategoria === "Producto perecedero",
        then: (schema) =>
          schema.required("La fecha de caducidad es requerida para productos perecederos"),
        otherwise: (schema) => schema.nullable(),
      }),
    //     .min(new Date(), 'La fecha de caducidad debe ser posterior a la fecha actual'),
    nivel_max: Yup.number().min(1, "El nivel máximo no puede ser menor a 1"),
    nivel_min: Yup.number().min(1, "El nivel mínimo no puede ser menor a 1"),
  });

  // const handleIChangeDescuento = (event, newInputValue) => {
  //   // event ? setInputValue(newInputValue) : '';
  //   setInputValue(String(newInputValue));
  // };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      status_prod: "Activo",
      name_prod: "",
      id_cat_prod: "",
      descrip: "",
      img: "",
      price: "",
      price_unit: "",
      // comision: '',
      descuento_id: 0,
      cantid_prod: "",
      nivel_min: "",
      nivel_max: "",
      // fecha_de_compra: dayjs().format("YYYY-MM-DD"),
      fecha_caducidad: null,
      ubicacion: "",
      //cantidad_comprada: '',
    },
    validationSchema: InsertProdschema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const producto = {
          ...values,
          idbot: idbot,
          price: Number(values.price),
          price_unit: Number(values.price_unit),
          // comision: Number(values.comision),
          cantid_prod: Number(values.cantid_prod),
          descuento_id: Number(values.descuento_id || 0),
          img: String(values.img) || "http://image.png",
          nivel_min: Number(values.nivel_min),
          nivel_max: Number(values.nivel_max),
          ubicacion: values.ubicacion,
          //cantidad_comprada: Number(values.cantidad_comprada)
        };
        //datos de inventario
        const inventario = {
          //cantidad_comprada: values.cantidad_comprada,
          ubicacion: producto.ubicacion,
          // fecha_caducidad: values.fecha_caducidad
          //   ? dayjs(values.fecha_caducidad).format("YYYY-MM-DD")
          //   : null,
          fecha_caducidad: values.fecha_caducidad
            ? dayjs(values.fecha_caducidad).format("YYYY-MM-DD")
            : null,
          // fecha_caducidad: values.fecha_caducidad,
          costo_por_pieza: producto.price_unit,
          cantidad_disponible: producto.cantid_prod,
        };
        await saveProd.mutateAsync({ token, producto, inventario });
        console.log("Inserción", producto);
        // setInputValue(0);
        enqueueSnackbar("El producto se ingreso correctamente", { variant: "success" });

        resetForm();
        setFilePreview([]);
      } catch (error) {
        console.log("error.values", error);
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar la información." + error.message, {
          variant: "error",
        });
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

  // const handleChange = (event) => {
  //   const isChecked = event.target.checked;
  //   setHabilitado(isChecked);
  //   setInputValue(isChecked ? "" : "");
  // };
  const onChange = (event) => {
    const files = Array.from(event.target.files);
    const file = files[0];

    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      enqueueSnackbar("Solo se permiten archivos JPG o PNG", { variant: "warning" });
      return;
    }

    setFilePreview([]);
    handleFileUpload(file);
  };

  const handleFileUpload = (file) => {
    const storage = getStorage();
    const metadata = {
      contentType: file.type || "image/jpeg",
    };

    const storageRef = ref(
      storage,
      `images/id_bot_${idbot}/productos_bot_${formik.values.id_producto || "temp"}/${file.name}`,
    );

    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on(
      "state_changed",
      null,
      (error) => {
        console.error("Error al subir:", error);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        formik.setFieldValue("img", downloadURL);
        setFilePreview([{ src: downloadURL, isURL: true }]);
      },
    );
  };

  useEffect(() => {
    if (currentProd?.id_producto) {
      for (const file of FilePreview) handleFileUpload(file);
    }
  }, [currentProd]);

  const handleRemoveClick = (index) => {
    const list = [...FilePreview];
    list.splice(index, 1); //Aquí se cambia el número de imágenes
    setFilePreview(list);
  };
  const fileData = () => {
    if (FilePreview.length > 0) {
      return (
        <div>
          {FilePreview.map((item, index) => {
            const imageSrc = item.isURL ? item.src : URL.createObjectURL(item);
            return (
              <div key={index} style={{ textAlign: "center" }}>
                <img
                  src={imageSrc}
                  alt={`Preview ${index}`}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "300px",
                    objectFit: "contain",
                  }}
                />
              </div>
            );
          })}
        </div>
      );
    }
  };

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
              <Grid item xs={12} md={8}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={3}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" component="h2" gutterBottom>
                        Registrar Producto
                      </Typography>
                    </Box>

                    {/* Primera fila: Nombre y Categoría del Producto */}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <Autocomplete
                        id="combo-box-demo"
                        fullWidth
                        options={ListaCat}
                        getOptionLabel={(option) => option.name_cat}
                        onChange={(event, newValue) => {
                          formik.setFieldValue("id_cat_prod", newValue ? newValue.id_cat_prod : "");
                          setTipoCategoria(newValue ? newValue.type_prod : null);

                          if (newValue?.type_prod !== "Producto perecedero") {
                            formik.setFieldValue("fecha_caducidad", null);
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            fullWidth
                            {...params}
                            label=" *Categoría del producto"
                            {...getFieldProps("id_cat_prod")}
                            error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                            helperText={touched.id_cat_prod && errors.id_cat_prod}
                          />
                        )}
                        value={
                          ListaCat.find((cat) => cat.id_cat_prod === formik.values.id_cat_prod) ||
                          null
                        }
                      />
                      <TextField
                        fullWidth
                        label=" *Nombre del producto"
                        {...getFieldProps("name_prod")}
                        error={Boolean(touched.name_prod && errors.name_prod)}
                        helperText={touched.name_prod && errors.name_prod}
                      />
                      <TextField
                        fullWidth
                        label=" *Precio venta"
                        type="number"
                        {...getFieldProps("price")}
                        error={Boolean(touched.price && errors.price)}
                        helperText={touched.price && errors.price}
                        inputProps={{ min: 0, maxLength: 10, step: 1 }}
                      />

                      {/* <TextField
                                        fullWidth
                                        label="*Cantidad Comprada"
                                        type="number"
                                        inputProps={{ maxLength: 50 }}
                                        {...getFieldProps('cantidad_comprada')}
                                        error={Boolean(touched.cantidad_comprada && errors.cantidad_comprada)}
                                        helperText={touched.cantidad_comprada && errors.cantidad_comprada}
                                    /> */}
                    </Stack>

                    {/* Segunda fila: Precio, nivel mínimo y nivel máximo */}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <TextField
                        fullWidth
                        label=" *Precio compra"
                        type="number"
                        {...getFieldProps("price_unit")}
                        error={Boolean(touched.price_unit && errors.price_unit)}
                        helperText={touched.price_unit && errors.price_unit}
                        inputProps={{ min: 0, maxLength: 10, step: 1 }}
                      />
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
                    </Stack>

                    {/* Descripción, fecha de compra, comisión y estatus */}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <TextField
                        fullWidth
                        label=" Descripción"
                        multiline
                        rows={7}
                        {...getFieldProps("descrip")}
                        inputProps={{ maxLength: 150 }}
                        error={Boolean(touched.descrip && errors.descrip)}
                        helperText={touched.descrip && errors.descrip}
                      />

                      <Stack direction={{ xs: "row", sm: "column" }} spacing={{ xs: 3, sm: 1.6 }}>
                        <TextField
                          fullWidth
                          label="Ubicación"
                          inputProps={{ maxLength: 50 }}
                          {...getFieldProps("ubicacion")}
                          error={Boolean(touched.ubicacion && errors.ubicacion)}
                          helperText={touched.ubicacion && errors.ubicacion}
                        />
                        <TextField
                          fullWidth
                          label=" *Cantidad Actual"
                          type="number"
                          {...getFieldProps("cantid_prod")}
                          error={Boolean(touched.cantid_prod && errors.cantid_prod)}
                          helperText={touched.cantid_prod && errors.cantid_prod}
                          inputProps={{ min: 1, step: 1 }}
                        />
                        {/* <TextField
                                            select
                                            fullWidth
                                            label="Estado del Producto"
                                            SelectProps={{
                                                native: true,
                                            }}
                                            {...getFieldProps('status_prod')}
                                            error={Boolean(touched.status_prod && errors.status_prod)}
                                            helperText={touched.status_prod && errors.status_prod}
                                            disabled={formik.values.status_prod === 'Activo'}
                                        >
                                            <option value="" />
                                            {estado.map((option) => (
                                                <option key={option.code} value={option.code}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </TextField>  */}
                        {tipoCategoria === "Producto perecedero" && (
                          <DatePicker
                            label="Fecha de Caducidad Actual"
                            value={values.fecha_caducidad ? dayjs(values.fecha_caducidad) : null}
                            onChange={(newValue) =>
                              setFieldValue(
                                "fecha_caducidad",
                                newValue ? newValue.format("YYYY-MM-DD") : null,
                              )
                            }
                            slotProps={{
                              textField: {
                                fullWidth: true,
                                error: Boolean(touched.fecha_caducidad && errors.fecha_caducidad),
                                helperText: touched.fecha_caducidad && errors.fecha_caducidad,
                              },
                            }}
                          />
                        )}
                        {/* <DatePicker
                                            label="Fecha de Compra"
                                            value={values.fecha_de_compra ? dayjs(values.fecha_de_compra) : null}
                                            onChange={(newValue) => setFieldValue('fecha_de_compra', newValue ? newValue.format('YYYY-MM-DD') : null)}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    error: Boolean(touched.fecha_de_compra && errors.fecha_de_compra),
                                                    helperText: touched.fecha_de_compra && errors.fecha_de_compra
                                                },
                                            }}
                                            clearable
                                        /> */}
                      </Stack>
                    </Stack>

                    {/* Descuento */}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 1 }}>
                      {/* <label>
                                        <input type="checkbox" checked={habilitado} onChange={handleChange} />
                                        Aplicar descuento
                                    </label>
                                    <Autocomplete
                                        id="descuento-autocomplete"
                                        inputValue={String(inputValue)}
                                        onInputChange={handleIChangeDescuento}
                                        fullWidth
                                        disabled={!habilitado}
                                        options={listaArrDesc}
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
                                        label="Comisión del producto"
                                        type="number"
                                        {...getFieldProps('comision')}
                                        error={Boolean(touched.comision && errors.comision)}
                                        helperText={touched.comision && errors.comision}
                                        inputProps={{ min: 0, maxLength: 10, step: 1 }}
                                    /> */}
                    </Stack>

                    {/* Subir Imagen */}
                    {/* MIGRAR A NEXTCLOUD*/}
                    <FormControl fullWidth>
                      <InputLabel shrink htmlFor="image-upload">
                        Sólo se permiten 3 imágenes
                      </InputLabel>
                      <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
                        <input
                          id="image-upload"
                          type="file"
                          accept=".png,.jpg,.jpeg"
                          style={{ display: "none" }}
                          onChange={onChange}
                        />
                        <label
                          htmlFor="image-upload"
                          style={{ display: "block", textAlign: "center" }}
                        >
                          <Button variant="contained" component="span" style={{ margin: "0 auto" }}>
                            Seleccionar imagen
                          </Button>
                        </label>
                        <TextField
                          fullWidth
                          value={values.img ? values.img : ""}
                          sx={{ ml: 2 }}
                          InputProps={{
                            readOnly: true,
                          }}
                        />
                      </Box>
                    </FormControl>
                    {fileData()}

                    {/* Botón Insertar Información */}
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
        </LocalizationProvider>
      </Box>
    </>
  );
}
