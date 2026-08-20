import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";

import PanelTipoEvento from "@/components/app/tipo_evento/PanelTipoEvento.jsx";
import PanelRegistroTipoEven from "@/components/app/tipo_evento/PanelRegistroTipoEven.jsx";
import PanelEditarTipoEven from "@/components/app/tipo_evento/PanelEditarTipoEven.jsx";

export default function PanelViewsTipoEvento() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <TipoEventoTabs />
    </RequireAuth>
  );
}

const TipoEventoTabs = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const TIPO_EVENTO_TABS = [
    {
      value: "Consulta",
      label: "Consultar tipo de evento",
      component: <PanelTipoEvento />,
    },
    {
      value: "Registro",
      label: "Registrar tipo de evento",
      component: <PanelRegistroTipoEven />,
    },
    // {
    //   value: 'Editar',
    //   label: 'Editar tipo de evento',
    //   component: <PanelEditarTipoEven />
    // },
  ];

  return (
    <PageContainer
      title="Gestión de Tipos de eventos"
      description="Registro, Consulta y Edición de Tipos de eventos"
    >
      <Container>
        <Stack key="TipoEventoTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {TIPO_EVENTO_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {TIPO_EVENTO_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
