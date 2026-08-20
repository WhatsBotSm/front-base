import React, { useState, useEffect, useMemo } from "react";
import { CircularProgress, Container, Tab, Box, Tabs, Stack } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import PageContainer from "@/components/container/PageContainer";
import { PATH_AUTH, PATH_PEDIDO } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import ConsultaCatPedidos from "@/components/app/pedidos/ConsultaCatPedidos.jsx";
import PanelCatPedidos from "@/components/app/pedidos/PanelCatPedidos.jsx";
import ConsultaPedidos from "@/components/app/pedidos/ConsultaPedidos.jsx";
import PanelPedidos from "@/components/app/pedidos/PanelPedidos.jsx";
import { PedidoDetalleProvider } from "@/contexts/PedidoDetalleContext.jsx";

const ROUTE_VIEW = PATH_PEDIDO.root.path.replace("/", "");

const PEDIDO_TABS = [
  {
    component: ConsultaCatPedidos,
    title: "Consultar Categoría",
    path: "/categoria/pedido/consulta",
  },
  {
    component: PanelCatPedidos,
    title: "Categoría",
    path: "/categoria/pedido",
  },
  {
    component: ConsultaPedidos,
    title: "Consultar Pedido",
    path: "/pedido/consulta",
  },
  {
    component: PanelPedidos,
    title: "Pedido",
    path: "/pedido",
  },
];

const normalize = (path) => (path.startsWith("#") ? path : `#${path}`);
const hasPermission = (permissions, route) => {
  const normalizedRoute = normalize(route);
  return permissions.some((p) => normalize(p.route) === normalizedRoute && p.is_active);
};

export default function PanelViewPedidos() {
  const { App, configCollections, permissions, resolveCollectionPath } = useApp() || {};
  const navigate = useNavigate();
  const { perfil_access_id } = App || {};
  const { acces_userbot } = configCollections || {};

  const dynamicRefPermisos = useMemo(() => {
    if (!acces_userbot?.collectionName || !perfil_access_id) return null;
    return resolveCollectionPath(acces_userbot.collectionName, {
      perfil: perfil_access_id,
      routeView: ROUTE_VIEW,
    });
  }, [acces_userbot?.collectionName, perfil_access_id, resolveCollectionPath]);

  const collectionPermisos = useMemo(
    () =>
      dynamicRefPermisos && acces_userbot
        ? {
            ...acces_userbot,
            collectionName: dynamicRefPermisos,
            realTime: true,
          }
        : null,
    [acces_userbot, dynamicRefPermisos],
  );

  const { rowsMap: permisosView, isLoading } = useFirestoreQuery(collectionPermisos);

  useEffect(() => {
    const hasPermissionToRoute = permissions?.get(ROUTE_VIEW)?.is_active;
    if (!hasPermissionToRoute) {
      navigate("/panel", { replace: true });
    }
  }, [permissions, navigate]);

  return isLoading ? (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
      <CircularProgress />
    </Box>
  ) : (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <PedidoDetalleProvider>
        <PedidoTabsView permisosView={permisosView} />
      </PedidoDetalleProvider>
    </RequireAuth>
  );
}

const PedidoTabsView = ({ permisosView }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const permisos = useMemo(() => Array.from(permisosView?.values?.() ?? []), [permisosView]);
  const [currentTab, setCurrentTab] = useState(permisos[0]?.route.replace("#", ""));

  const filteredTabs = useMemo(
    () => PEDIDO_TABS.filter((tab) => hasPermission(permisos, tab.path)),
    [permisos],
  );

  useEffect(() => {
    if (!permisos.length) return;

    const hash =
      location.hash.replace("#", "") ||
      permisos[0]?.route.replace("#", "") ||
      PATH_PEDIDO.root.path;
    const selectedTab = filteredTabs.find((tab) => tab.path === hash);
    if (selectedTab) {
      setCurrentTab(selectedTab.path);
      document.title = selectedTab.title;
    } else {
      navigate(`${PATH_PEDIDO.root.path}`, { replace: true });
    }
  }, [location.hash, permisos, filteredTabs, navigate]);

  const handleChangeTab = (event, newValue) => {
    const selectedTab = filteredTabs.find((tab) => tab.path === newValue);
    if (selectedTab) {
      navigate(`#${selectedTab.path}`);
    }
  };

  if (!permisos.length || filteredTabs.length === 0) {
    return <>No tiene permisos para acceder a ninguna funcionalidad de este módulo</>;
  }

  return (
    <PageContainer
      title="Gestión de Pedidos"
      description="Registro, Consulta y Actualización de Pedidos"
    >
      <Container>
        <Stack spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {permisos.map((perm) =>
              filteredTabs.some((tab) => tab.path === perm.route.replace("#", "")) ? (
                <Tab
                  disableRipple
                  key={perm.route}
                  label={perm.name}
                  value={perm.route.replace("#", "")}
                />
              ) : null,
            )}
          </Tabs>

          {filteredTabs.map((tab) => {
            const Component = tab.component;
            return tab.path === currentTab ? (
              <Box key={tab.path}>
                <Component permisos={permisos} />
              </Box>
            ) : null;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
