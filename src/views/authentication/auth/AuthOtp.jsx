import React, { useState, useEffect } from "react";
import { Button, Box, Typography, Stack, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { login, verify } from "@/servicios/api/login";
import { useSignIn, useAuthUser } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext";
import { useFirebase } from "@/contexts/FirebaseContext.jsx";
import { MuiOtpInput } from "mui-one-time-password-input";
import { useTheme } from "@mui/material/styles";
import { Dialog, DialogActions, DialogContent, DialogTitle, Divider, Chip } from "@mui/material";
import { PATH_BOT } from "@/routes/Paths";
import {
  createSubscriptionMock,
  evaluateSubscription,
  formatSubscriptionDate,
  getSubscriptionPlanId,
  getSubscriptionPlanName,
} from "@/utils/subscriptionStatus.js";
import {
  clearPendingAuthSession,
  readPendingAuthSession,
  savePendingAuthSession,
} from "./pendingAuthSession.js";

const AuthOtp = ({ title, subtitle, subtext }) => {
  const theme = useTheme();
  const { updApp, App } = useApp();
  const { loginCustomToken } = useFirebase();
  const auth = useAuthUser();
  const navigate = useNavigate();
  const signIn = useSignIn();
  const [session, setSession] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [otp, setOtp] = useState("");
  const [sending, sendingOtp] = useState(false);
  const [subscriptionGate, setSubscriptionGate] = useState(null);
  const hasActiveConfigbot = Boolean(App?.configbot);
  const appTimeSession = App?.timeSession;

  function isTokenValid(epoch) {
    if (!epoch) return null;
    const expiresInSeconds = 3600;
    const currentTime = Math.floor(new Date().getTime() / 1000.0);
    return epoch + expiresInSeconds > currentTime;
  }

  const handleChange = (newValue) => {
    setOtp(newValue);
  };

  const singUp = () => {
    clearPendingAuthSession();
    updApp(null);
    return navigate("/auth/login", { replace: true });
  };

  const handleComplete = async (value) => {
    try {
      if (!session) return navigate("/auth/login", { replace: true });
      let [idbot] = session.sessionApp.split("-");
      idbot = Number(idbot.replace("b", ""));
      const bodyOtp = {
        user: `${session.countryCode}${session.username}`,
        // secret: ofuscaText(session.password),
        otp: value,
        // firma: session.firma,
        timeSession: session.timeSession,
        sessionApp: session.sessionApp,
        sessionId: session.loginState.sessionId,
      };

      const config = await verify(bodyOtp, idbot);
      let { tokenFbSession } = config;
      const { authState } = config;
      const subscription =
        config?.authState?.subscription ||
        session?.loginState?.subscription ||
        session?.subscription ||
        createSubscriptionMock({
          idbot: idbot || session?.idbot,
          botName: config?.authState?.namebot || session?.loginState?.namebot,
          phone: `${session.countryCode}${session.username}`,
        });
      const subscriptionState = evaluateSubscription(subscription);
      const resBot = signIn(config);
      let resFb = await loginCustomToken(tokenFbSession);
      if (authState && resBot && resFb) {
        clearPendingAuthSession();
        updApp({
          ...(session.loginState || {}),
          idbot: authState.idbot,
          username: session.username,
          countryCode: session.countryCode,
          sessionApp: session.sessionApp,
          timeSession: session.timeSession,
          token: config.token,
          tokenType: config.tokenType,
          expiresIn: config.expiresIn,
          tokenFbSession: config.tokenFbSession,
          configbot: authState,
          perfil_access_id: config.perfil_access_id ?? session.perfil_access_id,
          subscription,
        });
        if (subscriptionState.state === "active" || subscriptionState.state === "unknown") {
          navigate("/panel", { replace: true });
          return;
        }

        setSubscriptionGate({
          ...subscriptionState,
          subscription,
        });
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err?.message || "No fue posible verificar el código.");
    }
  };

  const loginAdminChat = async () => {
    try {
      if (!session) {
        navigate("/auth/login", { replace: true });
        return;
      }

      sendingOtp(true);
      const resLogin = await login({
        phone: `${session.countryCode}${session.username}`,
        password: session.password,
      });
      const { authState, firma, perfil_access_id } = resLogin;
      if (authState) {
        setOtp("");
        const subscription =
          authState.subscription ||
          session?.loginState?.subscription ||
          createSubscriptionMock({
            idbot: authState.idbot,
            botName: authState.namebot,
            phone: `${session.countryCode}${session.username}`,
          });
        const nextSession = {
          ...session,
          loginState: authState,
          subscription,
          firma,
          sessionApp: authState.sessionApp,
          timeSession: authState.timeSession,
          idbot: authState.idbot,
          perfil_access_id: perfil_access_id ?? session.perfil_access_id,
        };
        setSession(nextSession);
        savePendingAuthSession(nextSession);
      }
      sendingOtp(false);
    } catch (err) {
      sendingOtp(false);
      console.error(err);
      setErrorMessage(err?.message || "No fue posible reenviar el código.");
      return navigate("/auth/login", { replace: true });
    }
  };

  const validateChar = (character) => {
    return /^[0-9]$/.test(character);
  };

  useEffect(() => {
    const pendingSession = readPendingAuthSession();
    const appLocalStr = localStorage.getItem("App");
    const appLocal = appLocalStr ? JSON.parse(appLocalStr) : null;
    const bot = auth();
    if (bot && App?.configbot && isTokenValid(App?.timeSession)) {
      clearPendingAuthSession();
      const subscriptionState = evaluateSubscription(App?.subscription);
      if (subscriptionState.state === "active" || subscriptionState.state === "unknown") {
        navigate("/panel");
        return;
      }
      if (subscriptionState.state !== "active" && subscriptionState.state !== "unknown") {
        if (!subscriptionGate) {
          setSubscriptionGate({
            ...subscriptionState,
            subscription:
              App?.subscription ||
              createSubscriptionMock({
                idbot: App?.idbot,
                botName: App?.configbot?.namebot,
                phone: `${App?.countryCode || ""}${App?.username || ""}`,
                scenario: "expiring_soon",
              }),
          });
        }
        return;
      }
    }
    if (!App?.configbot && appLocal?.configbot && isTokenValid(appLocal?.timeSession)) {
      updApp(appLocal);
      return;
    }
    if (!session && pendingSession && isTokenValid(pendingSession.timeSession)) {
      setSession(pendingSession);
      return;
    }
    if (!session && !pendingSession && !appLocal?.configbot) {
      navigate("/auth/login", { replace: true });
    }
  }, [appTimeSession, auth, hasActiveConfigbot, navigate, session, subscriptionGate, updApp, App]);

  const closeGate = () => {
    setSubscriptionGate(null);
    navigate("/panel", { replace: true });
  };

  const goToSubscription = () => {
    setSubscriptionGate(null);
    navigate(PATH_BOT.configura.path.nav, { replace: true, state: { tab: "Suscripcion" } });
  };

  const gateMeta = subscriptionGate
    ? {
        title:
          subscriptionGate.state === "expiring_soon"
            ? "Tu suscripción va a caducar pronto"
            : subscriptionGate.state === "expired"
              ? "La suscripción caducó"
              : "El bot fue dado de baja",
        message:
          subscriptionGate.state === "expiring_soon"
            ? `Quedan ${Math.max(subscriptionGate.daysRemaining, 0)} días. Revisa la pestaña Suscripción para pagar antes de que se bloquee el acceso.`
            : subscriptionGate.state === "expired"
              ? `La suscripción venció hace ${subscriptionGate.daysSinceExpiry || 0} días. Solo puedes continuar hacia Cuenta > Suscripción para realizar el pago.`
              : "Han pasado 60 días desde el vencimiento. Necesitas contacto para reactivar el bot.",
        showContinue: subscriptionGate.state === "expiring_soon",
      }
    : null;

  return (
    <>
      {title && (
        <Typography fontWeight="700" variant="h2" mb={1}>
          {title}
        </Typography>
      )}
      {subtext && (
        <Typography variant="body2" mb={2}>
          {subtext}
        </Typography>
      )}
      <Stack
        className="elite-auth-form elite-auth-otp"
        spacing={2}
        sx={{
          background: "transparent",
          padding: 0,
          borderRadius: 0,
          maxWidth: "100%",
          overflow: "hidden",
          border: "none",
          boxShadow: "none",
        }}
      >
        <form>
          <Box align="center" mb={4}>
            <Typography
              variant="subtitle1"
              fontWeight={600}
              component="label"
              htmlFor="codOtp"
              mb="5px"
              color={theme.palette.text.primary}
            >
              Ingresa tu código de verificación
            </Typography>
            <Button color="primary" size="small" onClick={loginAdminChat} disabled={sending}>
              Reenviar código
            </Button>
          </Box>

          {/* OTP Input con estilos responsivos pero manteniendo diseño original */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              "& .MuiOtpInput-Box": {
                gap: { xs: 1, sm: 2 },
                width: "100%",
                maxWidth: "400px",
                margin: "0 auto",
              },
              "& .MuiOtpInput-TextField": {
                width: { xs: "45px !important", sm: "56px !important" },
                height: { xs: "45px !important", sm: "56px !important" },
                "& input": {
                  fontSize: { xs: "1.25rem", sm: "1.5rem" },
                  fontWeight: "600",
                  textAlign: "center",
                },
              },
            }}
          >
            <MuiOtpInput
              TextFieldsProps={{
                type: "tel",
                inputMode: "numeric",
                autoComplete: "one-time-code",
                pattern: "[0-9]*",
              }}
              required
              length={6}
              value={otp}
              onChange={handleChange}
              onComplete={handleComplete}
              autoFocus
              validateChar={validateChar}
            />
          </Box>
        </form>

        <Button color="primary" size="small" onClick={singUp}>
          Ingresar con otra cuenta
        </Button>

        {errorMessage && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {errorMessage}
          </Alert>
        )}
      </Stack>

      <Dialog
        open={Boolean(subscriptionGate)}
        onClose={() => {}}
        disableEscapeKeyDown
        fullWidth
        maxWidth="sm"
      >
        {gateMeta && (
          <>
            <DialogTitle>{gateMeta.title}</DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip label={subscriptionGate?.state || "unknown"} color="warning" />
                  <Chip
                    label={formatSubscriptionDate(subscriptionGate?.subscription?.expiresAt)}
                    variant="outlined"
                  />
                  <Chip
                    label={`Plan ${getSubscriptionPlanName(subscriptionGate?.subscription)}`}
                    variant="outlined"
                  />
                  <Chip
                    label={`Plan ID ${getSubscriptionPlanId(subscriptionGate?.subscription) || "n/a"}`}
                    variant="outlined"
                  />
                </Stack>
                <Typography variant="body1">{gateMeta.message}</Typography>
                <Alert severity={subscriptionGate.locked ? "error" : "warning"}>
                  {subscriptionGate.state === "deactivated"
                    ? "El bot queda marcado para contacto y reactivación."
                    : subscriptionGate.locked
                      ? "Solo podrás acceder a Cuenta y a la nueva pestaña Suscripción."
                      : "Puedes ir a la pestaña Suscripción para pagar antes de que se bloquee el acceso."}
                </Alert>
                <Divider />
                <Typography variant="body2" color="text.secondary">
                  {subscriptionGate?.subscription?.supportMessage ||
                    "Esta validación usa datos mínimos en mock hasta que el API entregue la suscripción real."}
                </Typography>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 2, gap: 1, flexWrap: "wrap" }}>
              {gateMeta.showContinue && (
                <Button variant="outlined" onClick={closeGate}>
                  Cerrar
                </Button>
              )}
              <Button variant="contained" onClick={goToSubscription}>
                Aceptar
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {subtitle && (
        <Typography variant="subtitle2" mt={2}>
          {subtitle}
        </Typography>
      )}
    </>
  );
};

export default AuthOtp;
