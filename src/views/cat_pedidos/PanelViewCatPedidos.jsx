import React, { useState } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer.jsx";
import ConsultaCatPedidos from "@/components/app/pedidos/ConsultaCatPedidos.jsx";
import PanelCatPedidos from "@/components/app/pedidos/PanelCatPedidos.jsx";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";

export default function PanelViewCatPedidos() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <PedidoView />
    </RequireAuth>
  );
}

const ACCOUNT_TABS = [
  {
    value: "Consultar",
    label: "Consultar Categoria de Pedidos",
    component: <ConsultaCatPedidos />,
  },
  {
    value: "Registrar",
    label: "Insertar Categoria de Pedidos",
    component: <PanelCatPedidos />,
  },
];

const PedidoView = () => {
  const [currentTab, setCurrentTab] = useState("Consultar");

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  return (
    <PageContainer title="Categoria Pedido" description="Registros,Consultas y Editar Pedidos">
      <Container>
        <Stack key="PanelViewPedidos-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {ACCOUNT_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {ACCOUNT_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched ? <Box key={tab.value}>{tab.component}</Box> : null;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
