// Importación de dependencias y bibliotecas necesarias
import * as Yup from "yup"; // Para validación del formulario
import React, { useState, useMemo, useEffect } from "react"; // Librerías React
import { useSnackbar } from "notistack"; // Para mostrar notificaciones
import { useCatPedido } from "@/contexts/CategoriaPedidoContext.jsx"; // Contexto para categorías de pedidos
import { useDescuento } from "@/contexts/DescuentoContext.jsx"; // Contexto para descuentos
import { usePaquete } from "@/contexts/PaqueteContext.jsx"; // Contexto para paquetes
import { useProducto } from "@/contexts/ProductoContext.jsx"; // Contexto para productos
import Autocomplete from "@mui/material/Autocomplete"; // Componente Autocomplete de Material-UI
import { Form, FormikProvider, useFormik } from "formik"; // Para manejo del formulario y validación
import { useDetallePedido } from "@/contexts/PedidoDetalleContext.jsx"; // Contexto para detalles del pedido
import { useApp } from "@/contexts/AppContext.jsx"; // Contexto para configuración de la aplicación
import useFirestore from "@/hooks/firestore.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
// Importar componentes de MUI
import { Button, Box, Grid, Card, Stack, TextField, CssBaseline, IconButton } from "@mui/material";

// Componente principal
export default function PanelpedidodetalleDetalle({ pedido, onClose }) {
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const [, forceUpdate] = useState(0);
  const idbot = App?.idbot || 0;
  // Controlan si los autocomplete están activos o deshabilitados.
  const [disableProducto, setDisableProducto] = useState(false);
  const [disableCategoryProduct, setDisableCategoryProduct] = useState(false);
  const [disableInventario, setDisableInventario] = useState(false);
  const [disablePaquete, setDisablePaquete] = useState(false);
  // Guardan los valores escritos a mano en los autocomplete
  const [inputValueCat, setInputValueCat] = useState("");
  const [inputValueProd, setInputValueProd] = useState("");
  const [inputValueInv, setInputValueInv] = useState("");
  const [, setInputValue] = useState("");
  const [inputValuePaq, setInputValuePaq] = useState("");
  const [, setisSelectedCategory] = useState(false); // Válida si se selecciono una opción valida de la categoría
  const [, setisSelectedInventario] = useState(false); // Válida si se selecciono una opción valida del inventario
  const [habilitado] = useState(false);
  const { categorias_prod, productos, tipos_pedido, paquetes, descuentos, inventario } =
    configCollections;
  const { savedetallePedido } = useDetallePedido(); // Obtiene funciones para crear y actualizar
  const { updListaCatPedi } = useCatPedido();
  const { updListaPaqu } = usePaquete();
  const { updListaDesc } = useDescuento();
  const { enqueueSnackbar } = useSnackbar(); // Hook para mostrar notificaciones

  // Opciones para el campo de estatus
  const status = [
    { code: "Aceptado", label: "Aceptado" },
    { code: "Compensado", label: "Compensado" },
    { code: "Pendiente", label: "Pendiente" },
  ];

  // Validación del formulario usando Yup
  const InsertpedidodetalleDetalleSchema = Yup.object().shape({
    id_pedido: Yup.string().required("*Seleccione uno"),
    status: Yup.string().required("*Seleccione uno"),
    cantidad: Yup.number()
      .typeError("Debe ser Numero")
      .min(0, "Deben ser Numeros Positivos")
      .integer("Numeros enteros")
      .required("*Cantidad es necesaria"),
    id_cat_prod: Yup.string().when("idpaquete", {
      is: (id_paquete) => disablePaquete && !id_paquete,
      then: Yup.string().required("*"),
    }),
    id_paquete: Yup.string().when("idcatprod", {
      is: (id_cat_prod) => disableCategoryProduct && !id_cat_prod,
      then: Yup.string().required("*"),
    }),
    id_inventario: Yup.string().when("id_producto", {
      is: (id_producto) => !!id_producto,
      then: Yup.string().required("*Seleccione un inventario"),
    }),
  });

  // Configuración del formulario con Formik
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_pedido: pedido.id_pedido,
      status: "Pendiente",
      id_tipo_ped: "" || 0,
      id_producto: "",
      cantidad: "",
      id_descuento: "" || 0,
      id_paquete: "",
      id_inventario: "",
    },
    validationSchema: InsertpedidodetalleDetalleSchema,
    onSubmit: async (detallePedidoForm, { setErrors, setSubmitting }) => {
      try {
        console.log("onSubmit");
        // Verificar si se ha seleccionado un paquete y si tiene detalles
        // Verificar si el paquete tiene detalles
        if (!habilitado) {
          detallePedidoForm.id_descuento = 0;
        }
        let detallePedido = {
          idbot: idbot,
          id_tipo_ped: pedido.id_cat_ped,
          ...detallePedidoForm,
        };
        // Conversión de datos para la API
        detallePedido.id_tipo_ped = Number(detallePedidoForm?.id_cat_ped);
        detallePedido.id_pedido = Number(detallePedidoForm?.id_pedido);
        detallePedido.id_producto = Number(detallePedidoForm?.id_producto);
        detallePedido.cantidad = Number(detallePedidoForm?.cantidad);
        detallePedido.descuento_id = Number(detallePedidoForm?.id_descuento);
        detallePedido.id_paquete = Number(detallePedidoForm?.id_paquete);
        detallePedido.id_inventario = Number(detallePedidoForm?.id_inventario);
        // Guardar el detalle del pedido y manejar errores
        await savedetallePedido(token, detallePedido);
        setInputValue("");
        setInputValueCat("");
        setInputValuePaq("");
        setInputValueProd("");
        setInputValueInv("");
        resetForm();
        onClose();
        enqueueSnackbar("Gracias, se insertó su información de Pedido Detalle.", {
          variant: "success",
        });
        // }
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al guardar detalle: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    // Se ejecuta cada vez que cambia el valor de id_paquete
    const paqueteSeleccionado = formik.values.id_paquete;
    console.log("id_paquete actual:", paqueteSeleccionado);

    if (paqueteSeleccionado && paqueteSeleccionado !== "") {
      // Si hay un paquete seleccionado
      setDisableProducto(true); // Se deshabilita el autocomplete de producto
      setDisableCategoryProduct(true); // Y se deshabilita el autocomplete de categoría
    } else {
      // Si no hay un paquete seleccionado se vuelven habilitar ambos autocompletes
      setDisableProducto(false);
      setDisableCategoryProduct(false);
    }
  }, [formik.values.id_paquete]);

  useEffect(() => {
    forceUpdate((n) => n + 1);
  }, [disableProducto, disableCategoryProduct]); // Forzar los disable

  const dynamicRefProductos = useMemo(() => {
    // Genera dinámicamente la ruta de la colección de productos en base a la categoria seleccionada
    if (!productos?.collectionName || !formik.values.id_cat_prod) return null;
    return resolveCollectionPath(productos.collectionName, { idCat: formik.values.id_cat_prod });
  }, [productos?.collectionName, formik.values.id_cat_prod, resolveCollectionPath]);

  const { updListaCat, updListaProd, updListaInv } = useProducto(); // Llama al context de producto para desplegar la lista en autocomplete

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

  const { rowsMap: inventario_p } = useFirestore(collectionInventario); // Consulta en Firestore los datos de la colección

  useEffect(() => {
    formik.setFieldValue("id_inventario", ""); // Borra el inventario previamente seleccionado
    setInputValueInv(""); // Limpia el texto del autocomplete
  }, [formik.values.id_producto]); // Cada que cambia el valor de producto se ejecuta este useEffect

  useEffect(() => {
    if (formik.values.id_producto) {
      // Si hay un producto seleccionado se habilita el inventario
      setDisableInventario(false); // Habilita el campo de inventario
    } else {
      // Si no hay un producto seleccionado se desabilita
      setDisableInventario(true); // Deshabilita el campo de inventario
      formik.setFieldValue("id_inventario", ""); // Limpia inventario si no hay producto
    }
  }, [formik.values.id_producto]); // Cada que cambia el valor de producto se ejecuta este useEffect

  // Consulta la colección de paquetes
  const collectionPaquete = useMemo(
    () => ({
      // Prepara los datos de paquetes
      ...paquetes,
      updateContext: updListaPaqu,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  const { rowsMap: listaPaquete } = useFirestore(collectionPaquete); // Consulta en Firestore los datos de la colección
  // Consulta la colección de categorías productos
  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );
  // Consulta la colección de productos
  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  // Consulta la colección de categoría pedidos
  const collectionCatPedido = useMemo(
    () => ({
      ...tipos_pedido,
      updateContext: updListaCatPedi,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );
  // Consulta la colección de descuentos
  const collectionDescuento = useMemo(
    () => ({
      ...descuentos,
      updateContext: updListaDesc,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );

  // Obtienen los datos desde Firestore
  const { rowsMap: categorias } = useFirestore(collectionCatProd);
  const { rowsMap: listaProducto } = useFirestore(collectionProd);
  const { rowsMap: listaCatPedido } = useFirestore(collectionCatPedido); // Consulta en Firestore los datos de la colección
  const { rowsMap: _listaDescuento } = useFirestore(collectionDescuento); // Consulta en Firestore los datos de la colección

  // Transforman los datos que vienen en Map a Arrays
  const ListaCat = Array.from(categorias.values());
  const ListaInv = Array.from(inventario_p.values());
  const listaArrCategoriaPed = Array.from(listaCatPedido.values());
  const listaPaquetearray = Array.from(listaPaquete.values());
  const ListaArrProd = Array.from(listaProducto.values());

  // Funciones para manejar cambios en los inputs de Autocomplete
  const handleIChangeCategoria = (event, newInputValueCat) => {
    event ? setInputValueCat(newInputValueCat) : "";
  };
  const handleIChangeProducto = (event, newInputValueProd) => {
    event ? setInputValueProd(newInputValueProd) : "";
  };
  // Funciones para manejar habilitación/deshabilitación de campos
  const handleProductoChange = (event, value) => {
    if (value !== "") {
      setDisablePaquete(true); // Deshabilitar paquete cuando se selecciona producto
      // setDisableCategoryProduct(false); // Habilitar producto seleccionado
    } else {
      setDisablePaquete(false); // Habilitar paquete cuando no se selecciona producto
    }
    formik.handleChange(event);
  };

  //handle para manejar el control de autocomplete para productos y categoria productos
  const handledisabledCategory = (event, value) => {
    formik.setFieldValue("id_cat_prod", value?.id_cat_prod); // Guarda el id en formik
    // Si se selecciona una categoria, el autocomplete de producto se activa
    if (value) {
      setisSelectedCategory(true);
      setInputValueProd(""); // Limpia el texto del autocomplete de producto, para evitar que quede un producto de otra categoría.
    } else {
      // Si no se seleccina una categoria deja el campo vacío
      setisSelectedCategory(false);
      setInputValueProd("");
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

  // Función para reiniciar el formulario
  const handleResetForm = () => {
    setInputValue("");
    setInputValueCat("");
    setInputValuePaq("");
    setInputValueProd("");
    setInputValueInv("");

    setDisableProducto(false); // Resetear disableproducto
    setDisableCategoryProduct(false); // Resetear disableCategoryProduct
    setDisableInventario(false); // Resetear disableInventario
    setDisablePaquete(false); // Resetear disablePaquete
    setisSelectedCategory(false);

    formik.resetForm();
  };

  // Desestructuración de propiedades del formulario
  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, resetForm } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  {/* Estatus, Tipo Pedido y Producto */}
                  <Stack direction={{ xs: "column", sm: "column" }} spacing={2}>
                    {/* Autocomplete Categoria producto*/}
                    <Autocomplete
                      fullWidth
                      disabled={disableCategoryProduct}
                      options={ListaCat}
                      getOptionLabel={(option) => option?.name_cat || ""}
                      isOptionEqualToValue={(option, value) =>
                        option?.id_cat_prod === value?.id_cat_prod
                      }
                      onChange={(event, newValue) => {
                        handledisabledCategory(event, newValue);
                        handleProductoChange(event, newValue);
                        formik.setFieldValue("id_cat_prod", newValue?.id_cat_prod);
                      }}
                      value={ListaCat.find((cat) => cat.id_cat_prod === values.id_cat_prod) || null}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Tipo de Producto"
                          {...getFieldProps("id_cat_prod")}
                          error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                          helperText={touched.id_cat_prod && errors.id_cat_prod}
                        />
                      )}
                    />
                    {/* Autocomplete producto*/}
                    <Autocomplete
                      fullWidth
                      disabled={disableProducto}
                      inputValue={inputValueProd}
                      onInputChange={handleIChangeProducto}
                      options={ListaArrProd}
                      getOptionLabel={(option) => option?.name_prod || ""}
                      isOptionEqualToValue={(option, value) =>
                        option?.id_producto === value?.id_producto
                      }
                      onChange={(event, value) =>
                        formik.setFieldValue("id_producto", value?.id_producto)
                      }
                      value={
                        ListaArrProd.find((prod) => prod.id_producto === values.id_producto) || null
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Producto"
                          {...getFieldProps("id_producto")}
                          error={Boolean(touched.id_producto && errors.id_producto)}
                          helperText={touched.id_producto && errors.id_producto}
                        />
                      )}
                    />
                    {/* Autocomplete inventario*/}
                    <Autocomplete
                      fullWidth
                      disabled={disableInventario}
                      inputValue={inputValueInv}
                      onInputChange={(event, newInputValue) => {
                        setInputValueInv(newInputValue);
                      }}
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
                  </Stack>
                  {/* Autocomplete paquete*/}
                  <Autocomplete
                    fullWidth
                    disabled={disablePaquete}
                    inputValue={inputValuePaq}
                    onInputChange={(event, newInputValue) => {
                      setInputValuePaq(newInputValue);
                    }}
                    options={listaPaquetearray}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    getOptionLabel={(option) => ` ${option.nombre_paquete}`}
                    onChange={(event, value) => {
                      formik.setFieldValue("id_paquete", value?.id_paquete || "");
                      setInputValuePaq(value?.nombre_paquete || ""); // sincroniza el texto visible al seleccionar
                    }}
                    value={
                      listaPaquetearray.find(
                        (paq) => paq.id_paquete === formik.values.id_paquete,
                      ) || null
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Paquete"
                        {...getFieldProps("id_paquete")}
                        error={Boolean(touched.id_paquete && errors.id_paquete)}
                        helperText={touched.id_paquete && errors.id_paquete}
                      />
                    )}
                  />
                  {/* Autocomplete Categoría Pedido*/}
                  <Autocomplete
                    fullWidth
                    options={listaArrCategoriaPed}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    inputValue={inputValueCat}
                    onInputChange={handleIChangeCategoria}
                    getOptionLabel={(option) => ` ${option.title}`}
                    onChange={(event, value) =>
                      formik.setFieldValue("id_cat_ped", value?.id_cat_ped)
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Categoria Pedido"
                        {...getFieldProps("id_cat_ped")}
                        error={Boolean(touched.id_cat_ped && errors.id_cat_ped)}
                        helperText={touched.id_cat_ped && errors.id_cat_ped}
                      />
                    )}
                  />

                  {/* Cantidad */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      fullWidth
                      label="*Cantidad"
                      {...getFieldProps("cantidad")}
                      error={Boolean(touched.cantidad && errors.cantidad)}
                      helperText={touched.cantidad && errors.cantidad}
                    />

                    {/* <Autocomplete
                  fullWidth
                  inputValue={inputValue}
                  disabled={!habilitado}
                  onInputChange={handleIChangeDescuento}
                  options={listaArrDes}
                  getOptionLabel={(option) => ` ${option.nombre}`}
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
                  Aplicar descuento
                </label> */}
                  </Stack>

                  {/* Status */}
                  <TextField
                    select
                    fullWidth
                    label="*status"
                    {...getFieldProps("status")}
                    SelectProps={{ native: true }}
                    error={Boolean(touched.status && errors.status)}
                    helperText={touched.status && errors.status}
                  >
                    <option value="" />
                    {status.map((option) => (
                      <option key={option.code} value={option.label}>
                        {option.label}
                      </option>
                    ))}
                  </TextField>

                  {/* Botones de Acción */}
                  <Stack direction="row" spacing={2} justifyContent="center">
                    <Box>
                      <IconButton type="submit" loading={isSubmitting ? 1 : 0}>
                        <GuardarIcon width="48" height="48" />
                      </IconButton>
                    </Box>
                    <Box>
                      <Button type="button" variant="contained" onClick={handleResetForm}>
                        Reiniciar
                      </Button>
                    </Box>
                  </Stack>
                </Stack>
              </Card>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
