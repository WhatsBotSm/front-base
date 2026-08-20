import { ref, set, push, update, remove, onValue, get } from "firebase/database";
import { rtdb } from "./config"; // Asegúrate de que dbFirebase es el resultado de getDatabase();

const db = rtdb;

// Escuchar cambios en tiempo real
export const listenToDocs = (callback) => {
  const usersRef = ref(db, "users/");
  onValue(usersRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const users = Object.keys(data).map((key) => ({ id: key, ...data[key] }));
      callback(users);
    } else {
      callback([]);
    }
  });
};

// Guardar un documento
export const saveDoc = (id = null, userData) => {
  if (id) {
    // Actualizar un documento existente
    const userRef = ref(db, `users/${id}`);
    return update(userRef, userData);
  } else {
    // Agregar un nuevo documento
    const usersRef = ref(db, "users/");
    const newDocRef = push(usersRef);
    return set(newDocRef, userData);
  }
};

// Obtener un documento
export const getDoc = async (id) => {
  const userRef = ref(db, `users/${id}`);
  const snapshot = await get(userRef);
  if (snapshot.exists()) {
    return { id, ...snapshot.val() };
  }
  return null;
};

// Eliminar un documento
export const deleteDoc = (id) => {
  const userRef = ref(db, `users/${id}`);
  return remove(userRef);
};
