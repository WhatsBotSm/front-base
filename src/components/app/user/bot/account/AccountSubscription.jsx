import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Card, Chip, Divider, Grid, Stack, Typography } from "@mui/material";
import { PATH_SUSCRIPCIONES } from "@/routes/Paths";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  evaluateSubscription,
  formatSubscriptionDate,
  getSubscriptionPlanId,
  getSubscriptionPlanName,
} from "@/utils/subscriptionStatus.js";

const getStatusMeta = (state) => {
  switch (state) {
    case "expiring_soon":
      return {
        color: "warning",
        label: "Por vencer",
        title: "La suscripción está cerca de caducar",
        description:
          "Aprovecha la pestaña Suscripción para pagar antes de que el acceso se limite.",
      };
    case "expired":
      return {
        color: "error",
        label: "Caducada",
        title: "La suscripción ya caducó",
        description:
          "Solo puedes permanecer en Cuenta > Suscripción para realizar el pago y reactivar el bot.",
      };
    case "deactivated":
      return {
        color: "error",
        label: "Baja del bot",
        title: "El bot fue dado de baja por inactividad",
        description:
          "Han pasado 60 días desde el vencimiento. Contacta al equipo para reactivar el bot.",
      };
    default:
      return {
        color: "success",
        label: "Activa",
        title: "Tu suscripción está al día",
        description: "No hay bloqueos activos y puedes administrar tu bot con normalidad.",
      };
  }
};

export default function AccountSubscription() {
  const navigate = useNavigate();
  const { App } = useApp();
  const subscription = useMemo(() => App?.subscription || {}, [App?.subscription]);

  const status = useMemo(() => evaluateSubscription(subscription), [subscription]);
  const meta = getStatusMeta(status.state);

  const amount = Number(subscription?.amount || 0);
  const currency = subscription?.currency || "MXN";
  const priceLabel = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
  }).format(amount);

  const handleGoToPayments = () => {
    navigate(PATH_SUSCRIPCIONES.pagos.path.nav);
  };

  return (
    <Card sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Suscripción
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Información mínima del plan y acceso al pago.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Chip label={meta.label} color={meta.color} variant="filled" />
          <Chip label={getSubscriptionPlanName(subscription)} variant="outlined" />
          <Chip label={`Plan ID ${getSubscriptionPlanId(subscription) || "n/a"}`} variant="outlined" />
          <Chip label={priceLabel} variant="outlined" />
        </Stack>

        <Alert severity={meta.color} variant="outlined">
          <Typography fontWeight={700} gutterBottom>
            {meta.title}
          </Typography>
          <Typography variant="body2">{meta.description}</Typography>
        </Alert>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ p: 2, height: "100%" }}>
              <Typography variant="subtitle2" color="text.secondary">
                Vence el
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {formatSubscriptionDate(subscription?.expiresAt)}
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                {status.state === "active" && "Puedes seguir usando el bot con normalidad."}
                {status.state === "expiring_soon" &&
                  `Quedan ${Math.max(status.daysRemaining, 0)} días para renovar.`}
                {status.state === "expired" &&
                  `Han pasado ${status.daysSinceExpiry || 0} días desde el vencimiento.`}
                {status.state === "deactivated" &&
                  `Se cumplieron ${status.deactivationDays} días y el bot quedó bloqueado.`}
              </Typography>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ p: 2, height: "100%" }}>
              <Typography variant="subtitle2" color="text.secondary">
                Siguiente paso
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {status.state === "active" ? "Mantener el plan" : "Realizar pago"}
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={1}>
                {subscription?.supportMessage ||
                  "Usa la pestaña Suscripción para revisar el estado y continuar con el pago."}
              </Typography>
            </Card>
          </Grid>
        </Grid>

        <Divider />

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="flex-end">
          <Button variant="outlined" onClick={handleGoToPayments}>
            Ir a pagos
          </Button>
          <Button variant="contained" onClick={handleGoToPayments}>
            Abrir suscripción
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
