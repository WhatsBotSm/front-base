import { initializeApp, getApps, getApp } from "firebase/app";
import {
  //   getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getMessaging } from "firebase/messaging";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";
import { firebaseConfig } from "../../config";

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Inicializar Firestore con cache persistente
export const fsdb = initializeFirestore(app, {
  localCache: persistentLocalCache({
    cacheSizeBytes: 50 * 1024 * 1024, // 50 MB
    tabManager: persistentMultipleTabManager(), // soporta múltiples pestañas
  }),
});

export const fbauth = getAuth(app);
export const fmsw = getMessaging(app);
export const fbst = getStorage(app);
export const rtdb = getDatabase(app);
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
