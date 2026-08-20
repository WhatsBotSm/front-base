import { useState, useMemo } from "react";
import DashboardCard from "@/components/shared/DashboardCard";
import { useApp } from "@/contexts/AppContext.jsx";
import { Box, Grid, TextField, CircularProgress } from "@mui/material";
import useFirestore from "@/hooks/firestore";
import LineChart from "@/components/charts/LineCharts.jsx";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

const calcularDiferencias = (arr) => {
  return arr.reduce((resultados, valor, index, array) => {
    if (index > 0) {
      resultados.push(valor - array[index - 1]);
    }
    return resultados;
  }, []);
};

const InteraccionesGrafico = () => {
  const today = dayjs().tz(dayjs.tz.guess());
  const { configCollections, resolveCollectionPath } = useApp();
  const [selectMes, setSelectMes] = useState(today.format("YYYY-MM"));
  const [selectDia, setSelectDia] = useState(today.format("DD"));
  const { interacciones_hora } = configCollections;
  const { collectionName, filters, pageSize } = interacciones_hora;

  const collectionIntFlowHours = useMemo(() => {
    const dynamicCollectionName = resolveCollectionPath(collectionName, {
      mes: selectMes,
      dia: selectDia,
    });
    return {
      realTime: true,
      ...interacciones_hora,
      collectionName: dynamicCollectionName,
    };
  }, [interacciones_hora, selectMes, selectDia, collectionName, resolveCollectionPath]);
  const { rowsMap: listaHoras, isLoading } = useFirestore(collectionIntFlowHours);
  const arrListaHoras = Array.from(listaHoras.values());

  const handleSelectionDate = (event) => {
    const selectedDate = dayjs(event.target.value);
    if (selectedDate.isBefore(today) || selectedDate.isSame(today, "day")) {
      const [year, month, day] = event.target.value.split("-");
      setSelectDia(day);
      setSelectMes(`${year}-${month}`);
    }
  };

  const options = arrListaHoras.map((item) => item.id);
  const interacciones = arrListaHoras.map((item) => item.numInteracciones);
  const diferencias = calcularDiferencias(interacciones);

  const series = [
    {
      name: "Interacciones",
      data: arrListaHoras.map((item) => item.numInteracciones),
    },
  ];
  const seriesDif = [
    {
      name: "Diferencia de Interacciones",
      data: diferencias,
    },
  ];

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
      </Grid>
      {arrListaHoras.length > 0 ? (
        <Grid container spacing={3}>
          <Grid item xs={12} lg={6}>
            <DashboardCard title="Interacciones por hora" titleAling="center">
              {diferencias.length > 0 ? (
                <LineChart options={options.slice(1)} series={seriesDif} />
              ) : (
                <div style={{ textAlign: "center" }}>No hay interacciones para mostrar</div>
              )}
            </DashboardCard>
          </Grid>
          <Grid item xs={12} lg={6}>
            <DashboardCard title="Historico de horas" titleAling="center">
              {interacciones.length > 0 ? (
                <LineChart options={options} series={series} />
              ) : (
                <div style={{ textAlign: "center" }}>No hay interacciones para mostrar</div>
              )}
            </DashboardCard>
          </Grid>
        </Grid>
      ) : (
        <DashboardCard title="Interacciones por hora" titleAling={"center"}>
          <div style={{ textAlign: "center" }}>No hay interacciones en la fecha seleccionada</div>
        </DashboardCard>
      )}
    </>
  );
};

export default InteraccionesGrafico;
