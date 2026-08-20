import React, { useState, useEffect, useMemo } from "react";
import dayjs from "dayjs";
import { Grid, TextField, Typography, IconButton, Box } from "@mui/material";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import * as Yup from "yup";
import { useApp } from "../../../contexts/AppContext.jsx";
import { useProveedor } from "../../../contexts/ProveedorContext.jsx";
import GuardarIcon from "../../../assets/iconos/guardar.jsx";
import Autocomplete from "@mui/material/Autocomplete";
import { useProducto } from "../../../contexts/ProductoContext.jsx";
import useFirestore from "../../../hooks/firestore.jsx";

export default function RegistroPedidoAProveedor() {
  const { enqueueSnackbar } = useSnackbar();
  const { App, token, configCollections, resolveCollectionPath } = useApp();
  const idbot = App?.idbot || 0;

  const { updListaProd, updListaCat } = useProducto();
  const { insertSolicitudProv, nombres, getListaNombre } = useProveedor();
  const [inputValueNom, setInputValueNom] = useState("");

  //cat y prod
  const [selectCat, setSelectCat] = useState("");

  const [selectProd, setSelectProd] = useState("");
  const [inputValueCat, setInputValueCat] = useState("");
  const [inputValueProd, setInputValueProd] = useState("");
  const { categorias_prod, productos } = configCollections;

  const estatusOpciones = [
    { code: "Entregado", label: "entregado" },
    { code: "Cancelado", label: "cancelado" },
    { code: "Pendiente", label: "pendiente" },
  ];

  //Sirve para que la fecha estimada se pueda seleccionar ese mismo dia
  const hoy = dayjs().startOf("day");

  const PedidoSchema = Yup.object().shape({
    id_cat_prod: Yup.string().required("La categoria es requerida"),
    id_proveedor_solicitud: Yup.number().required("El proveedor obligatorio"),
    id_producto: Yup.string().required("El producto es requerido"),
    cantidad: Yup.number().min(1).required("Cantidad obligatoria"),
    precio_unitario: Yup.number().min(0).required("Precio unitario obligatorio"),
    fecha_solicitud: Yup.date()
      .required("Fecha de solicitud obligatoria")
      .min(dayjs().startOf("day"), "La fecha no puede ser anterior a hoy"),
    estatus_solicitud: Yup.string().required("Estatus obligatorio"),
    fecha_estimada_entrega: Yup.date()
      .required("Fecha estimada obligatoria")
      .when("fecha_solicitud", (fecha_solicitud, schema) =>
        fecha_solicitud
          ? schema.min(
              fecha_solicitud,
              "La fecha estimada no puede ser anterior a la fecha de solicitud",
            )
          : schema,
      ),
  });

  const formik = useFormik({
    initialValues: {
      id_cat_prod: "",
      nombre_cat: "",
      id_producto: "",
      nombre_producto: "",
      id_proveedor_solicitud: "",
      nombre_proveedor: "",
      cantidad: "",
      precio_compra: "",
      precio_unitario: "",
      fecha_solicitud: dayjs().format("YYYY-MM-DD"),
      estatus_solicitud: "",
      fecha_estimada_entrega: "",
    },
    validationSchema: PedidoSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const solprov = {
          idbot: idbot,
          ...values,
          //cat y prod
          id_cat_prod: Number(values.id_cat_prod),
          nombre_cat: values.nombre_cat,
          id_producto: Number(values.id_producto),
          nombre_producto: values.nombre_producto,
          id_proveedor_solicitud: Number(values.id_proveedor_solicitud),
          nombre_proveedor: values.nombre_proveedor,
          cantidad: Number(values.cantidad),
          precio_compra: Number(values.cantidad || 0) * Number(values.precio_unitario || 0),
          precio_unitario: Number(values.precio_unitario),
          fecha_solicitud: values.fecha_solicitud,
          estatus_solicitud: values.estatus_solicitud,
          fecha_estimada_entrega: values.fecha_estimada_entrega,
        };

        console.log(" Enviando datosSolicitud:", solprov);
        await insertSolicitudProv(token, solprov);
        enqueueSnackbar("Pedido registrado correctamente", { variant: "success" });
        resetForm();
        setInputValueNom("");
        setSelectCat(""); //cat y prod
      } catch (error) {
        console.error(" Error al registrar el pedido:", error);
        enqueueSnackbar("Error al registrar el pedido: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, resetForm, getFieldProps, setFieldValue } = formik;

  //cat y prod
  const dynamicRefProductos = useMemo(() => {
    return resolveCollectionPath(productos?.collectionName, {
      idCat: selectCat,
    });
  }, [productos?.collectionName, selectCat, resolveCollectionPath]);

  //prov
  const handleIChangeNombre = (event, newInputValue) => {
    event ? setInputValueNom(newInputValue) : "";
  };

  const collectionCatProd = useMemo(
    () => ({
      ...categorias_prod,
      updateContext: updListaCat,
    }),
    [updListaCat, categorias_prod],
  );

  const collectionProd = useMemo(
    () => ({
      ...productos,
      collectionName: dynamicRefProductos,
      updateContext: updListaProd,
    }),
    [updListaProd, productos, dynamicRefProductos],
  );

  const { rowsMap: categorias } = useFirestore(collectionCatProd);
  const { rowsMap: listaProducto } = useFirestore(collectionProd);

  const ListaCat = Array.from(categorias?.values() || []);
  const ListaProd = Array.from(listaProducto?.values() || []);
  const listaArrNom = Array.from(nombres.values());

  //proveedores
  useEffect(() => {
    const cargarProveedores = async () => {
      try {
        await getListaNombre(`proveedores_bot_${App?.idbot}`);
      } catch (error) {
        console.error("Error al cargar proveedores:", error);
      }
    };

    if (App?.idbot) {
      cargarProveedores();
    }
  }, [getListaNombre, App?.idbot]);

  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography variant="h5" mb={7}>
        Registrar Pedido A Proveedor
      </Typography>
      <FormikProvider value={formik}>
        <Form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={4}>
              <Autocomplete
                id="combo-box-demo"
                fullWidth
                inputValue={inputValueCat}
                options={ListaCat}
                onInputChange={(event, newInputValue) => setInputValueCat(newInputValue)}
                getOptionLabel={(option) => option.name_cat}
                onChange={(event, newValue) => {
                  setSelectCat(newValue?.id_cat_prod || "");
                  setFieldValue("id_cat_prod", newValue?.id_cat_prod || "");
                  setFieldValue("nombre_cat", newValue?.name_cat || "");
                }}
                value={ListaCat.find((cat) => cat.id_cat_prod === selectCat) || null}
                renderInput={(params) => (
                  <TextField
                    fullWidth
                    {...params}
                    label=" *Categoría del producto"
                    error={Boolean(touched.id_cat_prod && errors.id_cat_prod)}
                    helperText={touched.id_cat_prod && errors.id_cat_prod}
                  />
                )}
              />
            </Grid>

            <Grid item xs={4}>
              <Autocomplete
                fullWidth
                inputValue={inputValueProd}
                onInputChange={(event, newInputValue) => setInputValueProd(newInputValue)}
                options={ListaProd}
                getOptionLabel={(option) => option.name_prod || ""}
                onChange={(event, value) => {
                  setSelectProd(value?.id_producto || "");
                  setFieldValue("id_producto", value?.id_producto || "");
                  setFieldValue("nombre_producto", value?.name_prod || "");
                }}
                value={ListaProd.find((prod) => prod.id_producto === values.id_producto) || null}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label=" *Productos"
                    error={Boolean(touched.id_producto && errors.id_producto)}
                    helperText={touched.id_producto && errors.id_producto}
                  />
                )}
              />
            </Grid>

            <Grid item xs={4}>
              <Autocomplete
                fullWidth
                inputValue={inputValueNom}
                onInputChange={handleIChangeNombre}
                options={listaArrNom}
                getOptionLabel={(option) => option.nombre}
                onChange={(event, newValue) => {
                  setFieldValue("id_proveedor_solicitud", newValue?.id_proveedor || "");
                  setFieldValue("nombre_proveedor", newValue?.nombre || "");
                }}
                value={
                  listaArrNom.find((nom) => nom.id_proveedor === values.id_proveedor_solicitud) ||
                  null
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="*Proveedor"
                    error={Boolean(touched.id_proveedor_solicitud && errors.id_proveedor_solicitud)}
                    helperText={touched.id_proveedor_solicitud && errors.id_proveedor_solicitud}
                  />
                )}
              />
            </Grid>

            <Grid item xs={4} mt={3}>
              <TextField
                fullWidth
                label="*Cantidad"
                type="number"
                {...getFieldProps("cantidad")}
                error={Boolean(touched.cantidad && errors.cantidad)}
                helperText={touched.cantidad && errors.cantidad}
              />
            </Grid>

            <Grid item xs={4} mt={3}>
              <TextField
                fullWidth
                label="*Precio "
                name="precio_unitario"
                type="number"
                value={values.precio_unitario}
                {...getFieldProps("precio_unitario")}
                error={Boolean(touched.precio_unitario && errors.precio_unitario)}
                helperText={touched.precio_unitario && errors.precio_unitario}
              />
            </Grid>

            <Grid item xs={4} mt={3}>
              <TextField
                fullWidth
                label="Precio Total"
                name="precio_compra"
                type="number"
                value={
                  values.cantidad && values.precio_unitario
                    ? values.cantidad * values.precio_unitario
                    : 0
                }
                InputProps={{ readOnly: true }}
              />
            </Grid>

            <Grid item xs={4} mt={3}>
              <TextField
                fullWidth
                label="*Fecha de solicitud"
                name="fecha_solicitud"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={values.fecha_solicitud}
                {...getFieldProps("fecha_solicitud")}
                error={Boolean(touched.fecha_solicitud && errors.fecha_solicitud)}
                helperText={touched.fecha_solicitud && errors.fecha_solicitud}
              />
            </Grid>

            <Grid item xs={4} mt={3}>
              <TextField
                fullWidth
                label="*Fecha estimada entrega"
                name="fecha_estimada_entrega"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={values.fecha_estimada_entrega}
                {...getFieldProps("fecha_estimada_entrega")}
                error={Boolean(touched.fecha_estimada_entrega && errors.fecha_estimada_entrega)}
                helperText={touched.fecha_estimada_entrega && errors.fecha_estimada_entrega}
              />
            </Grid>

            <Grid item xs={4} mt={3}>
              <TextField
                select
                fullWidth
                label="*Estatus"
                name="estatus_solicitud"
                value={values.estatus_solicitud}
                {...getFieldProps("estatus_solicitud")}
                SelectProps={{ native: true }}
                error={Boolean(touched.estatus_solicitud && errors.estatus_solicitud)}
                helperText={touched.estatus_solicitud && errors.estatus_solicitud}
              >
                <option value="">Seleccione un estatus </option>
                {estatusOpciones.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sx={{ textAlign: "center", mt: 4 }}>
              <IconButton type="submit">
                <GuardarIcon width="48" height="48" />
              </IconButton>
            </Grid>
          </Grid>
        </Form>
      </FormikProvider>
    </Box>
  );
}
