import { useMemo } from "react";
import useFirestore from "@/hooks/firestore";
import DashboardCard from "@/components/shared/DashboardCard";
import { useApp } from "@/contexts/AppContext.jsx";
import Grafico from "@/components/charts/ColumnsChart.jsx";
import { Box, CircularProgress } from "@mui/material";

const InteraccionesGrafico = () => {
  const { configCollections } = useApp();
  const { interacciones_mes } = configCollections;
  const collectionIntFlow = useMemo(
    () => ({
      realTime: true,
      ...interacciones_mes,
    }),
    [interacciones_mes],
  );
  const { rowsMap: listaInter, isLoading } = useFirestore(collectionIntFlow);
  const listaArrInter = Array.from(listaInter.values());
  // Para obtener un arreglo de las cuentas
  const cuentas = listaArrInter.map((item) => item.cuenta);
  // Para obtener un arreglo de las Interacciones
  const interacciones = listaArrInter.map((item) => item.numInteracciones);

  if (listaArrInter.length === 0) {
    return (
      <DashboardCard title="Interacciones de este mes">
        <div>No hay datos disponibles para mostrar</div>
      </DashboardCard>
    );
  }

  return isLoading ? (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
      <CircularProgress />
    </Box>
  ) : (
    <DashboardCard title="Interacciones de este mes" titleAling={"center"}>
      <Grafico options={cuentas} series={interacciones} horizontal={true} distributed={true} />
    </DashboardCard>
  );
};

export default InteraccionesGrafico;
