import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useIsAuthenticated } from "react-auth-kit";
import { useSuscripciones } from "@/contexts/SuscripcionesContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";
import {
  Button,
  Box,
  Grid,
  Stack,
  TextField,
  Autocomplete,
  Typography,
  IconButton,
  CssBaseline,
} from "@mui/material";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";

export default function PanelEditarSuscripciones({ onClose, suscripcion, isEditing = true }) {
  // Esquema de validación con Yup
  const updateSuscripcionSchema = Yup.object().shape({
    phone_suscr: Yup.string()
      .matches(/^\+?[1-9]\d{1,14}$/, "Ingrese un número de teléfono válido")
      .max(13, "El número de teléfono debe tener máximo 13 caracteres")
      .required("El número de teléfono es obligatorio"),
    comision: Yup.number()
      .typeError("La comisión debe ser un número")
      .min(0, "La comisión no puede ser negativa")
      .max(100, "La comisión no puede ser mayor a 100")
      .required("La comisión es necesaria"),
    status_suscr: Yup.string().required("Estatus no puede estar vacío"),
  });

  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const { productos, paquetes, descuentos, categorias_prod } = configCollections;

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

  const { updSuscripcion } = useSuscripciones();
  const { enqueueSnackbar } = useSnackbar();
  const idbot = App?.idbot || 0;
  const [inputValueProd, setInputValueProd] = useState("");
  const [inputValuePaqu, setInputValuePaqu] = useState("");
  const [inputValueDes, setInputValueDes] = useState("");
  const [habilitado, setHabilitado] = useState(suscripcion?.descuento_id ? true : false);
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState(() => {
    if (suscripcion) {
      if (Number(suscripcion.id_paqu_suscr) !== 0 && Number(suscripcion.id_prod_suscr) === 0) {
        return "paquete";
      } else if (
        Number(suscripcion.id_prod_suscr) !== 0 &&
        Number(suscripcion.id_paqu_suscr) === 0
      ) {
        return "producto";
      }
    }
    return "producto";
  });
  const [isCategorySelected, setIsCategorySelected] = useState(false);

  // Función para manejar el cambio en el campo de descuento
  const handleChangeDescuento = (event, newInputValue) => {
    event ? setInputValueDes(newInputValue) : "";
  };
  const handleChangeProd = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue || "") : "";
  };
  const handleChangePaqu = (event, newInputValue) => {
    event ? setInputValuePaqu(newInputValue || "") : "";
  };

  let phoneS = suscripcion?.phone_suscr || "";
  let phone = phoneS.slice(-10);
  let areaCode = phoneS.slice(0, -10);

  const [selectedCountry, setSelectedCountry] = useState(areaCode);

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("phone_suscr", temp_phone);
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

  const handleSelectOption = (option) => {
    try {
      setSelectedOption(option);

      if (option === "producto") {
        formik.setFieldValue("id_paqu_suscr", 0);
        setInputValuePaqu("");
      } else if (option === "paquete") {
        formik.setFieldValue("id_prod_suscr", 0);
        setInputValueProd("");
      }
    } catch (error) {
      console.error("Error al seleccionar opción:", error);
    }
  };

  // Hook useFormik para manejar el estado del formulario
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_suscripcion: suscripcion?.id_suscripcion || "",
      id_prod_suscr: suscripcion?.id_prod_suscr || 0,
      id_paqu_suscr: suscripcion?.id_paqu_suscr || 0,
      phone_suscr: phone || "",
      status_suscr: suscripcion?.status_suscr || "",
      comision: suscripcion?.comision || 0,
      descuento_id: suscripcion?.descuento_id || 0,
    },
    validationSchema: updateSuscripcionSchema,
    onSubmit: async (valuesFormSuscr, { setErrors, setSubmitting, resetForm }) => {
      try {
        let temp_phonePais = `${selectedCountry}${valuesFormSuscr.phone_suscr}`;

        valuesFormSuscr = {
          ...valuesFormSuscr,
          idbot_suscr: idbot,
          phone_suscr: temp_phonePais,
          id_prod_suscr: Number(valuesFormSuscr.id_producto) || 0,
          id_paqu_suscr: Number(valuesFormSuscr.id_paqu_suscr) || 0,
          descuento_id: Number(valuesFormSuscr.descuento_id) || 0,
          id_suscripcion: Number(valuesFormSuscr.id_suscripcion),
        };

        let susc_id = Number(valuesFormSuscr.id_suscripcion);
        updSuscripcion(token, susc_id, valuesFormSuscr);
        enqueueSnackbar("Gracias, Se Actualizo su información de Suscripción.", {
          variant: "success",
        });
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al Actualizar la Suscripción " + error.message, {
          variant: "error",
        });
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

  const { values, errors, touched, handleSubmit, getFieldProps, setFieldValue } = formik;

  const tipo = [
    { code: "Activa", label: "Activa" },
    { code: "Inactiva", label: "Inactiva" },
  ];

  const listaArrDes = Array.from(listaDescuento.values());
  const listaArrProd = Array.from(listaProducto.values());
  const listaArrPaqu = Array.from(listaPaquete.values());
  const listaCat = Array.from(categorias.values());

  useEffect(() => {
    if (!inputValueDes && suscripcion && listaArrDes.length > 0) {
      const foundDiscount = listaArrDes.find((e) => e.id_descuento === suscripcion.descuento_id);
      setInputValueDes(foundDiscount?.nombre || "");
    }
    if (!inputValueProd && suscripcion && listaArrProd.length > 0) {
      const foundProduct = listaArrProd.find((e) => e.id_producto === suscripcion?.id_prod_suscr);
      setInputValueProd(foundProduct?.name_prod || "");
    }
    if (!inputValuePaqu && suscripcion && listaArrPaqu.length > 0) {
      const foundPaque = listaArrPaqu.find((e) => e.id_paquete === suscripcion?.id_paqu_suscr);
      setInputValuePaqu(foundPaque?.nombre_paquete || "");
    }
    let authState = isAuthenticated();
    if (!authState || !App) {
      return navigate("/auth/login", { replace: true });
    } else if (location.pathname === "/") {
      return navigate("/panel");
    }
  }, [suscripcion, listaArrDes, listaArrProd, listaArrPaqu]);

  const handleChangeChecked = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValueDes("");
    if (!isChecked) {
      setInputValueDes(0);
    }
  };

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12}>
                <Stack spacing={3.5}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Actualizar Suscripción
                    </Typography>
                  </Box>
                  <Stack spacing={3}>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={{ xs: 3, sm: 2 }}
                      justifyContent="space-evenly"
                    >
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
                      fullWidth
                      disabled={!habilitado}
                      options={listaArrDes || []}
                      getOptionLabel={(option) => option.nombre}
                      onChange={(event, value) =>
                        formik.setFieldValue("descuento_id", value?.id_descuento)
                      }
                      inputValue={inputValueDes || ""}
                      onInputChange={handleChangeDescuento}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Descuento"
                          {...getFieldProps("descuento_id")}
                          error={Boolean(touched.descuento_id && errors.descuento_id)}
                          helperText={touched.descuento_id && errors.descuento_id}
                        />
                      )}
                    />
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
                        e.target.value = e.target.value.replace(/[^0-9.%]/g, "");
                      }}
                      onBlur={(e) => {
                        const numericValue = parseInt(e.target.value, 10) || 0;
                        formik.setFieldValue("comision", numericValue);
                      }}
                      error={Boolean(touched.comision && errors.comision)}
                      helperText={touched.comision && errors.comision}
                    />
                    <TextField
                      select
                      fullWidth
                      label="* Estatus"
                      SelectProps={{
                        native: true,
                      }}
                      {...getFieldProps("status_suscr")}
                      error={Boolean(touched.status_suscr && errors.status_suscr)}
                      helperText={touched.status_suscr && errors.status_suscr}
                    >
                      <option value="" />
                      {tipo.map((option) => (
                        <option key={option.code} value={option.code}>
                          {option.label}
                        </option>
                      ))}
                    </TextField>
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                      {isEditing && (
                        <IconButton onClick={onClose}>
                          <CancelarIcon width="48" height="48" />
                        </IconButton>
                      )}
                      <IconButton type="submit" disabled={formik.isSubmitting}>
                        <GuardarIcon width="48" height="48" />
                      </IconButton>
                    </Box>
                  </Stack>
                </Stack>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
