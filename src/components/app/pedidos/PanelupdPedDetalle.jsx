// Importar librerías y componentes necesarios
import * as Yup from "yup"; // Biblioteca para validación de esquemas
import React, { useState, useEffect, useMemo } from "react"; // Importar React y hooks
import { Form, FormikProvider, useFormik } from "formik"; // Librería Formik para manejo de formularios
import { useSnackbar } from "notistack"; // Hook para mostrar notificaciones
import { useApp } from "@/contexts/AppContext.jsx"; // Contexto para la aplicación
import { usePaquete } from "@/contexts/PaqueteContext.jsx"; // Contexto para paquetes
import { useProducto } from "@/contexts/ProductoContext.jsx"; // Contexto para productos
import { useDetallePedido } from "@/contexts/PedidoDetalleContext.jsx"; // Contexto para detalles de pedidos
import Autocomplete from "@mui/material/Autocomplete"; // Componente Autocomplete de MUI
import { blue } from "@mui/material/colors"; // Colores de MUI
import GuardarIcon from "@/assets/iconos/guardar.jsx"; // Icono guardar
import useFirestore from "@/hooks/firestore.jsx";
// Importar componentes de MUI
import { Button, Box, Grid, Card, CssBaseline, TextField, IconButton } from "@mui/material";

