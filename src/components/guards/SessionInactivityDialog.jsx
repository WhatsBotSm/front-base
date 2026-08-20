import React from "react";
import { AlertCircle, Clock3, RefreshCcw, ShieldAlert, LogOut } from "lucide-react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Box,
  Stack,
  Typography,
  Button,
} from "@mui/material";
import { formatSessionCountdown } from "@/contexts/app/sessionLifecycle.js";

const phaseConfig = {
  active: {
    title: "Sesión activa",
    severity: "info",
  },
  warning: {
    title: "Tu sesión está por terminar",
    severity: "warning",
  },
  expired: {
    title: "Sesión cerrada",
    severity: "error",
  },
};

const SessionInactivityDialog = ({
  open,
  phase = "warning",
  idleTimeMs = 0,
  secondsUntilClose = null,
  canRecover = false,
  onKeepAlive,
  onLogout,
}) => {
  const currentPhase = phaseConfig[phase] || phaseConfig.warning;
  const countdownLabel =
    typeof secondsUntilClose === "number" ? formatSessionCountdown(secondsUntilClose) : "pendiente";
  const countdownMinutes =
    typeof secondsUntilClose === "number" ? Math.max(0, Math.ceil(secondsUntilClose / 60)) : null;

  return (
    <Dialog open={open} onClose={() => {}} disableEscapeKeyDown fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 1 }}>{currentPhase.title}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.25,
              py: 2,
              px: 2,
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              background:
                phase === "expired"
                  ? "linear-gradient(180deg, rgba(244,67,54,0.08) 0%, rgba(255,255,255,0.96) 100%)"
                  : "linear-gradient(180deg, rgba(255,171,0,0.10) 0%, rgba(255,255,255,0.96) 100%)",
            }}
          >
            <Box
              sx={{
                width: 88,
                height: 88,
                display: "grid",
                placeItems: "center",
                borderRadius: "50%",
                border: "2px solid",
                borderColor: phase === "expired" ? "error.main" : "warning.main",
                color: phase === "expired" ? "error.main" : "warning.main",
                backgroundColor: "background.paper",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              }}
            >
              <Clock3 size={38} />
            </Box>

            <Typography variant="h3" sx={{ fontWeight: 900, lineHeight: 1 }}>
              {countdownLabel}
            </Typography>
  
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2, gap: 1, flexWrap: "wrap" }}>
        {phase !== "expired" && (
          <Button variant="outlined" onClick={onLogout} startIcon={<LogOut className="h-4 w-4" />}>
            Cerrar sesión segura
          </Button>
        )}
        <Button
          variant="contained"
          onClick={onKeepAlive}
          startIcon={canRecover ? <RefreshCcw className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
        >
          {canRecover ? "Seguir conectado" : "Mantener sesión"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SessionInactivityDialog;
