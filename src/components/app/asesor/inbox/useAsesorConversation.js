import { useCallback, useEffect, useMemo, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { fsdb } from "@/servicios/firebase/config.js";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import { normalizeFirestorePath } from "@/utils/firestorePaths.js";
import {
  buildActiveChatPath,
  buildMessagesPath,
  buildPanelMessageId,
  getTimestampValue,
  normalizeInboxMessage,
  normalizePhone,
} from "./asesorInboxUtils.js";

const isValidFirestoreDocumentPath = (path) => {
  const normalizedPath = normalizeFirestorePath(path);
  if (!normalizedPath) return false;

  const segments = normalizedPath.split("/").filter(Boolean);
  return segments.length > 0 && segments.length % 2 === 0;
};

const byCreatedAt = (a, b) => {
  const dateA = getTimestampValue(a.created_at)?.getTime?.() || 0;
  const dateB = getTimestampValue(b.created_at)?.getTime?.() || 0;

  return dateA - dateB;
};

const useAsesorConversation = ({ idBot, solicitud, enabled }) => {
  const [chat, setChat] = useState(null);
  const [chatError, setChatError] = useState(null);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const phone = useMemo(() => normalizePhone(solicitud?.telefono), [solicitud?.telefono]);
  const chatPath = useMemo(
    () => solicitud?.chat_path || buildActiveChatPath({ idBot, phone }),
    [idBot, phone, solicitud?.chat_path],
  );
  const messagesPath = useMemo(() => buildMessagesPath(chatPath), [chatPath]);
  const active = Boolean(enabled && isValidFirestoreDocumentPath(chatPath));

  useEffect(() => {
    if (!active) {
      setChat(null);
      setChatError(null);
      setIsChatLoading(false);
      return undefined;
    }

    setIsChatLoading(true);
    setChatError(null);

    const unsubscribe = onSnapshot(
      doc(fsdb, chatPath),
      (snapshot) => {
        setChat(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
        setIsChatLoading(false);
      },
      (err) => {
        setChatError(err);
        setIsChatLoading(false);
      },
    );

    return unsubscribe;
  }, [active, chatPath]);

  const {
    rows: rawMessages,
    isLoading: isMessagesLoading,
    error: messagesError,
    reload: reloadMessages,
  } = useFirestoreQuery({
    collectionName: messagesPath,
    sort: { field: "created_at", order: "asc" },
    pageSize: 100,
    realTime: true,
    enabled: Boolean(enabled && messagesPath),
  });

  const messages = useMemo(
    () => rawMessages.map(normalizeInboxMessage).sort(byCreatedAt),
    [rawMessages],
  );

  const registerAdvisorMessage = useCallback(
    async ({ body, userName }) => {
      if (!active || !phone || !body?.trim()) return null;

      const messageId = buildPanelMessageId();
      const messagePath = `${messagesPath}/${messageId}`;
      const createdAt = serverTimestamp();
      const baseMessage = {
        id_bot: String(idBot || ""),
        phone,
        message_id: messageId,
        type: "asesor",
        body: body.trim(),
        flow: chat?.current_flow || solicitud?.current_flow || null,
        step: chat?.current_step || solicitud?.current_step || null,
        source: "panel",
        message_type: "text",
        interactive_type: null,
        asesor: userName || null,
        created_at: createdAt,
      };

      await setDoc(doc(fsdb, messagePath), baseMessage, { merge: true });
      await setDoc(
        doc(fsdb, chatPath),
        {
          id_bot: String(idBot || ""),
          phone,
          chat_id: phone,
          id_solicitud_asesor: solicitud?.id_solicitud_asesor || solicitud?.id || null,
          solicitud_path: solicitud?.path || null,
          last_message: body.trim(),
          last_message_type: "asesor",
          last_message_at: createdAt,
          last_message_id: messageId,
          source: "conversation_manager",
          updated_at: createdAt,
        },
        { merge: true },
      );

      return messageId;
    },
    [active, chat, chatPath, idBot, messagesPath, phone, solicitud],
  );

  return {
    chat,
    chatPath,
    messagesPath,
    messages,
    isLoading: isChatLoading || isMessagesLoading,
    error: chatError || messagesError,
    reload: reloadMessages,
    registerAdvisorMessage,
  };
};

export default useAsesorConversation;
