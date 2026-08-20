import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";

import PanelDirecciones from "@/components/app/direcciones_envio/PanelDirecciones.jsx";
import PanelRegistroDirecciones from "@/components/app/direcciones_envio/PanelRegistroDirecciones.jsx";
import PanelEditarDirecciones from "@/components/app/direcciones_envio/PanelEditarDirecciones.jsx";

export default function PanelViewsDirecciones() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <DireccionesTabs />
    </RequireAuth>
  );
}

const DireccionesTabs = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const DIRECCIONES_TABS = [
    {
      value: "Consulta",
      label: "Consultar Direcciones",
      component: <PanelDirecciones />,
    },
    {
      value: "Registro",
      label: "Registrar Dirección",
      component: <PanelRegistroDirecciones />,
    },
    // {
    //   value: 'Editar',
    //   label: 'Editar Dirección',
    //   component: <PanelEditarDirecciones />
    // },
  ];

  return (
    <PageContainer
      title="Gestión de Direcciones"
      description="Registro, Consulta y Edición de Direcciones"
    >
      <Container>
        <Stack key="DireccionesTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {DIRECCIONES_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {DIRECCIONES_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
