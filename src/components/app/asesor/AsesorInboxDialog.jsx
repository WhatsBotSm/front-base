import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { AssignmentInd, CheckCircle, Close, Forum, Refresh, Send } from "@mui/icons-material";
import { fDateTimeSuffix } from "@/utils/formatTime";
import { sendAlert } from "@/servicios/api/configura_bot.js";
import { useApp } from "@/contexts/AppContext.jsx";
import {
  buildHeadersFromToken,
  buildSolicitudFallbackTimeline,
  getTimestampValue,
  inboxEstadoColorMap,
  normalizePhone,
} from "./inbox/asesorInboxUtils.js";
import useAsesorConversation from "./inbox/useAsesorConversation.js";

const bubbleSx = {
  user: {
    alignSelf: "flex-start",
    bgcolor: "background.paper",
    color: "text.primary",
    borderColor: "divider",
  },
  bot: {
    alignSelf: "flex-start",
    bgcolor: "info.light",
    color: "info.contrastText",
    borderColor: "transparent",
  },
  asesor: {
    alignSelf: "flex-end",
    bgcolor: "primary.main",
    color: "primary.contrastText",
    borderColor: "transparent",
  },
  system: {
    alignSelf: "center",
    bgcolor: "grey.100",
    color: "text.secondary",
    borderColor: "divider",
  },
};

const formatDate = (value) => {
  const date = getTimestampValue(value);
  return date ? fDateTimeSuffix(date) : "";
};

