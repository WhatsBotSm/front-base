import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";

import { AdminProvider } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";

import VistaUsuarios from "@/components/app/admin/VistaUsuarios.jsx";
import PanelRegistroPerfiles from "@/components/app/admin/PanelRegistroPerfiles.jsx";
import VistaPerfiles from "@/components/app/admin/VistaPerfiles.jsx";

export default function PanelGestionUsuarios() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <AdminProvider>
        <UsersTabs />
      </AdminProvider>
    </RequireAuth>
  );
}

const UsersTabs = () => {
  const [currentTab, setCurrentTab] = useState("Consulta");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const USUARIOS_TABS = [
    {
      value: "Registro",
      label: "Registrar Perfiles",
      component: <PanelRegistroPerfiles />,
    },
    {
      value: "Consulta",
      label: "Consultar  Perfiles",
      component: <VistaPerfiles />,
    },
    {
      value: "RegistroProv",
      label: "Registrar SolicitudProveedor",
      component: <VistaPerfiles />,
    },
  ];

  return (
    <PageContainer
      title="Gestión de Perfiles"
      description="Registro, Consulta y Edición de Perfiles"
    >
      <Container>
        <Stack key="DescuentoTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {USUARIOS_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {USUARIOS_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
