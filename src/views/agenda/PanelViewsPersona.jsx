import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";

import PanelPersonas from "@/components/app/personas/PanelPersonas.jsx";
import PanelRegistroPersonas from "@/components/app/personas/PanelRegistroPersonas.jsx";
import PanelEditarPersonas from "@/components/app/personas/PanelEditarPersonas.jsx";

export default function PanelViewsPersona() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <PersonasTabs />
    </RequireAuth>
  );
}

const PersonasTabs = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const PERSONAS_TABS = [
    {
      value: "Consulta",
      label: "Consultar Personas",
      component: <PanelPersonas />,
    },
    {
      value: "Registro",
      label: "Registrar Persona",
      component: <PanelRegistroPersonas />,
    },
    {
      value: "Editar",
      label: "Editar Persona",
      component: <PanelEditarPersonas />,
    },
  ];

  return (
    <PageContainer
      title="Gestión de Personas"
      description="Registro, Consulta y Edición de Personas"
    >
      <Container>
        <Stack key="PersonasTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {PERSONAS_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {PERSONAS_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
