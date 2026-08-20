import React, { useState, useEffect } from "react";
import { Container, Tab, Box, Tabs, Stack } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH, PATH_NOTIFICACION } from "@/routes/Paths.jsx";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import NotificacionesVista from "@/components/app/notificaciones/Notificacion.jsx";

export default function PanelviewProducto() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <ProductoNotificacionView />
    </RequireAuth>
  );
}

const ProductoNotificacionView = () => {
  const { App, token } = useApp() || {};
  const location = useLocation();
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(location.hash.replace("#", "") || "/");

  const ACCOUNT_TABS = [
    {
      component: <NotificacionesVista />,
      title: "Consulta Notificación",
      path: PATH_NOTIFICACION.notificaciones.path.root,
    },
  ];

  useEffect(() => {
    const hash = location.hash.replace("#", "") || "/";
    const selectedTab = ACCOUNT_TABS.find((tab) => tab.path === hash);
    if (selectedTab) {
      setCurrentTab(selectedTab.path);
      document.title = selectedTab.title;
    } else {
      // Redirigir a una pestaña predeterminada si el hash no coincide
      navigate("/panel", { replace: true });
    }
  }, [location.hash]);

  const handleChangeTab = (event, newValue) => {
    const selectedTab = ACCOUNT_TABS.find((tab) => tab.path === newValue);
    // console.log(selectedTab)
    navigate(`#${selectedTab.path}`, { replace: true }); // Cambiar el hash sin recargar la página
  };

  return (
    <PageContainer title="Bot - Configuración" description="Configuración General del Bot">
      <Container>
        <Stack key="ConfiguraBot-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {ACCOUNT_TABS.map((tab) => (
              <Tab disableRipple key={tab.path} label={tab.title} value={tab.path} />
            ))}
          </Tabs>

          {ACCOUNT_TABS.map((tab) => {
            const isMatched = tab.path === currentTab;
            return isMatched && <Box key={tab.path}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
