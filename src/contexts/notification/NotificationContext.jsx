import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { fmsw, fsdb } from "@/servicios/firebase/config";
import { doc, collection, runTransaction } from "firebase/firestore";
import { useApp } from "../AppContext";

const NotificationContext = createContext();

// Función para guardar el token FCM en Firestore
async function guardarToken(idbot, phoneBot, currentToken) {
  try {
    const tokensCollectionRef = collection(fsdb, `usuarios_${idbot}`, phoneBot, "access");
    const tokensDocRef = doc(tokensCollectionRef, "sessions");

    await runTransaction(fsdb, async (transaction) => {
      const docSnapshot = await transaction.get(tokensDocRef);
      let tokens = [];
      if (docSnapshot.exists()) {
        tokens = docSnapshot.data().tokens || [];
      }

      // Verifica si el token ya existe para evitar duplicados
      if (!tokens.some((t) => t.token === currentToken)) {
        tokens.push({ token: currentToken, timestamp: new Date() });
        transaction.set(tokensDocRef, { tokens });
      }
    });

    // console.log("Token guardado exitosamente.");
  } catch (error) {
    console.error("Error al guardar el token:", error);
    throw error;
  }
}

// Hook personalizado para acceder al contexto
export const useNotification = () => {
  return useContext(NotificationContext);
};

// Provider del NotificationContext
export const NotificationProvider = ({ children }) => {
  const { token, App } = useApp(); // Usa NotificationContext para obtener datos relevantes como el idbot
  const idbot = App?.idbot || 0; // ID del bot
  const phoneBot = App?.info?.phoneBot ? `${App.info.phoneBot}` : "";
  const [notification, setNotification] = useState(null);

  // Función para solicitar permiso y registrar el token FCM
  const requestPermissionAndRegisterToken = async (phoneBot) => {
    try {
      const currentToken = await getToken(fmsw, {
        vapidKey: import.meta.env.VITE_APP_FIREBASE_VAPID_KEY,
      });
      if (currentToken) {
        // console.log('Token FCM obtenido:', currentToken);
        guardarToken(idbot, phoneBot, currentToken); // Guarda el token en Firestore
      } else {
        console.warn("No se pudo obtener el token FCM.");
      }
    } catch (error) {
      console.error("Error obteniendo el token FCM:", error);
    }
  };

  useEffect(() => {
    // Verifica si el navegador soporta las APIs necesarias antes de inicializar Firebase Messaging
    if ("serviceWorker" in navigator && "PushManager" in window) {
      if (Number(idbot) && token && phoneBot) {
        // Solicita permiso y registra el token FCM
        requestPermissionAndRegisterToken(phoneBot);

        // Suscribirse a las notificaciones push cuando la aplicación esté en primer plano
        const unsubscribe = onMessage(fmsw, (payload) => {
          setNotification({
            title: payload.notification?.title || "Nuevo Mensaje",
            body: payload.notification?.body || "WhatsBotSm ha enviado un mensaje.",
          });
        });

        // Limpiar la suscripción cuando el componente se desmonte
        return () => unsubscribe();
      }
    } else {
      console.warn("Service Worker o Push API no soportados en este navegador.");
    }
  }, [idbot, phoneBot, token]);

  // Función para limpiar las notificaciones
  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const value = useMemo(
    () => ({
      notification,
      clearNotification,
    }),
    [notification, clearNotification],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {notification && (
        <div style={styles.container}>
          <div style={styles.content}>
            <h4>{notification.title}</h4>
            <p>{notification.body}</p>
            <button onClick={clearNotification}>Cerrar</button>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

// Estilos en línea para la notificación emergente
const styles = {
  container: {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    backgroundColor: "#333",
    color: "#fff",
    padding: "10px",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
  },
  content: {
    display: "flex",
    flexDirection: "column",
  },
};
