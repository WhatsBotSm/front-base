import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH } from "@/routes/Paths.jsx";
import { RequireAuth, useIsAuthenticated } from "react-auth-kit";
import { useLocation } from "react-router";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext.jsx";

import PanelInteractions from "@/components/app/interactions/PanelInteractions.jsx";
import InteractionWeek from "@/components/app/interactions/InteractionWeek.jsx";

export default function PanelViewsInteractions() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <InteractionsTabs />
    </RequireAuth>
  );
}

export const InteractionsTabs = () => {
  const [currentTab, setCurrentTab] = useState("MES");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const interactionS_TABS = [
    {
      value: "MES",
      label: "POR CONTACTO",
      component: <PanelInteractions />,
    },
    {
      value: "SEMANA",
      label: "POR SEMANA",
      component: <InteractionWeek />,
    },
  ];

  return (
    <PageContainer
      title="Gestión de Interactions"
      description="Registro, Consulta y Edición de Interactions"
    >
      <Container>
        <Stack key="InteractionsTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {interactionS_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {interactionS_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
