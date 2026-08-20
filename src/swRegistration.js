import { fmsw } from "./servicios/firebase/config";
import { getToken } from "firebase/messaging";

export function registerServiceWorker() {
  if ("serviceWorker" in navigator && "PushManager" in window) {
    // Verificar si el navegador soporta SW y Push API
    navigator.serviceWorker
      .register("/firebase-messaging-sw.js")
      .then((registration) => {
        return Notification.requestPermission(); // Pedir permiso para las notificaciones
      })
      .then(async (permission) => {
        if (permission === "granted") {
          // Obtener el token FCM
          const token = await getToken(fmsw, {
            vapidKey: import.meta.env.VITE_APP_FIREBASE_VAPID_KEY,
          });
          return token;
        } else {
          console.warn("Permiso de notificaciones denegado");
          return null;
        }
      })
      .then((token) => {
        if (token) {
          // Aquí puedes enviar el token a tu backend o guardarlo según sea necesario
        }
      })
      .catch((error) => {
        console.error("Error al registrar el SW o al obtener el token FCM:", error);
      });
  } else {
    console.warn("Service Worker o Push Manager no están soportados en este navegador.");
  }
}
