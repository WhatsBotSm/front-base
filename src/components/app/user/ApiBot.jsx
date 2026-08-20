import React, { useState, useEffect } from "react";
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Stack,
  Button,
  Typography,
  TextField,
  TextareaAutosize,
  Paper,
  Grid,
  useTheme,
  Tooltip,
  useMediaQuery,
  Alert,
  Snackbar,
} from "@mui/material";
import { ofuscaText } from "@/utils/RSABot.js";
import { styled } from "@mui/material/styles";
import { useApp } from "@/contexts/AppContext";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import { sendAlert } from "@/servicios/api/configura_bot.js";
const steps = ["Seguridad", "Mensaje", "Alerta"];
import useRealtimeDB from "@/hooks/realtimeDb.jsx";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  margin: theme.spacing(2, 0),
}));

export default function HTTPRequestTester() {
  const { App, token } = useApp();
  const configbot = App?.configbot || {};
  const idbot = App?.idbot || 0;
  const [selectedCountry, setSelectedCountry] = useState("521");
  const [activeStep, setActiveStep] = useState(0);
  const [method, setMethod] = useState("POST");
  const [url, setUrl] = useState(configbot.host_bot);
  const [headersApi, setHeadersApi] = useState();
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [enviando, setEnviando] = useState(true);
  const [llaves, setLlaves] = useState(null);
  const [copia, setCopia] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const body = { message, phoneBot: selectedCountry + phone };
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  //para realtimeDb
  const phoneoff = ofuscaText;
  const { rowsMap, isLoading, error, getKeysRSA } = useRealtimeDB(null, [], 10, null);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  // const handleSendRequest = () => {
  //   try {
  //     if (!headersApi || !llaves) {
  //       throw new Error("Headers o llaves no están disponibles.");
  //     }
  //     let headers = JSON.parse(headersApi);
  //     setEnviando(false);
  //     sendAlert({
  //       method: "post",
  //       url: `${url}/alert`,
  //       // keys,
  //       headers: {
  //         ...headers,
  //       },
  //       data: { "message": message, "phone": selectedCountry + phone },
  //     })
  //       .then((resultado) => {
  //         setResponse(JSON.stringify(resultado));
  //         console.log("resultado", resultado);
  //         setEnviando(true);
  //       })
  //       .catch((err) => {
  //         ;
  //         console.log("handleSendRequest", handleSendRequest);
  //         setEnviando(true);
  //       });
  //   } catch (error) {
  //     console.error("Error en handleSendRequest:", error.message);
  //   }
  // };
  const handleSendRequest = async () => {
    try {
      if (!headersApi || !llaves) {
        throw new Error("Headers o llaves no están disponibles.");
      }
      const headers = JSON.parse(headersApi);
      setEnviando(false);
      const resultado = await sendAlert({
        method: "post",
        url: `${url}/alert`,
        headers: { ...headers },
        data: { message, phone: selectedCountry + phone },
      });
      setResponse(JSON.stringify(resultado));
      setEnviando(true);
    } catch (error) {
      console.error("Error en handleSendRequest:", error.message);
      setResponse("Hubo un error al enviar la alerta.");
      setEnviando(true);
    }
  };

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    const temp_phone = e.target.value.replace(/[^0-9]/g, "");
    setPhone(temp_phone);
    // setFieldValue('phone', temp_phone);
  };

  const handleCopiar = (content) => {
    navigator.clipboard.writeText(JSON.stringify(content)).then(() => {
      setSnackbarOpen(true);
      // setTimeout(() => setCopia(false), 2000); // Desactiva después de 2 segundos
    });
  };
  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbarOpen(false);
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <div>
            <TextField
              fullWidth
              disabled
              multiline
              rows={3}
              label="Headers"
              value={headersApi}
              sx={{
                borderRadius: "8px",
                padding: "10px",
                whiteSpace: "pre-line", // Permite visualizarlo en formato JSON
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
              title={headersApi}
              InputProps={{
                readOnly: true,
                sx: { cursor: "default" },
              }}
            />
            <TextField
              fullWidth
              disabled
              multiline
              rows={3}
              label="Llaves"
              value={`{\n  "docId": "${llaves?.docId || "No disponible"}...", \n  "pass": "${llaves?.pass || "No disponible"}...", \n  "private": "${llaves?.private?.substring(0, 30) || "No disponible"}...", \n  "public": "${llaves?.public?.substring(0, 30) || "No disponible"}...",\n}`}
              sx={{
                borderRadius: "8px",
                padding: "10px",
                whiteSpace: "pre-line",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
              InputProps={{
                readOnly: true,
                sx: { cursor: "default" },
              }}
            />
            <Button onClick={() => handleCopiar({ headers: headersApi, llaves: llaves })}>
              <ContentCopyIcon />
            </Button>
          </div>
        );

      case 1:
        return (
          <Box
            sx={{
              display: isMobile ? "block" : "flex",
              flexDirection: isMobile ? "column" : "column",
              marginBottom: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "left",
                width: isMobile ? "300px" : "100%",
                marginBottom: 3,
              }}
            >
              <CountryPhoneInput
                selectedCountry={selectedCountry}
                onCountryChange={handleCountryChange}
                phone={phone}
                onPhoneChange={handleChangePhone}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Box>

            <TextField
              onChange={(e) => setMessage(e.target.value)}
              label="Mensaje"
              multiline
              rows={3}
            />
          </Box>
        );
      case 2:
        return (
          <Box>
            <Typography variant="h6">Revisa tu solicitud:</Typography>
            <Typography>Method: {method}</Typography>
            <Typography>URL: {url}</Typography>
            <Typography>Phone: {selectedCountry + phone}</Typography>
            <Typography>Body: {JSON.stringify(body)}</Typography>
          </Box>
        );
      default:
        return "Paso no disponible";
    }
  };

  useEffect(() => {
    if (idbot && token?.headers) {
      setHeadersApi(JSON.stringify(token));
      const { headers } = token;
      const headerData = {
        nombre_aplicativo: headers.nombre_aplicativo || "No disponible",
        identificador_usuario: headers.identificador_usuario || "No disponible",
        idsession: headers.idsession || "No disponible",
      };
      setHeadersApi(JSON.stringify(headerData, null, 2));
    }
    if (!llaves?.docId) {
      getKeysRSA(configbot.phone).then((llavesFB) => {
        const {
          created,
          docId,
          pass,
          epochKey,
          seed,
          private: privateKey,
          public: publicKey,
        } = llavesFB || {};
        setLlaves({
          docId: docId || "No disponible",
          pass: pass || "No disponible",
          private: privateKey?.bot || "No disponible",
          public: publicKey?.bot || "No disponible",
        });
      });
    }
  }, [token, llaves]);

  return (
    <Box
      sx={{
        width: isMobile ? "500px" : "100%",
        maxWidth: 1200,
        margin: "auto",
        p: isMobile ? 2 : 3,
      }}
    >
      <Typography
        variant={isMobile ? "h6" : "h4"}
        align={isMobile ? "left" : "center"}
        gutterBottom
      >
        Prueba tus alertas!
      </Typography>
      <Grid container spacing={isMobile ? 1 : 2}>
        {/* Stepper */}
        <Grid item xs={12} sm={12} md={3}>
          <StyledPaper>
            <Stepper activeStep={activeStep} orientation={isMobile ? "horizontal" : "vertical"}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </StyledPaper>
        </Grid>
        {/* Content */}
        <Grid item xs={12} md={9}>
          <StyledPaper>
            {getStepContent(activeStep)}
            <Box
              sx={{
                display: "flex",
                flexDirection: isMobile ? "row" : "row",
                justifyContent: isMobile ? "center" : "space-between",
                mt: 2,
                gap: isMobile ? 2 : 0,
              }}
            >
              <Button disabled={activeStep === 0} onClick={handleBack}>
                Atrás
              </Button>
              <Button
                variant="contained"
                color="primary"
                disabled={activeStep === steps.length - 1 && !enviando}
                onClick={activeStep === steps.length - 1 ? handleSendRequest : handleNext}
              >
                {activeStep === steps.length - 1 ? "Enviar " : "Siguiente"}
              </Button>
            </Box>
          </StyledPaper>
          {response && (
            <StyledPaper>
              <Typography variant="h6">Respuesta:</Typography>
              <TextField
                fullWidth
                multiline
                rows={10}
                value={response}
                InputProps={{ readOnly: true }}
              />
            </StyledPaper>
          )}
        </Grid>
      </Grid>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: "100%" }}>
          ¡Texto copiado al portapapeles!
        </Alert>
      </Snackbar>
    </Box>
  );
}
