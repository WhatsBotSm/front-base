import { useState, useEffect, useMemo } from "react";
import DashboardCard from "@/components/shared/DashboardCard";
import { useApp } from "@/contexts/AppContext.jsx";
import { Box, Grid, MenuItem, TextField, CircularProgress } from "@mui/material";
import useFirestore from "@/hooks/firestore";
import GraficoPastel from "@/components/charts/PieCharts.jsx";
import GraficoRadial from "@/components/charts/RadialBars.jsx";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

const nombresFlujos = {
  bienvenida_saludo: "Bienvenida",
  info_data: "Info",
  costo_info: "Costos",
  info_ubic: "Ubicación",
  cntc_asesor_start: "Inicio",
  cntc_asesor_2: "Nombre",
  cntc_asesor_3: "Ubicación",
  cntc_asesor_4: "Notas",
};
const ordenFlujos = ["bienvenida_saludo", "info_data", "costo_info", "info_ubic"];
const ordenFlujosAsesor = ["cntc_asesor_start", "cntc_asesor_2", "cntc_asesor_3", "cntc_asesor_4"];
const getInteracciones = (flows, key) => flows[key]?.numInteracciones || 0;

const InteraccionesGrafico = () => {
  const today = dayjs().tz(dayjs.tz.guess());
  const { configCollections, resolveCollectionPath } = useApp();
  const [selectMes, setSelectMes] = useState(today.format("YYYY-MM"));
  const [selectDia, setSelectDia] = useState(today.format("DD"));
  const [selectHora, setSelectHora] = useState({});
  const [selectedHoraId, setSelectedHoraId] = useState("");
  const { interacciones_flujo } = configCollections;
  const { collectionName, filters, sort, pageSize } = interacciones_flujo;
  const flujos = ordenFlujos.map((key) => nombresFlujos[key]).filter(Boolean);
  const flujosAsesor = ordenFlujosAsesor.map((key) => nombresFlujos[key]).filter(Boolean);

  const collectionIntFlow = useMemo(() => {
    const dynamicCollectionName = resolveCollectionPath(collectionName, {
      mes: selectMes,
      dia: selectDia,
    });
    return {
      realTime: true,
      ...interacciones_flujo,
      collectionName: dynamicCollectionName,
    };
  }, [interacciones_flujo, selectMes, selectDia, collectionName, resolveCollectionPath]);
  const { rowsMap: listaHoras, isLoading } = useFirestore(collectionIntFlow);

  const arrListaHoras = Array.from(listaHoras.values()).sort((a, b) => a.id - b.id);
  const tieneInteracciones = arrListaHoras.length > 0;

  const handleSelectHora = (event) => {
    const horaId = event.target.value;
    setSelectedHoraId(horaId);
    setSelectHora(arrListaHoras.find((hora) => hora.id === horaId));
  };

  const handleSelectionDate = (event) => {
    const selectedDate = dayjs(event.target.value);
    if (selectedDate.isBefore(today) || selectedDate.isSame(today, "day")) {
      const [year, month, day] = event.target.value.split("-");
      setSelectMes(`${year}-${month}`);
      setSelectDia(day);
      setSelectedHoraId("");
      setSelectHora({});
    }
  };

  const inter = ordenFlujos.map((flow) => getInteracciones(selectHora?.flows ?? {}, flow));
  const interAsesor = ordenFlujosAsesor.map((flow) =>
    getInteracciones(selectHora?.flows ?? {}, flow),
  );

  useEffect(() => {
    if (selectedHoraId && arrListaHoras.length > 0) {
      setSelectHora(arrListaHoras.find((hora) => hora.id === selectedHoraId));
    }
  }, [listaHoras, selectMes, selectDia, selectedHoraId, arrListaHoras]);

  useEffect(() => {
    if (!selectedHoraId && arrListaHoras.length > 0) {
      const ultHoraConInter = [...arrListaHoras].reverse().find((hora) => {
        const hasFlowInteractions = ordenFlujos.some(
          (flow) => getInteracciones(hora.flows ?? {}, flow) > 0,
        );
        const hasAsesorInteractions = ordenFlujosAsesor.some(
          (flow) => getInteracciones(hora.flows ?? {}, flow) > 0,
        );
        return hasFlowInteractions || hasAsesorInteractions;
      });
      const horaSeleccionada = ultHoraConInter || arrListaHoras[0];
      if (horaSeleccionada) {
        setSelectedHoraId(horaSeleccionada.id);
        setSelectHora(horaSeleccionada);
      }
    }
  }, [listaHoras]);

  return isLoading ? (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
      <CircularProgress />
    </Box>
  ) : (
    <>
      <Grid container spacing={2} alignItems="center" sx={{ marginBottom: 2 }}>
        <Grid item>
          <TextField
            type="date"
            value={`${selectMes}-${selectDia}`}
            onChange={handleSelectionDate}
            size="small"
            sx={{ maxWidth: 200 }}
            inputProps={{
              "aria-label": "Seleccionar fecha",
              max: today.format("YYYY-MM-DD"),
            }}
          />
        </Grid>
        <Grid item>
          {tieneInteracciones && (
            <TextField
              select
              value={selectedHoraId}
              onChange={handleSelectHora}
              size="small"
              sx={{ maxWidth: 200 }}
              inputProps={{ "aria-label": "Seleccionar hora" }}
            >
              {arrListaHoras.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {`${item.id} hrs`}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Grid>
      </Grid>
      {tieneInteracciones ? (
        <Grid container spacing={3}>
          <Grid item xs={12} lg={6}>
            <DashboardCard title="Interacciones por flujo" titleAling={"center"}>
              {inter.some((value) => value > 0) ? (
                <GraficoPastel options={flujos} series={inter} />
              ) : (
                <div style={{ textAlign: "center" }}>No hay interacciones para mostrar</div>
              )}
            </DashboardCard>
          </Grid>
          <Grid item xs={12} lg={6}>
            <DashboardCard title="Interacciones de Asesor" titleAling={"center"}>
              {interAsesor.some((value) => value > 0) ? (
                <GraficoRadial options={flujosAsesor} series={interAsesor} />
              ) : (
                <div style={{ textAlign: "center" }}>
                  No hay interacciones de asesor para mostrar
                </div>
              )}
            </DashboardCard>
          </Grid>
        </Grid>
      ) : (
        <DashboardCard title="Interacciones por flujo" titleAling={"center"}>
          <div style={{ textAlign: "center" }}>No hay interacciones en la fecha seleccionada</div>
        </DashboardCard>
      )}
    </>
  );
};

export default InteraccionesGrafico;
