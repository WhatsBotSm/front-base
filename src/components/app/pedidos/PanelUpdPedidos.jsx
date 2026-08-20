import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState, useEffect } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { usePedido } from "@/contexts/PedidoContext.jsx";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import GuardarIcon from "@/assets/iconos/guardar.jsx";
import { Button, Box, Grid, Card, Stack, TextField, IconButton, CssBaseline } from "@mui/material";
import { useDescuento } from "@/contexts/DescuentoContext.jsx";
import { blue } from "@mui/material/colors";

export default function PanelUpdPedidos({ pedido, descuento, onClose }) {
  const [intentos, setIntentos] = useState(0);
  const { actPedido, listaPedido } = usePedido();
  const { App, token } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const idbot = App?.idbot || 0;
  const [selectedCountry, setSelectedCountry] = useState("521");
  const [phone, setPhone] = useState(pedido?.phone || "");

  const { getAllDescuentosPaginados, listaDescuento } = useDescuento();
  const [inputValue, setInputValue] = useState("");

  const UpdatePedidoSchema = Yup.object().shape({
    email: Yup.string().required("Su correo es necesario").email(),
    phone: Yup.number()
      .typeError("Debe ser Numero")
      .min(0, "Deben ser Numeros Positivos")
      .integer("Numeros enteros")
      .required("Su telefono es necesario"),
    status_pedido: Yup.string().required("Estatus no puede estar vacio"),
    descuento_id: Yup.number().typeError("Debe ser Numero"),
  });
  //opciones para el status
  const status_pedido = [
    { code: "Aceptado", label: "Aceptado" },
    { code: "Procesado", label: "Procesado" },
    { code: "Cancelado", label: "Cancelado" },
    { code: "Pendiente", label: "Pendiente" },
  ];

  const handleIChangeDescuento = (event, newInputValue) => {
    event ? setInputValue(newInputValue) : "";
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
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_pedido: pedido?.id_pedido || "",
      status_pedido: pedido?.status_pedido || "",
      title: pedido?.title || "",
      email: pedido?.email || "",
      phone: pedido?.phone || "",
      link_pedido: pedido?.link_pedido || "",
      descuento_id: "0",
    },
    validationSchema: UpdatePedidoSchema,
    //onSubmit para el boton de actualizar
    onSubmit: async (pedido, { setErrors, setSubmitting, resetForm }) => {
      try {
        pedido = {
          idbot: idbot,
          ...pedido,
        };
        pedido.descuento_id = Number(pedido?.descuento_id);
        let ped_id = pedido.id_pedido;

        await actPedido(token, ped_id, pedido);

        enqueueSnackbar("Gracias,Se Actualizo su información de Pedido.", {
          variant: "success",
          style: { backgroundColor: blue[300], color: "white" },
        });
        onClose();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al Actualizar el pedido " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const { values, errors, touched, setValues, handleSubmit, getFieldProps, isSubmitting } = formik;

  //PARA Pedido actualizar
  const listaArrDes = Array.from(listaDescuento.values());
  useEffect(() => {
    if (pedido && listaArrDes.length > 0) {
      setValues({
        id_pedido: pedido?.id_pedido,
        status_pedido: pedido?.status_pedido,
        title: pedido?.title,
        email: pedido?.email,
        phone: pedido?.phone || "",
        link_pedido: pedido?.link_pedido,
        descuento_id: pedido?.descuento_id,
      });
      const found = listaArrDes?.find((e) => e.id_descuento === pedido.descuento_id);
      setInputValue(found?.nombre);
    }
  }, [pedido]);

  // CONSULTA DE descuento
  useEffect(() => {
    try {
      if (listaDescuento.size === 0 && intentos < 3) {
        getAllDescuentosPaginados(idbot, token, 1, 50, "", "", "", "");
      }
    } catch (error) {
      console.log("Error obteniendo datos de la base de datos de Descuentos ");
    }
  }, [listaArrDes, token]);

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 3 }}>
                <Stack spacing={3}>
                  {/* Correo Electrónico, Número de Celular y Status */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      fullWidth
                      label="Título"
                      {...getFieldProps("title")}
                      error={Boolean(touched.title && errors.title)}
                      helperText={touched.title && errors.title}
                    />
                    <TextField
                      fullWidth
                      select
                      label="Status"
                      {...getFieldProps("status_pedido")}
                      SelectProps={{ native: true }}
                      error={Boolean(touched.status_pedido && errors.status_pedido)}
                      helperText={touched.status_pedido && errors.status_pedido}
                    >
                      <option value="" />
                      {status_pedido.map((option) => (
                        <option key={option.code} value={option.label}>
                          {option.label}
                        </option>
                      ))}
                    </TextField>
                  </Stack>

                  {/* Título, Descuento y URL del Pedido */}
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField
                      fullWidth
                      label="Correo Electrónico"
                      {...getFieldProps("email")}
                      error={Boolean(touched.email && errors.email)}
                      helperText={touched.email && errors.email}
                    />
                    <CountryPhoneInput
                      selectedCountry={selectedCountry}
                      onCountryChange={handleCountryChange}
                      phone={phone}
                      onPhoneChange={handleChangePhone}
                    />
                  </Stack>
                  {/* <Autocomplete
                                fullWidth
                                options={listaArrDes || []}
                                getOptionLabel={(option) => option.nombre}
                                onChange={(event, value) =>
                                    formik.setFieldValue('descuento_id', value?.id_descuento)
                                }
                                inputValue={inputValue || ""}
                                onInputChange={handleIChangeDescuento}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Descuento"
                                        {...getFieldProps('id_descuento')}
                                        error={Boolean(touched.id_descuento && errors.id_descuento)}
                                        helperText={touched.id_descuento && errors.id_descuento}
                                    />
                                )}
                            /> */}
                  <TextField
                    fullWidth
                    label="URL del Pedido"
                    {...getFieldProps("link_pedido")}
                    error={Boolean(touched.link_pedido && errors.link_pedido)}
                    helperText={touched.link_pedido && errors.link_pedido}
                  />

                  {/* Botón Guardar */}
                  <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
                    <IconButton type="submit" aria-label="Guardar" loading={isSubmitting ? 1 : 0}>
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
//export default PanelUpdPedidos;