// Componente principal
export default function PanelupdPedidoDetalle({ detallePedido, onClose }) {
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const [, forceUpdate] = useState(0);
  // Controlan si los autocomplete están activos o deshabilitados.
  const [disableProducto, setDisableProducto] = useState(false);
  const [disablePaquete, setDisablePaquete] = useState(false);
  const [disableCategoryProduct, setDisableCategoryProduct] = useState(false);
  const [disableInventario, setDisableInventario] = useState(false);
  // Guardan los valores escritos a mano en los autocomplete
  const [inputValueCat, setInputValueCat] = useState("");
  const [inputValuePaq, setInputValuePaq] = useState("");

  const [detallePedidoIni] = useState(detallePedido); // Guarda el detalle del pedido inicial
  const [inputValueProd, setInputValueProd] = useState(detallePedidoIni?.name_prod || ""); // Valor del producto en el input
  const [listaPaquetesActivos, setListaPaquetesActivos] = useState([]); // Lista de paquetes activos
  const { actdetallePedido } = useDetallePedido();
  // Obtener datos de los contextos
  const { updListaPaqu } = usePaquete(); // extrae solo el update
  const { enqueueSnackbar } = useSnackbar(); // Hook para mostrar notificaciones
  const { categorias_prod, inventario } = configCollections;

  // Opciones para el campo de estatus
  const status = [
    { code: "Aceptado", label: "Aceptado" },
    { code: "Compensado", label: "Compensado" },
    { code: "Pendiente", label: "Pendiente" },
  ];

  // Comparar los detalles del pedido inicial con los detalles actuales
  const compareDetallePedido = (detallePedidoIni, actualDetallePedido) => {
    let cambio2Paquete = cambiarProductoAPaquete(detallePedidoIni, actualDetallePedido);
    let cambio2Producto = cambiarPaqueteAProducto(detallePedidoIni, actualDetallePedido);
    let validaCambio2Paq = { res: cambio2Paquete, ruta: "cambiarProd2Paq" };
    let validaCambio2Prod = { res: cambio2Producto, ruta: "cambiarPaq2Prod" };
    let resultado = validaCambio(validaCambio2Prod, validaCambio2Paq, actualDetallePedido);
    return resultado.filter((e) => e.res == true);
  };

  // Verificar si se ha cambiado de paquete a producto
  const cambiarPaqueteAProducto = (detallePedidoIni, actualDetallePedido) => {
    let existeProdActual = actualDetallePedido?.id_producto > 0;
    return detallePedidoIni?.id_paquete > 0 && existeProdActual;
  };

  // Verificar si se ha cambiado de producto a paquete
  const cambiarProductoAPaquete = (detallePedidoIni, actualDetallePedido) => {
    let existePaqActual = actualDetallePedido?.id_paquete > 0;
    return detallePedidoIni?.id_producto > 0 && existePaqActual;
  };

  // Validar los cambios en los detalles del pedido
  const validaCambio = (cambio2Producto, cambio2Paquete, actualDetallePedido) => {
    let cambiarPaquete = { res: true, ruta: "cambiarPaquete" };
    let cambiarProducto = { res: true, ruta: "cambiarProducto" };
    let cambioProd =
      !cambio2Producto?.res & (actualDetallePedido?.id_producto > 0)
        ? cambiarProducto
        : cambio2Producto;
    let cambioPaq =
      !cambio2Paquete?.res & (actualDetallePedido?.id_paquete > 0)
        ? cambiarPaquete
        : cambio2Paquete;
    return [cambioProd, cambioPaq];
  };

  // Schema de validación de Formik
  const updpedidodetalleDetalleSchema = Yup.object()
    .shape({
      id_pedido: Yup.string().required("Seleccione uno"),
      status: Yup.string().required("*Seleccione uno"),
      cantidad: Yup.number()
        .typeError("Debe ser un número")
        .min(1, "Debe ser mayor a 0")
        .required("Cantidad es obligatoria"),
      id_cat_prod: Yup.string().nullable(),
      id_producto: Yup.string().nullable(),
      id_paquete: Yup.string().nullable(),
      id_inventario: Yup.string().when("id_producto", {
        is: (id_producto) => !!id_producto,
        then: Yup.string().required("*Seleccione un inventario"),
      }),

      // Validación conjunta: al menos uno de los dos debe estar
    })
    .test(
      "producto-o-paquete",
      "Debe seleccionar un Producto o un Paquete (no ambos)",
      function (values) {
        const { id_producto, id_paquete } = values;
        if (id_producto && id_paquete)
          return this.createError({ message: "No puede seleccionar ambos." });
        if (!id_producto && !id_paquete)
          return this.createError({ message: "Seleccione un Producto o un Paquete." });
        return true;
      },
    );

  // Configuración de Formik
  const formik = useFormik({
    enableReinitialize: true, // Habilitar reinicialización del formulario
    initialValues: {
      id_detalle_pedido: detallePedidoIni?.id_detalle_pedido,
      id_pedido: detallePedidoIni?.id_pedido || "",
      status: detallePedidoIni?.status,
      id_producto: detallePedidoIni?.id_producto,
      cantidad: detallePedidoIni?.cantidad || "",
      id_paquete: detallePedidoIni?.id_paquete,
      id_inventario: detallePedidoIni?.id_inventario,
    },
    validationSchema: updpedidodetalleDetalleSchema, // Esquema de validación
    onSubmit: async (actualDetallePedido, { setErrors, setSubmitting, resetForm }) => {
      console.log("Valores en submit:", actualDetallePedido);
      try {
        // Verificar si ambos campos están llenos
        if (actualDetallePedido.id_producto && actualDetallePedido.id_paquete) {
          // Mostrar mensaje de error si ambos campos están llenos
          enqueueSnackbar(
            "No se puede actualizar un producto y un paquete al mismo tiempo. Elija solo uno.",
            { variant: "error" },
          );
          return;
        }

        let idbot = App?.idbot || 0;
        actualDetallePedido = {
          idbot: idbot,
          ...actualDetallePedido,
        };
        delete actualDetallePedido.id_cat_ped;
        // Conversión de datos para la API
        actualDetallePedido.id_pedido = Number(actualDetallePedido?.id_pedido);
        actualDetallePedido.id_producto = Number(actualDetallePedido?.id_producto);
        actualDetallePedido.id_paquete = Number(actualDetallePedido?.id_paquete);
        actualDetallePedido.cantidad = Number(actualDetallePedido?.cantidad);
        actualDetallePedido.id_inventario = Number(actualDetallePedido?.id_inventario);
        let det_id = actualDetallePedido.id_pedido;
        let [accionARealizar] = compareDetallePedido(detallePedidoIni, actualDetallePedido);
        await actdetallePedido(token, det_id, actualDetallePedido, accionARealizar.ruta);

        resetForm();
        onClose(); // Cerrar el formulario
        enqueueSnackbar("Gracias, se actualizó su información de Pedido Detalle.", {
          variant: "success",
          style: { backgroundColor: blue[300], color: "white" },
        });
      } catch (error) {
        console.log("error.values", error);
        setErrors({ submit: error.message }); // Mostrar errores en el formulario
        enqueueSnackbar("Error al actualizar detalle " + error.message, {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    forceUpdate((n) => n + 1);
  }, [disableProducto, disableCategoryProduct]); // Forzar los disable

  const {
    updListaProd,
    updListaCat,
    updListaInv,
    // listaProducto y categorias se consultan vía Firestore en este flujo
  } = useProducto(); // Llama al context de producto para desplegar la lista en autocomplete

  // Manejar el cambio en la selección del paquete
  const handlePaqueteChange = (event, value) => {
    formik.setFieldValue("id_paquete", value?.id_paquete || null);
    formik.setFieldValue("id_producto", null); // Limpiar producto
    formik.setFieldValue("id_cat_prod", null); // Limpiar categoría
    setInputValuePaq(value?.nombre_paquete || "");
    setInputValueProd(""); // Limpiar texto visible de producto

    if (value) {
      setDisableProducto(true); // Deshabilitar producto
      setDisableCategoryProduct(true); // Deshabilitar categoría
    } else {
      setDisableProducto(false); // Habilitar producto
      setDisableCategoryProduct(false); // Habilitar categoría
    }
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
  const dynamicRefProductos = useMemo(() => {
    if (!configCollections?.productos?.collectionName || !formik.values.id_cat_prod) return null;
    return resolveCollectionPath(configCollections.productos.collectionName, {
      idCat: formik.values.id_cat_prod,
    });
  }, [
    configCollections?.productos?.collectionName,
    formik.values.id_cat_prod,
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
  }, [formik.values.id_producto]); // Cada que cambia el valor de producto se ejecuta este useEffect

  useEffect(() => {
    if (formik.values.id_producto) {
      // Si hay un producto seleccionado se habilita el inventario
      setDisableInventario(false); // Habilita el campo de inventario
    } else {
      // Si no hay un producto seleccionado se desabilita
      setDisableInventario(true); // Deshabilita el campo de inventario
      formik.setFieldValue("id_inventario", ""); // Limpia el valor de inventario
    }
  }, [formik.values.id_producto]);

  const collectionPaquete = useMemo(
    () => ({
      // Prepara los datos de paquetes
      ...configCollections.paquetes,
      updateContext: updListaPaqu,
    }),
    [updListaPaqu, configCollections.paquetes],
  );

  const { rowsMap: paquetesMap } = useFirestore(collectionPaquete); // Obtiene los paquetes desde Firestore

  useEffect(() => {
    if (paquetesMap && paquetesMap.size > 0) {
      setListaPaquetesActivos(Array.from(paquetesMap.values())); // Guarda los datos del paquete en un Array
    }
  }, [paquetesMap]);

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
      ...configCollections.productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, configCollections.productos, dynamicRefProductos],
  );

  // Obtienen los datos desde Firestore
  const { rowsMap: categorias } = useFirestore(collectionCatProd);
  const { rowsMap: listaProductoMap } = useFirestore(collectionProd);

  // Transforman los datos que vienen en Map a Arrays
  const ListaCat = Array.from(categorias.values());
  const ListaInv = Array.from(inventario_p.values());
  const ListaArrProd = Array.from(listaProductoMap.values());
  console.log("Inventarios filtrados: ", formik.values.id_producto, ListaInv);

  // Funciones para manejar cambios en los inputs de Autocomplete
  const handleIChangeProducto = (event, newInputValueProd) => {
    event ? setInputValueProd(newInputValueProd) : "";
  };
  const handleIChangeCategoria = (event, newInputValueCat) => {
    event ? setInputValueCat(newInputValueCat) : "";
  };
  //handle para manejar el control de autocomplete para productos y categoria productos
  const handledisabledCategory = (event, value) => {
    formik.setFieldValue("id_cat_prod", value?.id_cat_prod); // Guarda el id en formik
    // Si se selecciona una categoria, el autocomplete de producto se activa
    if (value) {
      setInputValueProd(""); // Limpia el texto del autocomplete de producto, para evitar que quede un producto de otra categoría.
    }
  };

  // Funciones para manejar habilitación/deshabilitación de campos
  const handleProductoChange = (event, value) => {
    if (value !== "") {
      setDisablePaquete(true); // Deshabilitar paquete cuando se selecciona producto
      // setDisableCategoryProduct(false); // Habilitar producto seleccionado
    } else {
      setDisablePaquete(false); // Habilitar paquete cuando no se selecciona producto
    }
  };
  const handledisabledInventario = (event, value) => {
    formik.setFieldValue("id_inventario", value?.id_inventario); // Actualiza el valor de id_inventario
    // Si se selecciona una categoria,el autocomplete de producto se activa
    if (value) {
      // Indica que hay una selección activa
    } else {
      // Indica que no hay una selección activa
    }
  };

  // Función para reiniciar el formulario
  const handleResetForm = () => {
    // Limpian los textos de los autocomplete
    setInputValueCat("");
    setInputValuePaq("");
    setInputValueProd("");

    setDisableProducto(false); // Resetear disableproducto
    setDisableCategoryProduct(false); // Resetear disableCategoryProduct
    setDisablePaquete(false); // Resetear disablePaquete
    setDisableInventario(false); // Resetear disableInventario
    formik.resetForm();
  };

  // Desestructurar valores, errores y métodos de Formik
  const { values, errors, touched, handleSubmit, getFieldProps } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container justifyContent="center">
              <Grid item xs={12} md={11} lg={10}>
                <Card sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, boxShadow: 4 }}>
                  <Grid container spacing={2}>
                    {/* Tipo de producto */}
                    <Grid item xs={12} sm={6} md={4}>
                      <Autocomplete
                        fullWidth
                        disabled={disableCategoryProduct}
                        inputValue={inputValueCat}
                        onInputChange={handleIChangeCategoria}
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
                        value={
                          ListaCat.find((cat) => cat.id_cat_prod === values.id_cat_prod) || null
                        }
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
                    </Grid>

                    {/* Producto */}
                    <Grid item xs={12} sm={6} md={4}>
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
                        onChange={(event, value) => {
                          formik.setFieldValue("id_producto", value?.id_producto || null);
                          formik.setFieldValue("id_paquete", null);
                          setInputValuePaq("");
                        }}
                        value={
                          ListaArrProd.find((prod) => prod.id_producto === values.id_producto) ||
                          null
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
                    </Grid>

                    {/* Paquete */}
                    <Grid item xs={12} sm={6} md={4}>
                      <Autocomplete
                        fullWidth
                        disabled={disablePaquete}
                        inputValue={inputValuePaq}
                        onInputChange={(event, newInputValue) => setInputValuePaq(newInputValue)}
                        options={listaPaquetesActivos}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        getOptionLabel={(option) => ` ${option.nombre_paquete}`}
                        onChange={handlePaqueteChange}
                        value={
                          listaPaquetesActivos.find(
                            (paq) => paq.id_paquete === values.id_paquete,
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
                    </Grid>

                    {/* Inventario */}
                    <Grid item xs={12} sm={6}>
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
                    </Grid>

                    {/* Status */}
                    <Grid item xs={12} sm={6}>
                      <TextField
                        select
                        fullWidth
                        label="*Status"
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
                    </Grid>

                    {/* Cantidad */}
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ maxWidth: 300, mx: "auto" }}>
                        <TextField
                          fullWidth
                          label="Cantidad"
                          {...getFieldProps("cantidad")}
                          error={Boolean(touched.cantidad && errors.cantidad)}
                          helperText={touched.cantidad && errors.cantidad}
                        />
                      </Box>
                    </Grid>

                    {/* Botones */}
                    <Grid item xs={12} mt={2}>
                      <Box
                        display="flex"
                        justifyContent="center"
                        gap={2}
                        flexDirection={{ xs: "column", sm: "row" }}
                      >
                        {/* Guardar */}
                        <IconButton type="submit" variant="contained">
                          <GuardarIcon width="48" height="48" />
                        </IconButton>

                        {/* Reiniciar */}
                        <Button variant="contained" type="button" onClick={handleResetForm}>
                          Reiniciar
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
