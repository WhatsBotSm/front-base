import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
// import { useApp } from "@/contexts/AppContext.jsx";
import SolicitudesAsesor from "@/components/app/asesor/SolicitudesAsesor";
// import RegistrarAsesor from "@/components/app/metricas/RegistrarAsesor";
import InteraccionesMes from "@/components/app/metricas/InteraccionesMes";
import InteraccionesSemana from "@/components/app/metricas/InteraccionesSemana";
import InteraccionesFlujo from "@/components/app/metricas/InteraccionesFlujo";
import InteraccionesHora from "@/components/app/metricas/InteraccionesHora";

export default function PanelViewsMetricas() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <Metricas />
    </RequireAuth>
  );
}

const Metricas = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const METRICAS_TABS = [
    // {
    //   value: "Registrar",
    //   label: "Registrar Asesor",
    //   component: <RegistrarAsesor />,
    // },
    {
      value: "Consulta",
      label: "Asesor",
      component: <SolicitudesAsesor />,
    },
    {
      value: "Mes",
      label: "Mes",
      component: <InteraccionesMes />,
    },
    {
      value: "Semana",
      label: "Semana",
      component: <InteraccionesSemana />,
    },
    {
      value: "Hora",
      label: "Hora",
      component: <InteraccionesHora />,
    },
    {
      value: "Flujo",
      label: "Flujo",
      component: <InteraccionesFlujo />,
    },
  ];

  return (
    <PageContainer title="Metricas" description="Metricas por mes, semana, hora y flujo">
      <Container>
        <Stack key="Metricas-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {METRICAS_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {METRICAS_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
