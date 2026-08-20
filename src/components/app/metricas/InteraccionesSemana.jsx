import { useMemo } from "react";
import useFirestore from "@/hooks/firestore";
import DashboardCard from "@/components/shared/DashboardCard";
import { useApp } from "@/contexts/AppContext.jsx";
import Grafico from "@/components/charts/PolarChart.jsx";

const InteraccionesSemana = () => {
  const { configCollections } = useApp();
  const { interacciones_sem } = configCollections;
  const collectionIntSem = useMemo(
    () => ({
      realTime: true,
      ...interacciones_sem,
    }),
    [interacciones_sem],
  );
  const { rowsMap: listaInter, isLoading } = useFirestore(collectionIntSem);

  const listaArrInter = Array.from(listaInter.values());

  if (listaArrInter.length === 0) {
    return (
      <DashboardCard title="Interacciones de esta semana">
        <div>No hay datos disponibles para mostrar</div>
      </DashboardCard>
    );
  }

  const options = listaArrInter.map((item) => item.id);
  const series = listaArrInter.map((item) => item.numInteracciones);
  return (
    <DashboardCard title="Interacciones de esta semana" titleAling={"center"}>
      <Grafico options={options} series={series} />
    </DashboardCard>
  );
};

export default InteraccionesSemana;
