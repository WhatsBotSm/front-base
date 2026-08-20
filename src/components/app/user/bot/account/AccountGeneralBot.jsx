import { useSnackbar } from "notistack";
import { useState, useRef, useEffect } from "react";
import { Field, Form, FormikProvider, useFormik } from "formik";
import { useConfiguraBot } from "@/contexts/ConfigBotContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useAsesor } from "@/contexts/AsesorContext.jsx";
import EditIcon from "@mui/icons-material/Edit";
import IconButton from "@mui/material/IconButton";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import { update } from "@/servicios/api/configura_bot.js";
import CancelarIcon from "@/assets/iconos/cancelar.jsx";
import ResetIcon from "@/assets/iconos/actualizar.jsx";

import { useTheme, useMediaQuery } from "@mui/material";
const version = import.meta.env.VITE_APP_ENTORNO;
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  // Switch,
  TextField,
  FormControlLabel,
  Link,
  Checkbox,
  Typography,
  Dialog,
  DialogContent,
} from "@mui/material";

import CountryPhoneInput from "../../../../forms/theme-elements/CountryPhoneInput.jsx";
import QrImageBot from "../conn/QrImageBot.jsx";
import QrImageBotOffline from "../conn/QrImageBotOffline.jsx";

export default function AccountGeneral() {
  const [counterReset, setCounterReset] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm")); // Detecta pantallas móviles
  const [onResetBot, setOnResetBot] = useState(true);
  const [handLive, setHandLive] = useState(false);
  const [counterPaintQr, setCounterPaintQr] = useState(1);
  const { App, statusBot, updStatusBot, token } = useApp();
  const configbot = App?.configbot || {};
  const [Edicion, setEdicion] = useState(null);
  const [isBlinking, setIsBlinking] = useState(false);
  // const [snackbarOpen, setSnackbarOpen] = useState(false);
  const botnameref = useRef(null);
  const addressRef = useRef(null);
  const phoneRef = useRef(null);
  const emailRef = useRef(null);
  const [isBotActive, setIsBotActive] = useState(statusBot);
  const { enqueueSnackbar } = useSnackbar();
  const { loadedBot, bot, setResetBotInstance } = useConfiguraBot();
  const { registraAsesor } = useAsesor();
  const [openRestartDialog, setOpenRestartDialog] = useState(false);
  const [openChangeStatusDialog, setOpenChangeStatusDialog] = useState(false);

  const handleOpenRestartDialog = () => {
    setOpenRestartDialog(true);
  };

  const handleCloseRestartDialog = () => {
    setOpenRestartDialog(false);
  };
  const handleOpenStatusDialog = () => {
    setOpenChangeStatusDialog(true);
  };

  const handleCloseStatusDialog = () => {
    setOpenChangeStatusDialog(false);
  };

  const handleRestartBot = async () => {
    setOnResetBot(false);
    if (counterReset < 4) {
      let countTempRst = counterReset + 1;
      setCounterReset(countTempRst);
      await setResetBotInstance(configbot.phone, version, configbot.namebot, "restart");
      setOnResetBot(true);
    }
    handleCloseRestartDialog();
  };

  const handleToggleBot = async () => {
    const newStatus = !isBotActive;
    try {
      const action = newStatus ? "start" : "stop";
      setResetBotInstance(configbot.phone, version, configbot.namebot, action);
      setIsBotActive(newStatus);
      updStatusBot(newStatus);
      handleCloseStatusDialog();
    } catch (error) {
      enqueueSnackbar("Error al cambiar el estado del bot: " + error.message, {
        variant: "error",
      });
    }
  };

  // const handleBotSwitch = (event) => {
  //   setIsBotActive(event.target.checked); // Actualiza el estado del bot
  //   setSnackbarOpen(true); // Abre el Snackbar
  // };

  // Función para enfocar en el campo correspondiente
  const focusField = (field) => {
    const refs = {
      namebot: botnameref,
      address: addressRef,
      phone: phoneRef,
      email: emailRef,
    };
    if (refs[field] && refs[field].current) {
      refs[field].current.focus();
    }
  };

  const handleEditar = (field, ref) => {
    setEdicion(field); // Editar
    focusField(field);
  };

  //guarddar
  const handleGuardar = () => {
    formik.handleSubmit(); // Guardar cambios
    setEdicion(null);
  };

  const changeHandlerLive = () => {
    setHandLive(!handLive);
    setOnResetBot(!onResetBot);
  };

  const epoch = App?.timeSession || Date.now() / 1000;
  const date = new Date(epoch * 1000);

  const fechaMX = date.toLocaleString("es-MX", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      idbot: configbot?.idbot || "0",
      photoURL: bot?.photoURL || "",
      namebot: configbot?.namebot || "namebot",
      status: configbot?.status || false,
      address: configbot?.address || "address",
      phone: configbot?.phone || "phone",
      email: configbot?.email || "email",
      // cnf_days_online: bot?.cnf_days_online || "cnf_days_online",
      updated: fechaMX || "updated",
    },
    onSubmit: async (values, { setErrors, setSubmitting }) => {
      try {
        const updatedate = {
          config: {
            idbot: parseInt(configbot.idbot),
            namebot: values.namebot,
            address: values.address,
            phone: parseInt(values.phone),
            email: values.email,
          },
        };
        await update({ configbot: updatedate, token, idbot: configbot.idbot });
        enqueueSnackbar("Enviando datos...", { variant: "info" });
        setEdicion(null);
        enqueueSnackbar("Gracias,Se actualizo su información.", { variant: "success" });
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { errors, touched, setFieldValue } = formik;

  const handleDrop = (setPreview, setPhotoURL) => (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      let preview = URL.createObjectURL(file);
      setFieldValue("photoURL", {
        ...file,
        preview,
      });
      setPreview(preview);
    }
  };

  const handleCountryChange = (e) => {
    setFieldValue("country", e.target.value);
  };

  const handleChangePhone = (e) => {
    setFieldValue("phoneNumber", e.target.value.replace(/[^0-9]/g, ""));
  };

  useEffect(() => {
    setIsBotActive(statusBot);
  }, [statusBot]);

  return (
    <div style={{ minHeight: "auto" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", alignItems: "left" }}>
        <Dialog open={openRestartDialog} onClose={handleCloseRestartDialog}>
          <Grid justifyContent="center">
            <DialogContent>
              <Box sx={{ textAlign: "center", padding: 2 }}>
                <Typography variant="h4" component="h2" gutterBottom>
                  ¿Está seguro de que quiere reiniciar su bot?
                </Typography>
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                  <Button
                    onClick={handleCloseRestartDialog}
                    disabled={!onResetBot}
                    sx={{
                      flexDirection: "column",
                      paddingX: 1.5,
                      borderRadius: 5,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        boxShadow: 1,
                        transform: "translateY(-2px)",
                      },
                      "&.Mui-disabled": {
                        opacity: 0.5,
                      },
                    }}
                  >
                    <CancelarIcon width="48" height="48" />
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 1.5 }}>
                      CANCELAR
                    </Typography>
                  </Button>
                  <Button
                    onClick={handleRestartBot}
                    disabled={!onResetBot}
                    sx={{
                      flexDirection: "column",
                      padding: 1.5,
                      borderRadius: 5,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        boxShadow: 1,
                        transform: "translateY(-2px)",
                      },
                      "&.Mui-disabled": {
                        opacity: 0.5,
                      },
                    }}
                  >
                    <ResetIcon width="48" height="48" />
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 1.5 }}>
                      REINICIAR
                    </Typography>
                  </Button>
                </Box>
              </Box>
            </DialogContent>
          </Grid>
        </Dialog>
        <Dialog open={openChangeStatusDialog} onClose={handleCloseStatusDialog}>
          <Grid justifyContent="center">
            <DialogContent>
              <Box sx={{ textAlign: "center", padding: 2 }}>
                <Typography variant="h4" component="h2" gutterBottom>
                  ¿Está seguro de que quiere {isBotActive ? "apagar" : "encender"} su bot?
                </Typography>
                <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                  <Button
                    onClick={handleCloseStatusDialog}
                    sx={{
                      flexDirection: "column",
                      paddingX: 1.5,
                      borderRadius: 5,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        boxShadow: 1,
                        transform: "translateY(-2px)",
                      },
                    }}
                  >
                    <CancelarIcon width="48" height="48" />
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 1.5 }}>
                      CANCELAR
                    </Typography>
                  </Button>
                  <Button
                    onClick={handleToggleBot}
                    sx={{
                      flexDirection: "column",
                      padding: 1.5,
                      borderRadius: 5,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        boxShadow: 1,
                        transform: "translateY(-2px)",
                      },
                      "&.Mui-disabled": {
                        opacity: 0.5,
                      },
                    }}
                  >
                    <ResetIcon width="48" height="48" />
                    <Typography variant="body2" fontWeight={600} sx={{ mt: 1.5 }}>
                      {isBotActive ? "APAGAR" : "ENCENDER"}
                    </Typography>
                  </Button>
                </Box>
              </Box>
            </DialogContent>
          </Grid>
        </Dialog>
        <Grid container spacing={4}>
          {/* código QR */}
          <Grid item xs={11} md={5} lg={5}>
            <Card
              sx={{
                padding: "24px",
                alignItems: "center",
                transition: "transform 0.3s,box-shadow 0.3s",
              }}
            >
              <Grid container spacing={4}>
                <Grid item xs={12}>
                  <Typography variant="h4">Estado del Bot</Typography>
                </Grid>
                <Grid item xs={9} md={8} lg={12}>
                  <Box sx={{ mb: 3, width: "100%", maxWidth: 300 }}>
                    {handLive ? (
                      <QrImageBot counter={counterPaintQr} />
                    ) : (
                      <QrImageBotOffline counter={counterPaintQr} />
                    )}
                    {/* {isBotActive ? (
                      <QrImageBot counter={counterPaintQr} />
                    ) : (
                      <QrImageBotOffline
                        counter={counterPaintQr}
                        message="El bot está apagado. Enciéndelo"
                      />
                    )} */}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  {loadedBot ? (
                    <Stack
                      direction={isMobile ? "column" : "row"} // Columna para mobile, fila para desktop
                      spacing={2}
                      alignItems="center"
                      justifyContent={isMobile ? "flex-start" : "center"} // Ajuste de alineación
                      sx={{ gap: isMobile ? 1 : 2, padding: isMobile ? 2 : 0 }} // Espaciado extra en mobile
                    >
                      <Button
                        variant="contained"
                        size="small"
                        component={Link}
                        onClick={handleOpenRestartDialog}
                        // disabled={!onResetBot}
                      >
                        Reiniciar
                      </Button>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={handLive}
                            color="primary"
                            onChange={changeHandlerLive}
                            disabled={!isBotActive}
                          />
                        }
                        label="Ver en vivo"
                      />
                    </Stack>
                  ) : (
                    ""
                  )}
                  <Grid item xs={12}>
                    {/* <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
                      <FormControlLabel
                        control={
                          <Switch
                            checked={isBotActive}
                            onChange={handleOpenStatusDialog}
                            color="primary"
                          />
                        }
                        label={isBotActive ? "Bot Encendido" : "Bot Apagado"}
                      />
                    </Stack> */}
                  </Grid>
                </Grid>
              </Grid>
            </Card>
          </Grid>
          {/* formulario */}
          <Grid item xs={11} md={7} lg={7}>
            <Card sx={{ padding: "24px", transition: "transform 0.3s,box-shadow 0.3s" }}>
              <FormikProvider value={formik}>
                <Form autoComplete="off" noValidate onSubmit={formik.handleSubmit}>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Typography variant="h4">Datos Cuenta</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Field
                          as={TextField}
                          inputRef={botnameref}
                          name="namebot"
                          {...formik.getFieldProps("namebot")}
                          error={Boolean(touched.nombre && errors.nombre)}
                          helperText={touched.nombre && errors.nombre}
                          label="Nombre del Bot"
                          variant="outlined"
                          InputProps={{
                            readOnly: Edicion !== "namebot", // Desactivar campo si no está en edición osea que no puede escribir
                          }}
                          className={isBlinking && Edicion === "namebot" ? "blinking" : ""}
                        />
                        <IconButton
                          onClick={() =>
                            Edicion === "namebot"
                              ? handleGuardar()
                              : handleEditar("namebot", botnameref)
                          }
                        >
                          {Edicion === "namebot" ? <SaveAltIcon /> : <EditIcon />}
                        </IconButton>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Field
                          as={TextField}
                          inputRef={addressRef}
                          InputProps={{
                            readOnly: Edicion !== "address",
                          }}
                          name="address"
                          label="Dirección"
                          variant="outlined"
                        />
                        <IconButton
                          onClick={() =>
                            Edicion === "address"
                              ? handleGuardar()
                              : handleEditar("address", addressRef)
                          }
                        >
                          {Edicion === "address" ? <SaveAltIcon /> : <EditIcon />}
                        </IconButton>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Field
                          as={TextField}
                          inputRef={phoneRef}
                          InputProps={{
                            readOnly: Edicion !== "phone",
                          }}
                          name="phone"
                          label="Teléfono"
                          variant="outlined"
                        />
                        <IconButton
                          onClick={() =>
                            Edicion === "phone" ? handleGuardar() : handleEditar("phone", phoneRef)
                          }
                        >
                          {Edicion === "phone" ? <SaveAltIcon /> : <EditIcon />}
                        </IconButton>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={12}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Field
                          as={TextField}
                          inputRef={emailRef}
                          InputProps={{
                            readOnly: Edicion !== "email",
                          }}
                          name="email"
                          label="Correo electrónico "
                          type="email"
                          variant="outlined"
                        />
                        <IconButton
                          onClick={() =>
                            Edicion === "email" ? handleGuardar() : handleEditar("email", emailRef)
                          }
                        >
                          {Edicion === "email" ? <SaveAltIcon /> : <EditIcon />}
                        </IconButton>
                      </Box>
                    </Grid>
                    {/* <Grid item xs={10} sm={12}>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Field
                          as={TextField}
                          name="cnf_days_online"
                          label="Days Online Configuration"
                          variant="outlined"
                          disabled
                        />
                      </Box>
                    </Grid> */}
                  </Grid>
                  <Grid item xs={10} sm={12} sx={{ marginTop: "19px" }}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Field
                        disabled
                        as={TextField}
                        name="updated"
                        label="Ultimo inicio de sesión"
                        variant="outlined"
                      />
                    </Box>
                  </Grid>
                </Form>
              </FormikProvider>
            </Card>
          </Grid>
          {/* fin formulario */}
        </Grid>
      </div>
    </div>
  );
}
