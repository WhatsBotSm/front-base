import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  where,
} from "firebase/firestore";
import { fsdb } from "@/servicios/firebase/config.js";
import { isValidFirestoreCollectionPath, normalizeFirestorePath } from "@/utils/firestorePaths.js";

const EMPTY_MAP = () => new Map();
const EMPTY_FILTERS = [];

const useFirestoreQuery = (config = {}) => {
  const {
    collectionName = "",
    filters = EMPTY_FILTERS,
    pageSize = 25,
    updateContext,
    sort,
    realTime = false,
    enabled = true,
  } = config || {};
  const [rowsMap, setRowsMap] = useState(EMPTY_MAP);
  const [lastVisible, setLastVisible] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const unsubscribeRef = useRef(null);
  const rowsMapRef = useRef(rowsMap);
  const lastVisibleRef = useRef(lastVisible);
  const updateContextRef = useRef(updateContext);
  const hasResolvedRef = useRef(false);
  const normalizedCollectionName = normalizeFirestorePath(collectionName);
  const active = Boolean(enabled && isValidFirestoreCollectionPath(normalizedCollectionName));
  const filtersKey = JSON.stringify(filters || []);

  useEffect(() => {
    updateContextRef.current = updateContext;
  }, [updateContext]);

  useEffect(() => {
    rowsMapRef.current = rowsMap;
  }, [rowsMap]);

  useEffect(() => {
    lastVisibleRef.current = lastVisible;
  }, [lastVisible]);

  const resetState = useCallback(() => {
    setRowsMap((prevRowsMap) => (prevRowsMap.size === 0 ? prevRowsMap : EMPTY_MAP()));
    setLastVisible(null);
    setIsLoading(false);
    setError(null);
    setHasMore(false);
    hasResolvedRef.current = false;
    if (rowsMapRef.current.size > 0) {
      updateContextRef.current?.(new Map());
    }
  }, []);

  const buildQuery = useCallback(
    (loadMore = false, cursor = null) => {
      if (!active) return null;

      const constraints = [];

      if (filters.length > 0) {
        filters.forEach((filter) => {
          if (!filter?.field || filter.value === undefined) return;
          constraints.push(where(filter.field, filter.operator || "==", filter.value));
        });
      }

      if (sort?.field) {
        constraints.push(orderBy(sort.field, sort.order || "asc"));
      }

      if (loadMore && cursor) {
        constraints.push(startAfter(cursor));
      }

      return query(collection(fsdb, normalizedCollectionName), ...constraints, limit(pageSize));
    },
    [active, normalizedCollectionName, filters, pageSize, sort?.field, sort?.order],
  );

  const fetchRows = useCallback(
    async (loadMore = false) => {
      if (!active) {
        if (unsubscribeRef.current) {
          unsubscribeRef.current();
          unsubscribeRef.current = null;
        }
        resetState();
        return;
      }

      if (!loadMore && unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }

      try {
        const shouldShowLoading = !hasResolvedRef.current || loadMore;
        if (shouldShowLoading) {
          setIsLoading(true);
        }
        setError(null);

        const q = buildQuery(loadMore, loadMore ? lastVisibleRef.current : null);
        if (!q) {
          resetState();
          return;
        }

        if (realTime && !loadMore) {
          unsubscribeRef.current = onSnapshot(
            q,
            (snapshot) => {
              const nextRowsMap = new Map(loadMore ? rowsMapRef.current : []);

              snapshot.forEach((snapshotDoc) => {
                nextRowsMap.set(snapshotDoc.id, { id: snapshotDoc.id, ...snapshotDoc.data() });
              });

              setRowsMap(nextRowsMap);
              updateContextRef.current?.(nextRowsMap);

              const docsCount = snapshot.docs.length;
              setHasMore(docsCount >= pageSize);
              setLastVisible(docsCount > 0 ? snapshot.docs[docsCount - 1] : null);
              hasResolvedRef.current = true;
              setIsLoading(false);
            },
            (err) => {
              console.error("Error Firestore realtime:", err);
              setError(err);
              hasResolvedRef.current = true;
              setIsLoading(false);
            },
          );
          return;
        }

        const snapshot = await getDocs(q);
        const nextRowsMap = new Map(loadMore ? rowsMapRef.current : []);

        snapshot.forEach((snapshotDoc) => {
          nextRowsMap.set(snapshotDoc.id, { id: snapshotDoc.id, ...snapshotDoc.data() });
        });

        setRowsMap(nextRowsMap);
        updateContextRef.current?.(nextRowsMap);

        const docsCount = snapshot.docs.length;
        setHasMore(docsCount >= pageSize);
        setLastVisible(docsCount > 0 ? snapshot.docs[docsCount - 1] : null);
        hasResolvedRef.current = true;
        setIsLoading(false);
      } catch (err) {
        console.error(err);
        setError(err);
        hasResolvedRef.current = true;
        setIsLoading(false);
      }
    },
    [active, buildQuery, pageSize, realTime, resetState],
  );

  const reload = useCallback(() => {
    fetchRows(false);
  }, [fetchRows]);

  const loadMore = useCallback(() => {
    fetchRows(true);
  }, [fetchRows]);

  useEffect(() => {
    if (!active) {
      resetState();
      return undefined;
    }

    fetchRows(false);

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [
    active,
    normalizedCollectionName,
    fetchRows,
    filtersKey,
    resetState,
    sort?.field,
    sort?.order,
  ]);

  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, []);

  const rows = useMemo(() => Array.from(rowsMap.values()), [rowsMap]);

  return {
    rows,
    rowsMap,
    isLoading,
    fetchRows,
    reload,
    loadMore,
    lastVisible,
    hasMore,
    error,
  };
};

export default useFirestoreQuery;
