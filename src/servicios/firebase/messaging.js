import { useState, useEffect } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { fmsw } from "./config";

export const useFirebaseMessaging = () => {
  const [token, setToken] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    // Obtener el token de registro para notificaciones push
    const requestPermissionAndRegisterToken = async () => {
      try {
        const currentToken = await getToken(fmsw, {
          vapidKey: import.meta.env.VITE_APP_FIREBASE_VAPID_KEY,
        });
        if (currentToken) {
          setToken(currentToken);
          console.log("Token registrado:", currentToken);
          // Aquí puedes enviar el token al backend para asociarlo con el usuario
        } else {
          console.log("No se encontró un token.");
        }
      } catch (error) {
        console.error("Error al obtener el token:", error);
      }
    };

    requestPermissionAndRegisterToken();

    // Suscribirse a mensajes en primer plano
    const unsubscribe = onMessage(fmsw, (payload) => {
      console.log("Mensaje recibido en primer plano:", payload);
      setMessage(payload);
    });

    // Cleanup function
    return () => unsubscribe();
  }, []);

  return { token, message };
};
