//importaciones necesarias
import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import Autocomplete from "@mui/material/Autocomplete";
import useFirestore from "@/hooks/firestore.jsx";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { useProducto } from "@/contexts/ProductoContext.jsx";
import {
  CssBaseline,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  IconButton,
} from "@mui/material";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

//funcion principal
export default function InsertarPaquete({ paquete, onClose }) {
  //se definen los componentes necesarios
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const { categorias_prod, productos, descuentos, inventario } = configCollections;

  //esquema de validacion de formik
  const UpdatePackageSchema = Yup.object().shape({
    id_producto: Yup.number()
      .required("Producto es necesario")
      .typeError("Debe ser un número")
      .positive("Debe ser un número positivo")
      .integer("Debe ser un número entero"),
    cantid_prod: Yup.number()
      .required("La cantidad de productos es necesario")
      .typeError("Debe ser un número")
      .min(1, "Debe ser un número positivo")
      .integer("Debe ser un número entero"),
    descuento_id: Yup.number().typeError("Selecciona una opción de la lista"),
    // .required('ID Descuento es necesario'),
    //   .min(0, 'Debe ser un número positivo o cero')
    //   .integer('Debe ser un número entero'),
  });

  //formulario
  const formik = useFormik({
    enableReinitialize: true,
    //valores iniciales
    initialValues: {
      id_paquete: paquete.id_paquete,
      id_producto: "",
      cantid_prod: "",
      descuento_id: "",
      id_inventario: "",
    },
    validationSchema: UpdatePackageSchema,
    onSubmit: async (detPaquete, { setErrors, setSubmitting, resetForm }) => {
      try {
        if (!habilitado) {
          //si el checkBox esta desactivado descuento pasa a 0
          detPaquete.descuento_id = 0;
        }
        const detalleNum = {
          //convierte los valores a numeros
          ...detPaquete,
          id_paquete: Number(detPaquete.id_paquete),
          id_producto: Number(detPaquete.id_producto),
          cantid_prod: Number(detPaquete.cantid_prod),
          descuento_id: Number(detPaquete.descuento_id),
          status: "Activo",
          id_inventario: Number(detPaquete.id_inventario),
        };
        const tmpListaProd = [...listaArrProd]; //obtiene la lista de productos
        saveDetPaquete(token, detalleNum, tmpListaProd); //inserta el producto
        enqueueSnackbar("Gracias, se actualizó su información.", { variant: "success" }); //notificacion de exito
        onClose(); //cerrar el formulario
        resetForm(); //reinicia el formulario
      } catch (error) {
        // en caso de haber un error muestra el porque
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al ingresar el paquete: " + error.message, { variant: "error" }); //notificacion de error
      } finally {
        setSubmitting(false);
      }
    },
  });

  const dynamicRefProductos = useMemo(() => {
    return resolveCollectionPath(productos?.collectionName, {
      idCat: formik.values.id_cat_prod,
    });
  }, [productos?.collectionName, formik.values.id_cat_prod, resolveCollectionPath]);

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

  const {
    updListaCat,
    updListaProd,
    updListaInv,
    listaProducto: listaProducto_ctx,
    categorias: categorias_ctx,
  } = useProducto(); // llama desde context de producto, para desplegar lista

  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  const { rowsMap: categorias } = useFirestore(collectionCatProd);
  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  const { rowsMap: listaProducto } = useFirestore(collectionProd);

  const { updListaDesc, listaDescuento: listaDescuento_ctx } = useDescuento();
  const collectionDesc = useMemo(
    () => ({
      ...descuentos,
      updateContext: updListaDesc,
    }),
    [updListaDesc, descuentos],
  );
  const { rowsMap: listaDescuento } = useFirestore(collectionDesc);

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

  const { enqueueSnackbar } = useSnackbar(); // Hook para mostrar notificaciones
  const { saveDetPaquete } = usePaquete(); // manda a llamar desde el context
  const [habilitado, setHabilitado] = useState(false); //habilita si se puede usar descuento desde el checkBox
  const [inputValue, setInputValue] = useState("Sin valor"); //ayuda a guardar los estados de descuento
  const [isCategorySelected, setIsCategorySelected] = useState(false);
  const [inputValueProd, setInputValueProd] = useState("");
  const [disableInventario, setDisableInventario] = useState(false);
  const [isSelectedInventario, setisSelectedInventario] = useState(false);
  const [inputValueInv, setInputValueInv] = useState("");

  const listaArrDesc = Array.from(listaDescuento.values());
  const listaArrProd = Array.from(listaProducto.values());
  const listaCat = Array.from(categorias.values());
  const ListaInv = Array.from(inventario_p.values());

  //manda el valor descuento
  const handleIChangeDescuento = (event, newInputValue) => {
    event ? setInputValue(newInputValue) : "Sin valor";
  };

  const handleIChangeProducto = (event, newInputValue) => {
    event ? setInputValueProd(newInputValue) : "";
  };

  //maneja el estado del checkBox y cambia el valor de descuento
  const handleChange = (event) => {
    const isChecked = event.target.checked;
    setHabilitado(isChecked);
    setInputValue("");
    if (!isChecked) {
      setInputValue("Sin valor");
    }
  };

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

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;

  //formulario de la vista
  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  {/* Título del formulario */}
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Insertar Producto
                    </Typography>
                  </Box>
                  {/* Campo Categoria */}
                  <Autocomplete
                    id="autocomplete-categoria"
                    fullWidth
                    options={listaCat}
                    getOptionLabel={(option) => option?.name_cat || ""} // Maneja valores nulos o vacíos
                    isOptionEqualToValue={(option, value) =>
                      option?.id_cat_prod === value?.id_cat_prod
                    } // Compara correctamente las opciones
                    onChange={handleCategoryChange}
                    value={listaCat.find((cat) => cat.id_cat_prod === values.id_cat_prod) || null} // Asegúrate de que no sea undefined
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
                    isOptionEqualToValue={(option, value) =>
                      option?.id_producto === value?.id_producto
                    } // Compara correctamente las opciones
                    onChange={(event, value) =>
                      formik.setFieldValue("id_producto", value?.id_producto)
                    }
                    value={
                      listaArrProd.find((prod) => prod.id_producto === values.id_producto) || null
                    } // Asegúrate de que no sea undefined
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

                  {/* Campo Cantidad de Productos */}
                  <TextField
                    fullWidth
                    label="*Cantidad de Productos"
                    inputProps={{ maxLength: 7 }}
                    {...getFieldProps("cantid_prod")}
                    error={Boolean(touched.cantid_prod && errors.cantid_prod)}
                    helperText={touched.cantid_prod && errors.cantid_prod}
                    sx={{ width: "360px" }}
                  />

                  {/* CheckBox Aplicar Descuento 
              <label>
                <input type="checkbox" checked={habilitado} onChange={handleChange} />
                Aplicar descuento
              </label>
              {/* Autocomplete Descuento *
              <Autocomplete
                id="autocomplete-descuento"
                fullWidth
                inputValue={inputValue}
                onInputChange={handleIChangeDescuento}
                options={listaArrDesc}
                disabled={!habilitado}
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
                  {/* Botón Insertar Información */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                    <IconButton onClick={onClose}>
                      <CancelarIcon width="48" height="48" />
                    </IconButton>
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
