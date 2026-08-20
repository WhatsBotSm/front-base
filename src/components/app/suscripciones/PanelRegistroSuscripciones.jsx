import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useEffect, useState, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Autocomplete,
  IconButton,
  CssBaseline,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import useFirestore from "@/hooks/firestore.jsx";
import { useSuscripciones } from "@/contexts/SuscripcionesContext.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

export default function PanelRegistroSuscripciones() {
  // Acceso a funciones y datos de contextos
  const { saveSuscripcion } = useSuscripciones();
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const idbot = App?.idbot || 0;
  const { productos, paquetes, descuentos, categorias_prod } = configCollections;
  const [isCategorySelected, setIsCategorySelected] = useState(false);

  const { updListaCat, updListaProd } = useProducto();

  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  const { rowsMap: categorias } = useFirestore(collectionCatProd);

  const { updListaPaqu } = usePaquete();
  const collectionPaquete = useMemo(
    () => ({
      ...paquetes,
      updateContext: updListaPaqu,
    }),
    [updListaProd, productos],
  );
  const { rowsMap: listaPaquete } = useFirestore(collectionPaquete);

  const { updListaDesc } = useDescuento();
  const collectionDesc = useMemo(
    () => ({
      ...descuentos,
      updateContext: updListaDesc,
    }),
    [updListaDesc, descuentos],
  );
  const { rowsMap: listaDescuento } = useFirestore(collectionDesc);

  // Estado local para manejar intentos de carga y valores de campo
  const [inputValueProd, setInputValueProd] = useState("");
  const [inputValuePaqu, setInputValuePaqu] = useState("");
  const [inputValueDes, setInputValueDes] = useState("");
  const [selectedOption, setSelectedOption] = useState("producto");
  const [habilitado, setHabilitado] = useState(false);

  // Hook para mostrar notificaciones
  const { enqueueSnackbar } = useSnackbar();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();

  useEffect(() => {
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, []);

  // Validación del formulario usando Yup
  const InsertarSuscripcionSchema = Yup.object().shape({
    phone_suscr: Yup.string()
      .matches(/^\+?[1-9]\d{1,9}$/, "Ingrese un número de teléfono válido")
      .length(10, "El número de teléfono debe tener 10 caracteres")
      .required("El número de teléfono es obligatorio"),
    comision: Yup.number()
      .min(0, "La comisión no puede ser negativa")
      .max(100, "La comisión no puede ser mayor a 100"),
  });

  // Inicialización del formulario con Formik
  const formik = useFormik({
    initialValues: {
      id_prod_suscr: 0,
      id_paqu_suscr: 0,
      phone_suscr: "",
      status_suscr: "Activa",
      comision: "",
      id_descuento: "",
    },
    validationSchema: InsertarSuscripcionSchema,
    onSubmit: async (suscripcion, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${suscripcion.phone_suscr}`;
        suscripcion = {
          ...suscripcion,
          idbot: idbot,
          phone_suscr: temp_phonePais,
          comision: Number(values.comision) || 0,
          id_prod_suscr: suscripcion.id_producto,
          id_paqu_suscr: suscripcion.id_paquete,
          descuento_id: suscripcion.id_descuento || 0,
        };
        saveSuscripcion(token, suscripcion);
        enqueueSnackbar("Gracias, su suscripción ha sido insertada.", { variant: "success" });
        setInputValueProd("");
        setInputValuePaqu("");
        setInputValueDes("");
        setSelectedOption("producto");
        setHabilitado(false);
        setSelectedCountry("521");
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const dynamicRefProductos = useMemo(() => {
    if (!productos?.collectionName || !formik.values.id_cat_prod) return null;
    return resolveCollectionPath(productos.collectionName, { idCat: formik.values.id_cat_prod });
  }, [productos?.collectionName, formik.values.id_cat_prod, resolveCollectionPath]);

  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  const { rowsMap: listaProducto } = useFirestore(collectionProd);

  // Carga de descuentos cuando la lista está vacía y se han hecho menos de 3 intentos
  const listaArrDes = Array.from(listaDescuento.values());
  const listaArrProd = Array.from(listaProducto.values());
  const listaArrPaqu = Array.from(listaPaquete.values());
  const listaCat = Array.from(categorias.values());

  // Desestructuración de valores y funciones de Formik
  const { values, errors, touched, handleSubmit, getFieldProps, setFieldValue } = formik;

  // Manejo de cambios en el campo de descuento
  const handleChangeProd = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue) : "";
  };
  const handleChangePaqu = (event, newInputValue) => {
    event ? setInputValuePaqu(newInputValue) : "";
  };
  const handleChangeDes = (event, newInputValue) => {
    event ? setInputValueDes(newInputValue) : "";
  };

  const handleCategoryChange = (event, value, newInputValue) => {
    formik.setFieldValue("id_cat_prod", value?.id_cat_prod);
    if (value) {
      setIsCategorySelected(true);
      setInputValueProd("");
    } else {
      setIsCategorySelected(false);
      setInputValueProd("");
    }
  };

  const handleChangeChecked = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValueDes("");
    if (!isChecked) {
      setInputValueDes(0);
    }
  };

  const handleSelectOption = (option) => {
    setSelectedOption(option);
    if (option === "producto") {
      formik.setFieldValue("id_paquete", 0);
    } else if (option === "paquete") {
      formik.setFieldValue("id_producto", 0);
    }
  };

  const [selectedCountry, setSelectedCountry] = useState("521");

  const handleCountryChange = (e) => {
    event ? setSelectedCountry(e.target.value) : "";
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone_suscr", temp_phone);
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
                  <Stack k direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <Button
                      sx={{ width: 180 }}
                      variant={selectedOption === "producto" ? "contained" : "outlined"}
                      onClick={() => handleSelectOption("producto")}
                    >
                      Seleccionar Producto
                    </Button>
                    <Button
                      sx={{ width: 180 }}
                      variant={selectedOption === "paquete" ? "contained" : "outlined"}
                      onClick={() => handleSelectOption("paquete")}
                    >
                      Seleccionar Paquete
                    </Button>
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    {selectedOption === "producto" && (
                      <>
                        <Autocomplete
                          id="autocomplete-categoria"
                          fullWidth
                          options={listaCat}
                          getOptionLabel={(option) => option?.name_cat || ""}
                          isOptionEqualToValue={(option, value) =>
                            option?.id_cat_prod === value?.id_cat_prod
                          }
                          onChange={handleCategoryChange}
                          value={
                            listaCat.find((cat) => cat.id_cat_prod === values.id_cat_prod) || null
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="* Categoria de producto"
                              {...getFieldProps("id_cat_prod")}
                              error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                              helperText={touched.id_cat_prod && errors.id_cat_prod}
                            />
                          )}
                        />
                        <Autocomplete
                          id="autocomplete-producto"
                          fullWidth
                          inputValue={inputValueProd}
                          onInputChange={handleChangeProd}
                          options={listaArrProd}
                          getOptionLabel={(option) => option?.name_prod || ""}
                          isOptionEqualToValue={(option, value) =>
                            option?.id_producto === value?.id_producto
                          }
                          onChange={(event, value) =>
                            formik.setFieldValue("id_producto", value?.id_producto)
                          }
                          value={
                            listaArrProd.find((prod) => prod.id_producto === values.id_producto) ||
                            null
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="* Producto"
                              {...getFieldProps("id_producto")}
                              error={Boolean(touched.id_producto && errors.id_producto)}
                              helperText={touched.id_producto && errors.id_producto}
                            />
                          )}
                          disabled={!isCategorySelected}
                        />
                      </>
                    )}
                    {selectedOption === "paquete" && (
                      <Autocomplete
                        fullWidth
                        options={listaArrPaqu}
                        getOptionLabel={(option) => option.nombre_paquete}
                        isOptionEqualToValue={(option, value) =>
                          option.id_paquete === value.id_paquete
                        }
                        inputValue={inputValuePaqu}
                        onInputChange={handleChangePaqu}
                        onChange={(event, value) => {
                          formik.setFieldValue("id_paquete", value?.id_paquete);
                        }}
                        value={
                          listaArrPaqu.find((paq) => paq.id_paquete === values.id_paquete) || null
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="* Paquete"
                            error={Boolean(touched.id_paquete && errors.id_paquete)}
                            helperText={touched.id_paquete && errors.id_paquete}
                          />
                        )}
                      />
                    )}
                    <label>
                      <input type="checkbox" checked={habilitado} onChange={handleChangeChecked} />
                      Aplicar descuento
                    </label>
                    <Autocomplete
                      id="controllable-states-demo"
                      fullWidth
                      inputValue={inputValueDes}
                      onInputChange={handleChangeDes}
                      options={listaArrDes}
                      disabled={!habilitado}
                      getOptionLabel={(option) => option.nombre}
                      onChange={(event, value) =>
                        formik.setFieldValue("id_descuento", value?.id_descuento)
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Descuento"
                          {...getFieldProps("id_descuento")}
                          error={Boolean(touched.id_descuento && errors.id_descuento)}
                          helperText={touched.id_descuento && errors.id_descuento}
                        />
                      )}
                    />
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                    <CountryPhoneInput
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      phone={values.phone_suscr}
                      onPhoneChange={handleChangePhone}
                      error={Boolean(touched.phone_suscr && errors.phone_suscr)}
                      helperText={touched.phone_suscr && errors.phone_suscr}
                    />
                    <TextField
                      fullWidth
                      label="Comisión"
                      {...getFieldProps("comision")}
                      onInput={(e) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, "");
                      }}
                      onBlur={(e) => {
                        const numericValue = parseInt(e.target.value, 10) || 0;
                        formik.setFieldValue("comision", numericValue);
                      }}
                      inputProps={{ maxLength: 3 }}
                      error={Boolean(touched.comision && errors.comision)}
                      helperText={touched.comision && errors.comision}
                    />
                  </Stack>
                  <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
                    <IconButton type="submit" disabled={formik.isSubmitting}>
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
