import React, { createContext, useCallback, useContext, useMemo } from "react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { appendFirestorePath, resolveFirestorePath } from "@/utils/firestorePaths.js";
import { createCollectionsConfig } from "./createCollectionsConfig.js";
import { useAppSession } from "./AppSessionContext.jsx";

dayjs.extend(isoWeek);
dayjs.extend(utc);
dayjs.extend(timezone);

const AppCollectionsContext = createContext(null);

export const AppCollectionsProvider = ({ children }) => {
  const { App } = useAppSession();
  const timeBot = dayjs().tz("America/Mexico_City");
  const lote = timeBot.format("YYYY");
  const formatoMes = timeBot.format("YYYY-MM");
  const pageSize = 200;

  const obtenerRangoSemana = useCallback(() => {
    const hoy = dayjs().tz("America/Mexico_City");
    return {
      inicio: hoy.clone().startOf("isoWeek").toDate(),
      fin: hoy.clone().endOf("isoWeek").toDate(),
    };
  }, []);

  const getCollections = useCallback(
    (idbot) =>
      createCollectionsConfig({
        idbot,
        formatoMes,
        lote,
        pageSize,
        obtenerRangoSemana,
      }),
    [formatoMes, lote, obtenerRangoSemana],
  );

  const configCollections = useMemo(() => {
    if (!App?.idbot) return undefined;
    return getCollections(App.idbot);
  }, [App?.idbot, getCollections]);

  const resolveCollectionPath = useCallback((template, replacements = {}) => {
    return resolveFirestorePath(template, replacements);
  }, []);

  const appendCollectionPath = useCallback((basePath, detailPath) => {
    return appendFirestorePath(basePath, detailPath);
  }, []);

  const value = useMemo(
    () => ({
      configCollections,
      getCollections,
      resolveCollectionPath,
      appendCollectionPath,
    }),
    [configCollections, getCollections, resolveCollectionPath, appendCollectionPath],
  );

  return <AppCollectionsContext.Provider value={value}>{children}</AppCollectionsContext.Provider>;
};

export const useAppCollections = () => {
  const context = useContext(AppCollectionsContext);
  if (!context) {
    throw new Error("useAppCollections debe estar dentro del proveedor AppCollectionsProvider");
  }
  return context;
};
