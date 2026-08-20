import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useState } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useConfiguraBot } from "@/contexts/ConfigBotContext.jsx";
import { useAuthUser } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  FormControlLabel,
  FormGroup,
  Link,
  Checkbox,
  CssBaseline,
} from "@mui/material";
import QrImageBot from "../conn/QrImageBot.jsx";
import QrImageBotOffline from "../conn/QrImageBotOffline.jsx";

export default function AccountGeneral() {
  const [flagNext, setFlagNetxt] = useState(true);
  const [counterReset, setCounterReset] = useState(0);
  const [handLive, setHandLive] = useState(false);
  const counterPaintQr = 1;

  const { App } = useApp();
  const { enqueueSnackbar } = useSnackbar();
  const { bot, setResetBotInstance } = useConfiguraBot();
  const user = useAuthUser();

  const onclickResetBot = () => {
    if (counterReset === 0) {
      setResetBotInstance();
    }
  };

  const changeHandlerLive = () => {
    if (flagNext) {
      setCounterReset((current) => current + 1);
      setFlagNetxt(false);
    }
    setHandLive(flagNext);
  };

  const UpdateuserSchema = Yup.object().shape({
    name: Yup.string().required("Su nuombre es necesario"),
    lastName: Yup.string().required("Su apellido es necesario"),
    email: Yup.string().required("Su correo es necesario").email(),
    phoneNumber: Yup.string().required("Su telefono es necesario"),
  });

  const ArrDispName = ["Edgar", "Ramos"];

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: App?.namebot || ArrDispName[0] || "1",
      lastName: bot?.lastName || ArrDispName[1] || "2",
      email: App?.info.email || "3",
      phoneNumber: App?.info.phoneBot || "4",
      address: bot?.address || "5",
      houseNumber: bot?.houseNumber || "6",
      country: bot?.country || "7",
      state: App?.info.addressBot || "8",
      city: bot?.city || "9",
      suburb: bot?.suburb || "10",
      zipCode: bot?.post || "11",
    },
    validationSchema: UpdateuserSchema,
    onSubmit: async (values, { setErrors, setSubmitting }) => {
      try {
        const addressGeneral = [
          values.address,
          values.houseNumber,
          values.suburb,
          values.zipCode,
          values.city,
          values.state,
          values.country,
        ].join(", ");

        enqueueSnackbar("Enviando datos...", { variant: "info" });
        const ArrNames = values.name.split(" ");
        const ArrLastName = values.lastName.split(" ");
        bot.displayName = `${ArrNames[0]} ${ArrLastName[0]}` || "";
        values.displayName = user.displayName;
        void addressGeneral;
        enqueueSnackbar("Gracias,Se actualizo su información.", { variant: "success" });
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item container xs={12} md={4}>
                <Grid item container xs={11} md={10}>
                  {handLive ? (
                    <QrImageBot counter={counterPaintQr} />
                  ) : (
                    <QrImageBotOffline counter={counterPaintQr} />
                  )}
                </Grid>
                <Grid item container xs={1} md={2}>
                  <Grid item xs={12} md={12}>
                    <Stack
                      justifyContent="space-between"
                      direction="row"
                      alignItems="center"
                      my={2}
                    >
                      <Box>
                        <Button
                          color="primary"
                          variant="contained"
                          size="small"
                          fullWidth
                          component={Link}
                          onClick={onclickResetBot}
                          disabled={!flagNext}
                        >
                          Reiniciar
                        </Button>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Stack
                      justifyContent="space-between"
                      direction="row"
                      alignItems="center"
                      my={2}
                    >
                      <FormGroup>
                        <FormControlLabel
                          control={<Checkbox checked={handLive} onChange={changeHandlerLive} />}
                          label="Live"
                        />
                      </FormGroup>
                    </Stack>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={8}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={3}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <TextField
                        fullWidth
                        label="Nombre del negocio"
                        {...getFieldProps("name")}
                        error={Boolean(touched.name && errors.name)}
                        helperText={touched.name && errors.name}
                      />
                    </Stack>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <TextField
                        fullWidth
                        label="Correo Electrónico"
                        {...getFieldProps("email")}
                        error={Boolean(touched.email && errors.email)}
                        helperText={touched.email && errors.email}
                      />
                      <TextField
                        fullWidth
                        label="Número de celular"
                        {...getFieldProps("phoneNumber")}
                        error={Boolean(touched.phoneNumber && errors.phoneNumber)}
                        helperText={touched.phoneNumber && errors.phoneNumber}
                      />
                    </Stack>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      <TextField
                        fullWidth
                        label="Dirección"
                        {...getFieldProps("state")}
                        error={Boolean(touched.state && errors.state)}
                        helperText={touched.state && errors.state}
                      />
                    </Stack>
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
                      <Button type="submit" variant="contained" loading={isSubmitting ? 1 : 0}>
                        Actualizar Información
                      </Button>
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
