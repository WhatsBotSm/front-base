import { useState, useEffect } from "react";
import { getToken, onMessage } from "firebase/messaging";
import { doc, setDoc } from "firebase/firestore";
import { fsdb, fmsw } from "@/servicios/firebase/config.js";

export const useFbMessaging = (userId) => {
  const [token, setToken] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const requestPermissionAndRegisterToken = async () => {
      try {
        const currentToken = await getToken(fmsw, { vapidKey: "YOUR_PUBLIC_VAPID_KEY" });
        if (currentToken) {
          setToken(currentToken);
          console.log("Token registrado:", currentToken);

          // Guarda el token en Firestore
          if (userId) {
            await setDoc(
              doc(fsdb, "userTokens", userId),
              {
                token: currentToken,
                timestamp: new Date(),
              },
              { merge: true },
            );
          }
        } else {
          console.log("No se encontró un token.");
        }
      } catch (error) {
        console.error("Error al obtener el token:", error);
      }
    };

    requestPermissionAndRegisterToken();

    const unsubscribe = onMessage(fmsw, (payload) => {
      console.log("Mensaje recibido en primer plano:", payload);
      setNotification({
        title: payload.notification?.title || "Nuevo Mensaje",
        body: payload.notification?.body || "Tienes una nueva notificación.",
      });
    });

    return () => unsubscribe();
  }, [userId]);

  return { token, notification, setNotification };
};
