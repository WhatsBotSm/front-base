import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";

const webpath = "/descuento";
// Vistas
import PanelVistaDescuento from "@/components/app/descuentos/PanelVistaDescuento";
import PanelRegistroDescuento from "@/components/app/descuentos/PanelRegistroDescuento";
// import useRealtimeDB from '@/hooks/realtimeDb.jsx';

export default function PanelGestionDescuentos() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <DescuentoTabs />
    </RequireAuth>
  );
}

const DescuentoTabs = () => {
  let { App } = useApp();
  const { getModuls } = useFirestore(`roles_${App.idbot}`, [], 10);
  const [currentTab, setCurrentTab] = useState("Consulta");
  // const { rowsMap, isLoading, error, getModuls } = useRealtimeDB(null, [], 10, null);

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  // Pestañas en la vista
  const DESCUENTO_TABS = [
    {
      value: "Consulta",
      label: "Consultar Descuentos",
      component: <PanelVistaDescuento />,
    },
    {
      value: "Registro",
      label: "Registrar Descuento",
      component: <PanelRegistroDescuento />,
    },
  ];

  useEffect(() => {
    const permisos = getModuls(`roles_${App.idbot}`, `u_521${App.username}`);
    for (let i = 0; i < permisos.length; i++) {
      const tabsFiltered = DESCUENTO_TABS.filter(
        (tab) => permisos[i].webpath === webpath && permisos[i].isactive === 1 && tab.value,
      );
      console.log(tabsFiltered);
    }
  });

  return (
    <PageContainer
      title="Gestión de Descuentos"
      description="Registro, Consulta y Edición de Descuentos"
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
            {DESCUENTO_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {DESCUENTO_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
