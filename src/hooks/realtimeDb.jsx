import { useEffect, useState, useCallback, useMemo } from "react";
import {
  get,
  ref,
  child,
  query,
  orderByChild,
  startAfter,
  limitToFirst,
  onValue,
} from "firebase/database";
import { rtdb } from "@/servicios/firebase/config.js";
const STORE_BOT = import.meta.env.VITE_APP_STORE_BOT;
import { ofuscaText } from "@/utils/RSABot.js";

const useRealtimeDB = (collectionName, pageSize, updateContext) => {
  const [rowsMap, setRowsMap] = useState(null);
  const [lastVisible, setLastVisible] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRows = useCallback(
    (loadMore = false) => {
      if (!collectionName) return;
      setIsLoading(true);
      setError(null);

      let dbQuery = query(ref(rtdb, collectionName));

      if (loadMore && lastVisible) {
        dbQuery = query(dbQuery, startAfter(lastVisible), limitToFirst(pageSize));
      } else {
        dbQuery = query(dbQuery, limitToFirst(pageSize));
      }

      const unsubscribe = onValue(
        dbQuery,
        (snapshot) => {
          const data = snapshot.val();
          if (data) {
            setRowsMap(data);
            if (updateContext) updateContext(data);
            const keys = Object.keys(data);
            setLastVisible(keys[keys.length - 1]);
          }
          setIsLoading(false);
        },
        (err) => {
          console.error("Error fetching Realtime DB data:", err);
          setError("Error al cargar los datos...");
          setIsLoading(false);
        },
      );
      return () => unsubscribe();
    },
    [collectionName, pageSize, lastVisible, rowsMap],
  );

  const getKeysRSA = async (phone) => {
    try {
      const dbRef = ref(rtdb);
      let collectionKey = ofuscaText(`${phone}`);
      const path = `${STORE_BOT}/KEY_BOT/${collectionKey}`;
      let valueKeys = null;

      return await get(child(dbRef, path))
        .then((snapshot) => {
          return snapshot.exists() ? snapshot.val() : null;
        })
        .catch((error) => {
          console.error(error);
        });
    } catch (error) {
      console.error("Error al obtener el documento:", error);
      throw error;
    }
  };
  const getPermisos = async ({ phone, modulo }) => {
    try {
      if (!phone || !modulo) return null;
      const dbRef = ref(rtdb);
      let ofPhone = ofuscaText(`521${phone}`);
      let path = `/acces_user_all/u_${ofPhone}/${modulo}/permisos`;

      let valueModul = null;
      await get(child(dbRef, path))
        .then((snapshot) => {
          if (snapshot.exists()) {
            valueModul = snapshot.val();
          } else {
            valueModul = {};
            console.log("No data available");
          }
        })
        .catch((error) => {
          console.error(error);
        });
      return valueModul;
    } catch (error) {
      console.error("Error al obtener el documento:", error);
      throw error;
    }
  };
  useEffect(() => {
    fetchRows();
  }, [collectionName]);

  return { rowsMap, isLoading, fetchRows, lastVisible, error, getKeysRSA, getPermisos };
};

export default useRealtimeDB;
