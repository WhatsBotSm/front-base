import React, { useState } from "react";
import { Container, Tab, Box, Tabs, Stack } from "@mui/material";
import PageContainer from "@/components/container/PageContainer.jsx";
import InventarioRegistro from "@/components/app/inventario/InventarioRegistro.jsx";
import InventarioVista from "@/components/app/inventario/InventarioVista.jsx";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";

export default function PanelviewInventario() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <ProductocatView />
    </RequireAuth>
  );
}

const ProductocatView = () => {
  const [currentTab, setCurrentTab] = useState("Consulta de Inventario");

  const ACCOUNT_TABS = [
    {
      values: "Registrar Inventario",
      component: <InventarioRegistro />,
    },
    {
      values: "Consulta de inventario",
      component: <InventarioVista />,
    },
  ];

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  return (
    <PageContainer title="Bot - Configuración" description="Configuración General del Bot">
      <Container>
        <Stack key="ConfiguraBot-grl" spacing={5}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {ACCOUNT_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.value} value={tab.value} />
            ))}
          </Tabs>

          {ACCOUNT_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};

// export default Config;
