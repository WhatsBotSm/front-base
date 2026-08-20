import React, { createContext, useState, useMemo, useCallback } from "react";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";

export const FirestoreContext = createContext();

export const FirestoreProvider = (props) => {
  const [config, setConfig] = useState({
    collection: props.collection || { collectionName: "" },
    collectionLive: props.collectionLive || { collectionName: "" },
  });

  const collectionQuery = useFirestoreQuery(config.collection);
  const liveCollectionQuery = useFirestoreQuery({
    ...config.collectionLive,
    realTime: true,
  });

  const updateCollectionConfig = useCallback((newConfig) => {
    setConfig((prev) => ({
      ...prev,
      collection: { ...prev.collection, ...newConfig },
    }));
  }, []);

  const updateLiveCollectionConfig = useCallback((newConfig) => {
    setConfig((prev) => ({
      ...prev,
      collectionLive: { ...prev.collectionLive, ...newConfig },
    }));
  }, []);

  const value = useMemo(
    () => ({
      collectionQuery,
      liveCollectionQuery,
      loadCollection: collectionQuery,
      liveCollection: liveCollectionQuery,
      updateCollectionConfig,
      updateLiveCollectionConfig,
    }),
    [collectionQuery, liveCollectionQuery, updateCollectionConfig, updateLiveCollectionConfig],
  );

  return <FirestoreContext.Provider value={value} {...props} />;
};

export const useFirestoreContext = () => {
  const context = React.useContext(FirestoreContext);
  if (!context) {
    throw new Error("useFirestoreContext debe estar dentro del proveedor FirestoreContext");
  }
  return context;
};
