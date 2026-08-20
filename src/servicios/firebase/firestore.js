import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";

import { fsdb } from "./config";

export const getDocFirestore = async (collectionName, id) => {
  if (collectionName && id) {
    const docRef = doc(fsdb, collectionName, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  }
};

export const getCollection = async (collectionName, condition = null) => {
  if (!collectionName) return [];
  const docsArray = [];
  const collectionRef = collection(fsdb, collectionName);

  const constraints = condition
    ? [where(condition.field, condition.operator, condition.value)]
    : [];

  const q = query(collectionRef, ...constraints);
  const querySnapshot = await getDocs(q);

  querySnapshot.forEach((doc) => {
    docsArray.push({ id: doc.id, ...doc.data() });
  });

  return docsArray;
};

export const getCollectionMap = async (collectionName, condition = null) => {
  const docsMap = new Map();
  if (!collectionName) return docsMap;
  const collectionRef = collection(fsdb, collectionName);

  const constraints = condition
    ? [where(condition.field, condition.operator, condition.value)]
    : [];

  const q = query(collectionRef, ...constraints);
  const querySnapshot = await getDocs(q);

  querySnapshot.forEach((doc) => {
    docsMap.set(doc.id, { id: doc.id, ...doc.data() });
  });

  return docsMap;
};
