import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth, useIsAuthenticated } from "react-auth-kit";
import { useLocation } from "react-router";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext.jsx";

// import PanelPagoSusc from '@/components/app/pagos_susc/PanelPagoSusc.jsx';
import PanelPagoSusc from "@/components/app/pagos_susc/PanelPagoSusc.jsx";
import PanelRegistroPagoSusc from "@/components/app/pagos_susc/PanelRegistroPagoSusc.jsx";
import PanelEditarPagoSusc from "@/components/app/pagos_susc/PanelEditarPagoSusc.jsx";

export default function PanelViewsPagos() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <PagoSuscTabs />
    </RequireAuth>
  );
}

const PagoSuscTabs = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  //Pestañas en la vista
  const PAGO_SUSC_TABS = [
    {
      value: "Consulta",
      label: "Consultar Pagos",
      component: <PanelPagoSusc />,
    },
    {
      value: "Registro",
      label: "Registrar Pago",
      component: <PanelRegistroPagoSusc />,
    },
    // {
    //   value: 'Editar',
    //   label: 'Editar Pago',
    //   component: <PanelEditarPagoSusc />
    // },
  ];

  return (
    <PageContainer
      title="Gestión de pagos"
      description="Registro, consulta y edición de Pagos Suscripciones"
    >
      <Container>
        <Stack key="PagoSuscTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {PAGO_SUSC_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {PAGO_SUSC_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