const AsesorInboxDialog = ({ open, solicitud, onClose, onAtender, onReasignar }) => {
  const { App, token } = useApp();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const {
    chat,
    chatPath,
    messages,
    isLoading,
    error: conversationError,
    reload,
    registerAdvisorMessage,
  } = useAsesorConversation({
    idBot: App?.idbot,
    solicitud,
    enabled: open,
  });

  useEffect(() => {
    if (open) {
      setMessage("");
      setError(null);
      setSuccess(null);
    }
  }, [open, solicitud?.id]);

  const fallbackTimeline = useMemo(() => buildSolicitudFallbackTimeline(solicitud), [solicitud]);

  const timeline = messages.length ? messages : fallbackTimeline;
  const hasRealHistory = messages.length > 0;
  const phone = normalizePhone(solicitud?.telefono);
  const currentFlow = chat?.current_flow || solicitud?.current_flow || "Sin flujo";
  const currentStep = chat?.current_step || solicitud?.current_step || "Sin paso";

  const handleSend = async () => {
    const hostBot = App?.configbot?.host_bot;
    const headers = buildHeadersFromToken(token);
    const cleanMessage = message.trim();

    if (!hostBot || !phone || !chatPath) {
      setError(
        "No fue posible resolver el host del bot, la ruta activa o el telefono del contacto.",
      );
      return;
    }

    if (!headers.nombre_aplicativo || !headers.identificador_usuario || !headers.idsession) {
      setError("No fue posible preparar los headers del bot para enviar el mensaje.");
      return;
    }

    setSending(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await sendAlert({
        method: "post",
        url: `${hostBot}/alert`,
        headers,
        data: {
          message: cleanMessage,
          phone,
        },
      });

      if (!result) {
        throw new Error("El bot no devolvio una respuesta valida.");
      }

      await registerAdvisorMessage({
        body: cleanMessage,
        userName: App?.username || "panel",
      });

      setSuccess("Mensaje enviado y registrado en el historial.");
      setMessage("");
    } catch (err) {
      setError(err.message || "No se pudo enviar el mensaje.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <DialogTitle sx={{ pr: 6 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Forum color="primary" />
          <Box>
            <Typography variant="h6">Solicitud # {solicitud?.id || "Sin ID"}</Typography>
            <Typography variant="caption" color="text.secondary">
              {phone || "Sin telefono"}
            </Typography>
          </Box>
        </Stack>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 8, top: 8 }}
          aria-label="Cerrar inbox"
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        <Box sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              spacing={2}
            >
              <Stack spacing={0.75}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    label={solicitud?.estado || "Sin estado"}
                    color={inboxEstadoColorMap[solicitud?.estado] || "default"}
                    size="small"
                  />
                  <Chip label={currentFlow} size="small" variant="outlined" />
                  <Chip label={currentStep} size="small" variant="outlined" />
                  {hasRealHistory ? (
                    <Chip label="Historial real" color="success" size="small" variant="outlined" />
                  ) : (
                    <Chip
                      label="Fallback solicitud"
                      color="warning"
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Asesor actual:{" "}
                  {solicitud?.telefono_asesor || solicitud?.asesor_asignado || "Sin asignar"}
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary" textAlign="right">
                {formatDate(chat?.last_activity_at || solicitud?.fecha_solicitud)}
              </Typography>
            </Stack>

            {conversationError ? (
              <Alert severity="warning">
                No se pudo leer el historial Firestore. Se muestra la solicitud disponible.
              </Alert>
            ) : null}
            {error ? (
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            ) : null}
            {success ? (
              <Alert severity="success" onClose={() => setSuccess(null)}>
                {success}
              </Alert>
            ) : null}

            <Paper
              variant="outlined"
              sx={{
                p: 1.5,
                borderRadius: 1,
                minHeight: 360,
                maxHeight: 460,
                overflowY: "auto",
                bgcolor: "background.default",
              }}
            >
              {isLoading ? (
                <Stack minHeight={260} alignItems="center" justifyContent="center" spacing={1}>
                  <CircularProgress size={26} />
                  <Typography variant="body2" color="text.secondary">
                    Cargando conversacion...
                  </Typography>
                </Stack>
              ) : (
                <Stack spacing={1.25}>
                  {timeline.length ? (
                    timeline.map((item) => {
                      const style = bubbleSx[item.type] || bubbleSx.system;

                      return (
                        <Box
                          key={item.id}
                          sx={{
                            alignSelf: style.alignSelf,
                            maxWidth: { xs: "92%", sm: "78%" },
                          }}
                        >
                          <Box
                            sx={{
                              px: 1.5,
                              py: 1.1,
                              borderRadius: 1,
                              bgcolor: style.bgcolor,
                              color: style.color,
                              border: 1,
                              borderColor: style.borderColor,
                              overflowWrap: "anywhere",
                            }}
                          >
                            <Stack direction="row" spacing={1} justifyContent="space-between">
                              <Typography variant="caption" sx={{ opacity: 0.78 }}>
                                {item.label}
                              </Typography>
                              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                {formatDate(item.created_at)}
                              </Typography>
                            </Stack>
                            <Typography variant="body2">{item.body}</Typography>
                          </Box>
                        </Box>
                      );
                    })
                  ) : (
                    <Stack minHeight={260} alignItems="center" justifyContent="center" spacing={1}>
                      <Typography variant="body2" color="text.secondary">
                        No hay mensajes disponibles para esta conversacion.
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              )}
            </Paper>

            <TextField
              label="Responder desde el bot"
              multiline
              minRows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Escribe un mensaje para el cliente..."
              fullWidth
            />

            <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
              Ruta activa: {chatPath || "No disponible"}
            </Typography>
          </Stack>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2, justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          <Button
            variant="outlined"
            startIcon={<AssignmentInd />}
            onClick={() => onReasignar?.(solicitud)}
            fullWidth
          >
            Reasignar
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircle />}
            onClick={() => onAtender?.(solicitud)}
            fullWidth
          >
            Atender
          </Button>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Actualizar desde Firestore">
            <span>
              <IconButton disabled={isLoading} onClick={reload} aria-label="Actualizar historial">
                <Refresh />
              </IconButton>
            </span>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={sending ? <CircularProgress color="inherit" size={18} /> : <Send />}
            onClick={handleSend}
            disabled={sending || !message.trim()}
          >
            {sending ? "Enviando..." : "Enviar"}
          </Button>
        </Stack>
      </DialogActions>
    </>
  );
};

export default AsesorInboxDialog;
