import { joinFirestorePath } from "@/utils/firestorePaths.js";

export const inboxEstadoColorMap = {
  enEspera: "warning",
  enProceso: "info",
  Enviado: "success",
  cerrado: "default",
  Cerrada: "default",
  Cancelado: "error",
};

export const inboundSolicitudFields = [
  ["respuesta_1", "Necesidad"],
  ["respuesta_2", "Contexto"],
  ["respuesta_3", "Detalle"],
  ["respuesta_4", "Seguimiento"],
];

export const normalizePhone = (phone) => `${phone || ""}`.replace(/[^\d]/g, "");

export const getTimestampValue = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value.seconds) return new Date(value.seconds * 1000);
  return value;
};

export const buildHeadersFromToken = (token) => {
  const headers = token?.headers || {};

  return {
    nombre_aplicativo: headers.nombre_aplicativo,
    identificador_usuario: headers.identificador_usuario,
    idsession: headers.idsession,
  };
};

export const buildActiveChatPath = ({ idBot, phone }) => {
  const normalizedPhone = normalizePhone(phone);

  if (!idBot || !normalizedPhone) return "";

  return joinFirestorePath(`chats_activos_${idBot}`, "sessions", "phones", normalizedPhone);
};

export const buildMessagesPath = (chatPath) =>
  chatPath ? joinFirestorePath(chatPath, "messages") : "";

export const buildPanelMessageId = () => `panel_${Date.now()}`;

export const buildSolicitudFallbackTimeline = (solicitud) =>
  inboundSolicitudFields
    .map(([field, label]) => ({
      id: `solicitud-${field}`,
      type: "user",
      source: "solicitud",
      label,
      body: solicitud?.[field],
      created_at: solicitud?.fecha_ultima_respuesta || solicitud?.fecha_solicitud,
      isFallback: true,
    }))
    .filter((item) => item.body);

export const normalizeInboxMessage = (message) => {
  const type = message?.type || message?.kind || "system";

  return {
    ...message,
    id: message?.id || message?.message_id || buildPanelMessageId(),
    type,
    label:
      message?.label ||
      {
        user: "Cliente",
        bot: "Bot",
        asesor: "Equipo",
        system: "Sistema",
      }[type] ||
      "Mensaje",
    body: message?.body || message?.text || "",
  };
};
