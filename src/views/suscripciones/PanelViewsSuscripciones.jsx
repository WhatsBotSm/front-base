import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";

import PanelSuscripciones from "@/components/app/suscripciones/PanelSuscripciones.jsx";
import PanelRegistroSuscripciones from "@/components/app/suscripciones/PanelRegistroSuscripciones.jsx";
import PanelEditarSuscripciones from "@/components/app/suscripciones/PanelEditarSuscripciones.jsx";

export default function PanelViewsSuscripciones() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <SuscripcionesTabs />
    </RequireAuth>
  );
}

const SuscripcionesTabs = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const SUSCRIPCIONES_TABS = [
    {
      value: "Consulta",
      label: "Consultar Suscripciones",
      component: <PanelSuscripciones />,
    },
    {
      value: "Registro",
      label: "Registrar Suscripciones",
      component: <PanelRegistroSuscripciones />,
    },
    // {
    //   value: 'Editar',
    //   label: 'Editar Suscripción',
    //   component: <PanelEditarSuscripciones />
    // },
  ];

  return (
    <PageContainer
      title="Gestión de Suscripciones"
      description="Registro, Consulta y Edición de Suscripciones"
    >
      <Container>
        <Stack key="SuscripcionesTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {SUSCRIPCIONES_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {SUSCRIPCIONES_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
