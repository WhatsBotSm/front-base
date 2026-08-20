import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  TextField,
  Paper,
  Grid,
  useTheme,
  useMediaQuery,
  Stack,
} from "@mui/material";

import { useAdmin } from "@/contexts/AdminContext.jsx";
import PanelRegistroPerfiles from "./PanelRegistroPerfiles.jsx";
// import perfil from './PanelRegistroPerfiles.jsx';
import SeleccionPermisos from "./seleccionPermisos.jsx";
import SeleccionarUsuario from "./seleccionarUsuario.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";

const steps = ["Elegir usuario", "Permisos"];

export default function VistaWizardPerfiles() {
  const [activeStep, setActiveStep] = useState(0);
  const [response, setResponse] = useState("");
  const [selectedOption, setSelectedOption] = useState("crear");
  const [perfilCase0, setPerfilCase0] = useState(null);
  const [usuarioCase1, setUsuarioCase1] = useState(null);
  const [permisosCase2, setPermisosCase2] = useState(null);
  const { createPermisos } = useAdmin();
  const { App, token, configCollections } = useApp();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSendRequest = () => {
    try {
      createPermisos(token, { datos: permisosCase2 });
      setTimeout(() => {
        setResponse(
          JSON.stringify(
            {
              resultado: {
                ...permisosCase2,
              },
            },
            null,
            2,
          ),
        );
      }, 1000);
    } catch (error) {
      console.error("Error en handleSendRequest:", error.message);
      setResponse("No fue posible guardar los permisos. Intenta nuevamente.");
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <SeleccionarUsuario setUsuario={setUsuarioCase1} />
          </Box>
        );
      case 1:
        return (
          <Box>
            <Stack>
              <SeleccionPermisos
                perfilCase0={perfilCase0}
                usuarioCase1={usuarioCase1}
                setPermisos={setPermisosCase2}
              />
            </Stack>
          </Box>
        );
      default:
        return "Paso no disponible";
    }
  };

  return (
    <Box sx={{ width: "100%", maxWidth: 1200, margin: "auto" }}>
      {/* <Typography variant="h4" align="center" gutterBottom>
        Asigna permisos a un usuario
      </Typography> */}
      <Grid container spacing={2}>
        {/* Stepper */}
        <Grid item xs={12} sm={12} md={3}>
          <Paper>
            <Stepper activeStep={activeStep} orientation={isMobile ? "horizontal" : "vertical"}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Grid>
        {/* Content */}
        <Grid item xs={12} sm={12} md={9}>
          <Paper>
            {getStepContent(activeStep)}
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}>
              <Button disabled={activeStep === 0} onClick={handleBack}>
                Atrás
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={activeStep === steps.length - 1 ? handleSendRequest : handleNext}
              >
                {activeStep === steps.length - 1 ? "Guardar datos" : "Siguiente"}
              </Button>
            </Box>
          </Paper>
          {response && (
            <Paper>
              <Typography variant="h6">Permisos:</Typography>
              <TextField
                fullWidth
                multiline
                rows={10}
                value={response}
                InputProps={{ readOnly: true }}
              />
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
