import * as Yup from "yup";
import { useSnackbar } from "notistack";
// Importación de React y hooks necesarios
import React, { useState, useEffect, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
// Importación de contextos personalizados
import { usePedido } from "@/contexts/PedidoContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import { useCatPedido } from "@/contexts/CategoriaPedidoContext.jsx";
import useFirestore from "@/hooks/firestore";

// Importación de componentes y utilidades de MUI
import {
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  Autocomplete,
  IconButton,
  CssBaseline,
} from "@mui/material";

export default function PanelPedidos(descuento) {
  // Acceso a funciones y datos de contextos
  const { savePedido } = usePedido();
  const { App, token, configCollections } = useApp();
  const { getAllDescuentosPaginados, listaDescuento } = useDescuento();
  const idbot = App?.idbot || 0;
  const { tipos_pedido } = configCollections;

  // Estado local para manejar intentos de carga y valores de campo
  const [intentos, setIntentos] = useState(0);
  const [valueG, setValue] = useState();
  const [inputValueCat, setInputValueCat] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("521");
  const [phone, setPhone] = useState("");
  const [habilitado, setHabilitado] = useState(false);
  const [categoriaSeleccionada, setcategoriaSeleccionada] = useState(null);
  const { updListaCatPedi, listaCatPedido: listaCatPedido_ctx } = useCatPedido();

  const collectionTipoPed = useMemo(
    () => ({
      ...tipos_pedido,
      updateContext: updListaCatPedi,
    }),
    [updListaCatPedi, tipos_pedido],
  );
  const { rowsMap: listaCatPedido } = useFirestore(collectionTipoPed);
  const listaArrCategoriaPed = Array.from(listaCatPedido.values());

  // Hook para mostrar notificaciones
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  // Validación del formulario usando Yup
  const InsertPedidoSchema = Yup.object().shape({
    email: Yup.string().required("*Su correo es necesario").email("Ingrese un correo válido"),
    phone: Yup.number()
      .typeError("*Debe ser un número")
      .min(0, "Deben ser números positivos")
      .integer("Debe ser un número entero")
      .required("*Su teléfono es necesario"),
    title: Yup.string()
      .matches(/^[^\d].*$/, "El título no puede comenzar con números")
      .required("*El título del pedido es necesario"),
    id_descuento: Yup.number().typeError("Debe ser un número"),
  });

  // Inicialización del formulario con Formik
  const formik = useFormik({
    initialValues: {
      status_pedido: "Pendiente",
      id_cat_ped: "",
      title: "",
      email: "",
      phone: "",
      link_pedido: "https://",
      id_descuento: "",
    },
    validationSchema: InsertPedidoSchema,
    onSubmit: async (pedido, { setErrors, setSubmitting, resetForm }) => {
      try {
        if (!habilitado) {
          //si el checbox esta desactivado el id del descuento es 0
          pedido.id_descuento = 0;
        }
        pedido = {
          idbot: idbot,
          ...pedido,
        };
        // Enviar el pedido usando la función savePedido
        // await savePedido(token, pedido);
        savePedido(token, pedido);
        enqueueSnackbar("Gracias, su pedido ha sido insertado.", { variant: "success" });
        formik.resetForm();
        setPhone("");
        setSelectedCountry("521"); // Resetea el país si es necesario
        setInputValue("");
        setcategoriaSeleccionada(null); // Deshabilita los campos nuevamente
        setHabilitado(false);
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleChange = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValue("");
    if (!isChecked) {
      setInputValue("Sin Valor");
    }
  };
  // Carga de descuentos cuando la lista está vacía y se han hecho menos de 3 intentos
  const listaArrDes = Array.from(listaDescuento.values());
  useEffect(() => {
    try {
      if (listaDescuento.size === 0 && intentos < 3) {
        setIntentos(intentos + 1);
        getAllDescuentosPaginados(idbot, token, 1, 50, "", "", "", "");
      }
    } catch (error) {
      console.log("Error obteniendo datos de la base de datos de Descuentos");
    }
  }, [listaDescuento, token]);

  // Desestructuración de valores y funciones de Formik
  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, resetForm } = formik;

  // Manejo de cambios en el campo de descuento
  const handleIChangeDescuento = (event, newInputValue) => {
    setInputValue(newInputValue || "");
  };

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
    formik.setFieldValue("country", e.target.value);
  };
  const handleChangePhone = (e) => {
    const temp_phone = e.target.value.replace(/[^0-9]/g, "");
    setPhone(temp_phone);
    formik.setFieldValue("phone", temp_phone);
  };
  const handleChangeCatPedido = (event, newInputValue) => {
    setInputValue(newInputValue || "");
  };

  //inicio de la vista con sus campos necesarios
  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Ingresar Pedido
                    </Typography>
                  </Box>

                  {/* Correo Electrónico y Número de Celular */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    {/* seleccion para categoria pedido */}
                    <Autocomplete
                      id="combo-box-demo"
                      fullWidth
                      options={listaArrCategoriaPed}
                      onInputChange={handleChangeCatPedido}
                      getOptionLabel={(option) => ` ${option.title}`}
                      onChange={(event, newValue) => {
                        formik.setFieldValue("id_cat_ped", newValue ? newValue.id_cat_ped : "");
                        setcategoriaSeleccionada(newValue);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="*Categoria Pedido"
                          {...getFieldProps("id_cat_ped")}
                          error={Boolean(touched.id_cat_ped && errors.id_cat_ped)}
                          helperText={touched.id_cat_ped && errors.id_cat_ped}
                        />
                      )}
                      value={
                        listaArrCategoriaPed.find(
                          (ped) => ped.id_cat_ped === formik.values.id_cat_ped,
                        ) || null
                      }
                    />
                    <TextField
                      fullWidth
                      label="*Título"
                      {...getFieldProps("title")}
                      disabled={!categoriaSeleccionada}
                      error={Boolean(touched.title && errors.title)}
                      helperText={touched.title && errors.title}
                    />
                  </Stack>

                  {/* Título, Descuento y URL del Pedido */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <CountryPhoneInput
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      disabled={!categoriaSeleccionada}
                      phone={phone}
                      onPhoneChange={handleChangePhone}
                    />

                    <TextField
                      fullWidth
                      label="*Correo Electrónico"
                      disabled={!categoriaSeleccionada}
                      {...getFieldProps("email")}
                      error={Boolean(touched.email && errors.email)}
                      helperText={touched.email && errors.email}
                    />
                  </Stack>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    {/* <Autocomplete
                                    id="autocomplete-descuento"
                                    fullWidth

                                    disabled={!habilitado}
                                    inputValue={inputValue}
                                    onInputChange={handleIChangeDescuento}
                                    options={listaArrDes.map(e => ({ label: e.nombre, id_descuento: e.id_descuento }))}
                                    onChange={(event, value) =>
                                        formik.setFieldValue('id_descuento', value?.id_descuento)
                                    }
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Descuento"
                                            {...getFieldProps('id_descuento')}
                                            error={Boolean(touched.id_descuento && errors.id_descuento)}
                                            helperText={touched.id_descuento && errors.id_descuento}
                                        />
                                    )}
                                />
                                <label>
                                    <input type="checkbox" checked={habilitado} onChange={handleChange} />
                                    Aplicar Descuento
                                </label> */}
                    <TextField
                      fullWidth
                      label="Url del Pedido"
                      disabled={!categoriaSeleccionada}
                      id="link_pedido"
                      name="link_pedido"
                      {...getFieldProps("link_pedido")}
                      error={Boolean(touched.link_pedido && errors.link_pedido)}
                      helperText={touched.link_pedido && errors.link_pedido}
                    />
                  </Stack>
                  {/* Botón Insertar Pedido */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                    <IconButton type="submit" loading={isSubmitting ? 1 : 0}>
                      <GuardarIcon width="48" height="48" />
                    </IconButton>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
