//importaciones necesarias
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useCallback, useState, useMemo, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import Autocomplete from "@mui/material/Autocomplete";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  CssBaseline,
  Typography,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
const INTENTOS_LOADVIEW = import.meta.env.VITE_APP_NUM_INTENTOS_LOADVIEW;

//estilo pra el boton, pone la letra blanca
const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
}));

//funcion principal
export default function ActualizarPaquete({ paquete, onClose }) {
  // const { listaPaquete, updListaPaqu } = usePaquete();//se llaman desde el context las listas
  const { App, token, configCollections, resolveCollectionPath } = useApp(); //Se usa para obtener el token y el idbot
  const { categorias_prod, productos, descuentos, inventario } = configCollections;
  const { actDetPaquete } = usePaquete(); //actualiza los detalles del paquete
  const { enqueueSnackbar } = useSnackbar(); //muestra notificaciones
  const { getListaCategoria, getlistaProducto, listaProducto, categorias } = useProducto(); //llama las listas de producto desde el context
  const { listaDescuento } = useDescuento(); // llama desde context de descuento, para desplegar lista
  const [inputValueProd, setInputValueProd] = useState(""); //almacena la opcion del producto
  const [inputValue, setInputValue] = useState(""); //almacena la opcion del descuento
  const [habilitado, setHabilitado] = useState(false); //se usa para el checkBox para habilitar el descuento
  const [intentos, setIntentos] = useState(0); //almacena los intentos para llamar las listas
  const [isCategorySelected, setIsCategorySelected] = useState(false);
  const [isSelectedInventario, setisSelectedInventario] = useState(false);
  const [inputValueCat, setInputValueCat] = useState("");
  const [inputValueInv, setInputValueInv] = useState("");
  const { updListaInv } = useProducto();
  const [disableInventario, setDisableInventario] = useState(false);

  const listaArrDesc = Array.from(listaDescuento.values());
  const listaArrProd = Array.from(listaProducto.values());
  const listaCat = Array.from(categorias.values());

  //esquema de validacion
  const UpdateuserSchema = Yup.object().shape({
    id_producto: Yup.number()
      .required("ID Producto es necesario")
      .typeError("Debe ser un número")
      .min(0, "Debe ser un número positivo o cero")
      .integer("Debe ser un número entero"),
    cantid_prod: Yup.number()
      .required("La cantidad de productos es necesario")
      .typeError("Debe ser un número")
      .min(0, "Debe ser un número positivo o cero")
      .integer("Debe ser un número entero"),
    descuento_id: Yup.number().typeError("Selecciona una opción de la lista"),
    // .required('El descuento es necesario'),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      //valores iniciales
      id_det_paquete: paquete?.id_detalle_paquete,
      id_cat_prod: paquete?.id_cat_prod,
      id_paquete: paquete?.paquete_id,
      cantid_prod: paquete?.cant_prod_paq,
      descuento_id: paquete?.descuento,
      id_producto: paquete?.id_producto,
      id_inventario: paquete?.id_inventario,
    },
    validationSchema: UpdateuserSchema, //validaion del esquema
    onSubmit: async (detPaquete, { setErrors, setSubmitting, resetForm }) => {
      try {
        if (!habilitado) {
          //si el checkBox esta desactivado descuento pasa a 0
          detPaquete.descuento_id = 0;
        }
        const detalleNum = {
          //cambia los valores a numero
          ...detPaquete,
          id_paquete: Number(detPaquete.id_paquete),
          id_producto: Number(detPaquete.id_producto),
          cantid_prod: Number(detPaquete.cantid_prod),
          descuento_id: Number(detPaquete.descuento_id),
          id_inventario: Number(detPaquete.id_inventario),
        };
        if (
          //En caso de ser falso, no contener ningu elemento o el elemento se falso entra en el if
          !detPaquete.id_det_paquete ||
          detPaquete.id_det_paquete.length === 0 ||
          detPaquete.id_det_paquete[0] === false
        ) {
          enqueueSnackbar("Error, no hay detalle del paquete "); //notificacion de error
          onClose(); //cierra el dialogo
        } else {
          //en caso contrario continua con la funcion
          let paq_id = detPaquete.id_det_paquete; //obtenemos el id_paquete
          const tmpListaProd = [...listaArrProd]; //obtenemos la lista de producto para operacion posterior
          actDetPaquete(token, paq_id, detalleNum, tmpListaProd); //actualizamos el detalle del paquete con token, id del paquete, el body y la lista producto
          enqueueSnackbar("El paquete fue actualizado correctamente", { variant: "success" }); //notificacion de correcto
          onClose(); //cierra el dialogo
          resetForm(); //resetea el formulario
        }
      } catch (error) {
        // en caso de haber un error entra en el catch y muestra el porque
        setErrors({ submit: error.message });
        // Mostrar notificación de error
        enqueueSnackbar("Error al ingresar el paquete: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const dynamicRefProductos = useMemo(
    () =>
      resolveCollectionPath(productos?.collectionName, {
        idCat: formik.values.id_cat_prod,
      }),
    [productos?.collectionName, formik.values.id_cat_prod, resolveCollectionPath],
  );
  //muestra el valor que se trae de la consulta de descuento
  const handleIChangeDescuento = (event, newInputValue) => {
    event ? setInputValue(newInputValue) : "";
  };

  const dynamicRefInventario = useMemo(() => {
    // 	Crea la ruta Firestore personalizada según categoría y producto.
    if (!formik.values.id_cat_prod || !formik.values.id_producto) {
      return null; // O cadena vacía o undefined para no hacer consulta
    }
    return resolveCollectionPath(inventario?.collectionName, {
      idCat: formik.values.id_cat_prod,
      idProd: formik.values.id_producto,
    });
  }, [
    inventario?.collectionName,
    formik.values.id_cat_prod,
    formik.values.id_producto,
    resolveCollectionPath,
  ]);

  const handledisabledInventario = (event, value) => {
    formik.setFieldValue("id_inventario", value?.id_inventario); // Actualiza el valor de id_inventario
    // Si se selecciona una categoria,el autocomplete de producto se activa
    if (value) {
      setisSelectedInventario(true); // Indica que hay una selección activa
      setInputValueInv(""); // Limpia el texto del autocomplete de inventario
    } else {
      setisSelectedInventario(false); // Indica que no hay una selección activa
      setInputValueInv(""); // Limpia el texto del autocomplete de inventario
    }
  };

  //muestra el valor que se muestra en la consulta de producto
  const handleIChangeProducto = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue) : "";
  };

  const handleIChangeCategoria = (event, newInputValue) => {
    event ? setInputValueCat(newInputValue) : "";
  };

  //maneja los valores habilitado y deshabilitado del descuento
  const handleChange = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValue(""); //si esta habilitado se pone vacio
    if (!isChecked) {
      setInputValue("Sin valor"); //si se deshabilita muestra 'Sin valor'
    }
  };

  const handleCategoryChange = (event, value, newInputValue) => {
    formik.setFieldValue("id_cat_prod", value?.id_cat_prod);

    // Si se selecciona una categoría, habilitar el campo de producto
    if (value) {
      setIsCategorySelected(true);
      setInputValueProd("");
    } else {
      setIsCategorySelected(false);
      setInputValueProd("");
    }
  };

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setValues } = formik;

  const collectionInventario = useMemo(() => {
    // Retorna una colección falsa para evitar que truene si dynamicRefInventario aún no esta listo
    if (!inventario || !dynamicRefInventario) {
      return {
        collectionName: "fake/empty/path", // string obligatorio
        updateContext: () => {},
        rows: [],
        rowsMap: new Map(),
      };
    }
    return {
      ...inventario,
      collectionName: dynamicRefInventario,
      updateContext: updListaInv,
    };
  }, [inventario, dynamicRefInventario, updListaInv]);

  const { rowsMap: inventario_p } = useFirestore(collectionInventario);
  const ListaInv = Array.from(inventario_p.values());

  useEffect(() => {
    if (listaCat.length == 0) {
      getListaCategoria(categorias_prod.collectionName, categorias_prod.filters[0]);
    }

    if (!inputValueProd && !inputValue && !inputValueCat && listaArrProd.length > 0) {
      setInputValueProd(paquete.name_prod);
      setInputValue(paquete.nombre_descuento);
      setInputValueCat(paquete.categoria);
    }

    if (listaArrProd.length == 0) {
      getlistaProducto(dynamicRefProductos, productos.filters[0]);
    }
  }, [paquete, inputValueCat]);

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
                      Editar Producto
                    </Typography>
                  </Box>
                  {/* Campo Categoria */}
                  <Autocomplete
                    id="autocomplete-categoria"
                    fullWidth
                    inputValue={inputValueCat}
                    onInputChange={handleIChangeCategoria}
                    options={listaCat}
                    getOptionLabel={(option) => option.name_cat}
                    onChange={handleCategoryChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="*Categoria"
                        {...getFieldProps("id_cat_prod")}
                        error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                        helperText={touched.id_cat_prod && errors.id_cat_prod}
                      />
                    )}
                  />

                  {/* Campo Producto */}
                  <Autocomplete
                    id="autocomplete-producto"
                    fullWidth
                    inputValue={inputValueProd}
                    onInputChange={handleIChangeProducto}
                    options={listaArrProd} // Usa la lista de productos filtrados
                    getOptionLabel={(option) => option?.name_prod || ""} // Previene que muestre un label incorrecto
                    onChange={(event, value) =>
                      formik.setFieldValue("id_producto", value?.id_producto)
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="*Producto"
                        {...getFieldProps("id_producto")}
                        error={Boolean(touched.id_producto && errors.id_producto)}
                        helperText={touched.id_producto && errors.id_producto}
                      />
                    )}
                    disabled={!isCategorySelected} // Deshabilita si no se ha seleccionado una categoría
                  />
                  {/* Campo Inventario */}
                  <Autocomplete
                    fullWidth
                    disabled={disableInventario}
                    options={ListaInv}
                    getOptionLabel={(option) => option?.ubicacion || ""}
                    isOptionEqualToValue={(option, value) =>
                      option?.id_inventario === value?.id_inventario
                    }
                    onChange={(event, newValue) => {
                      handledisabledInventario(event, newValue);
                      formik.setFieldValue("id_inventario", newValue?.id_inventario || "");
                    }}
                    value={
                      ListaInv.find((inv) => inv.id_inventario === values.id_inventario) || null
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Inventario"
                        {...getFieldProps("id_inventario")}
                        error={Boolean(touched.id_inventario && errors.id_inventario)}
                        helperText={touched.id_inventario && errors.id_inventario}
                      />
                    )}
                  />

                  <TextField
                    fullWidth
                    label="*Cantidad de Productos"
                    inputProps={{ maxLength: 7 }}
                    {...getFieldProps("cantid_prod")}
                    error={Boolean(touched.cantid_prod && errors.cantid_prod)}
                    helperText={touched.cantid_prod && errors.cantid_prod}
                    sx={{
                      width: "360px",
                    }}
                  />
                  {/* CheckBox para aplicar descuento 
              <label>
                <input type="checkbox" checked={habilitado} onChange={handleChange} />
                Aplicar descuento
              </label>
              <Autocomplete
                id="autocomplete-descuento"
                fullWidth
                inputValue={inputValue}
                onInputChange={handleIChangeDescuento}
                disabled={!habilitado}
                options={listaArrDesc}
                getOptionLabel={(option) => option.nombre}
                onChange={(event, value) =>
                  formik.setFieldValue("descuento_id", value?.id_descuento)
                }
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
              */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                    <IconButton onClick={onClose}>
                      <CancelarIcon width="48" height="48" />
                    </IconButton>
                    <IconButton type="submit" disabled={formik.isSubmitting}>
                      <GuardarIcon width="48" height="48" />
                    </IconButton>
                    {/* Boton para aactualizar informacion */}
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
