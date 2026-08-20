import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Stack,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { login } from "@/servicios/api/login";
import { useApp } from "@/contexts/AppContext";
import { useTheme } from "@mui/material/styles";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import CountryPhoneInput from "@/components/forms/theme-elements/CountryPhoneInput.jsx";
import { readPendingAuthSession, savePendingAuthSession } from "./pendingAuthSession.js";

const AuthLogin = ({ title, subtitle, subtext }) => {
  const theme = useTheme();
  const { updApp, App } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedCountry, setSelectedCountry] = useState("521");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [flagNext, setFlagNext] = useState(true);
  const [shown, setShown] = useState(false);
  const [validation] = useState("");
  const [remember, setRemember] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  function isTokenValid(epoch, expiresInSeconds = 3600) {
    const numericEpoch = Number(epoch);

    if (!epoch || isNaN(numericEpoch) || !isFinite(numericEpoch)) {
      return false;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const expirationTime = numericEpoch + expiresInSeconds;

    return expirationTime > currentTime;
  }

  const switchShown = () => setShown(!shown);
  const handleChangeInput = (e) => {
    const { name, value } = e.target;
    if (name === "username") {
      setUsername(value);
    } else if (name === "password") {
      setPassword(value);
    }
  };

  const validaLogin = () => {
    let flag = "";
    if (username.length < 10 || username.length > 13 || password.length < 4) {
      flag = "Usuario o contraseña incorrectos.";
    }
    return flag;
  };

  useEffect(() => {
    const appLocalStr = localStorage.getItem("App");
    const appLocal = appLocalStr ? JSON.parse(appLocalStr) : null;

    if (isTokenValid(appLocal?.timeSession) && appLocal?.configbot) {
      updApp(appLocal);
    }
  }, []);

  useEffect(() => {
    const pendingSession = readPendingAuthSession();

    if (
      pendingSession &&
      isTokenValid(pendingSession.timeSession) &&
      location.pathname !== "/auth/verify"
    ) {
      navigate("/auth/verify", { replace: true });
      return;
    }

    if (App?.configbot && isTokenValid(App?.timeSession) && location.pathname !== "/auth/verify") {
      navigate("/panel", { replace: true });
    }
  }, [App, location.pathname, navigate]);

  const loginAdminChat = async () => {
    if (!flagNext) return;
    const validationError = validaLogin();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const requestBody = { phone: `${selectedCountry}${username}`, password };

    try {
      setFlagNext(false);
      setErrorMessage("");
      const { authState, firma } = await login(requestBody);
      if (authState) {
        savePendingAuthSession({
          username,
          password,
          countryCode: selectedCountry,
          loginState: authState,
          firma,
          sessionApp: authState.sessionApp,
          timeSession: authState.timeSession,
          idbot: authState.idbot,
        });
        updApp({
          ...authState,
          username,
          countryCode: selectedCountry,
          sessionApp: authState.sessionApp,
          timeSession: authState.timeSession,
          idbot: authState.idbot,
        });
        navigate("/auth/verify", { replace: true });
        return;
      }
      setFlagNext(true);
    } catch (err) {
      console.error(err);
      setFlagNext(true);
      setErrorMessage(err?.message || "Ocurrió un error al intentar iniciar sesión.");
    }
  };

  const handleRemember = (e) => {
    setRemember(e.target.checked);
  };

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };

  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setUsername(temp_phone);
  };

  return (
    <>
      {title && (
        <Typography fontWeight="700" variant="h2" mb={1} color={theme.palette.text.primary}>
          {title}
        </Typography>
      )}
      {subtext}
      <Stack
        className="elite-auth-form"
        spacing={2}
        sx={{
          background: "transparent",
          padding: 0,
          borderRadius: 0,
          border: "none",
          boxShadow: "none",
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loginAdminChat();
          }}
        >
          <Box>
            <CountryPhoneInput
              selectedCountry={selectedCountry}
              onCountryChange={handleCountryChange}
              phone={username}
              onPhoneChange={handleChangePhone}
            />
          </Box>

          <Box mt="25px">
            <TextField
              fullWidth
              id="password"
              name="password"
              label="Contraseña"
              type={shown ? "text" : "password"}
              variant="outlined"
              onChange={handleChangeInput}
              value={password}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={switchShown}
                      edge="end"
                      size="small"
                      type="button"
                      sx={{
                        p: 0.75,
                        ml: 0.5,
                        color:
                          theme.palette.mode === "dark"
                            ? "var(--app-ink-dark)"
                            : theme.palette.text.secondary,
                        "&:hover": {
                          backgroundColor:
                            theme.palette.mode === "dark"
                              ? "rgba(255, 255, 255, 0.06)"
                              : "rgba(11, 19, 32, 0.06)",
                        },
                      }}
                    >
                      {shown ? <Visibility sx={{ color: "inherit" }} /> : <VisibilityOff sx={{ color: "inherit" }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          {validation && (
            <Stack justifyContent="space-between" direction="row" alignItems="center" my={2}>
              <FormGroup>
                <FormControlLabel
                  control={<Checkbox checked={remember} onChange={handleRemember} />}
                  label="Recordar este dispositivo"
                />
              </FormGroup>
              <Typography
                component={Link}
                to="/"
                fontWeight="500"
                sx={{ textDecoration: "none", color: theme.palette.secondary.main }}
              >
                ¿Olvidaste tu contraseña?
              </Typography>
            </Stack>
          )}
          <Box mt={2}>
            {flagNext ? (
              <Button
                disabled={!flagNext}
                type="submit"
                color="primary"
                variant="contained"
                size="large"
                fullWidth
                sx={{ mt: 2 }}
              >
                Entrar
              </Button>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
              </Box>
            )}
          </Box>
        </form>

        {errorMessage && (
          <Alert
            severity="error"
            variant="outlined"
            sx={{
              mt: 2,
              border: "none",
              boxShadow: "none",
              color: "error.main",
            }}
          >
            {errorMessage}
          </Alert>
        )}
      </Stack>
      {subtitle}
    </>
  );
};

export default AuthLogin;
