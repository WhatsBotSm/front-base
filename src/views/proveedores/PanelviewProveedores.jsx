import React, { useState, useEffect, useMemo } from "react";
import { CircularProgress, Container, Tab, Box, Tabs, Stack } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH, PATH_PROVEEDORES } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import PanelConsultaProveedores from "../../components/app/proveedores/PanelConsultaProveedores.jsx";
import PanelConsultaVerSolProv from "../../components/app/proveedores/PanelConsultaVerSolProv.jsx";
import PanelRegistroProveedores from "../../components/app/proveedores/PanelRegistroProveedor";
import RegistrarSolicitudProveedor from "../../components/app/proveedores/PanelRegistroPedidoAProveedor.jsx";

const ROUTE_VIEW = PATH_PROVEEDORES.root.path.replace("/", "");

const PROVEEDOR_TABS = [
  {
    path: PATH_PROVEEDORES.gestion.path.root,
    title: "Registrar Proveedor",
    component: PanelRegistroProveedores,
  },
  {
    path: "/proveedores/consulta",
    title: "Consulta Proveedor",
    component: PanelConsultaProveedores,
  },
  {
    path: "/solicitud/provedores",
    title: "Registrar SolicitudProveedor",
    component: RegistrarSolicitudProveedor,
  },
  {
    path: "/solicitud/provedores/consultar",
    title: "Ver solicitudes",
    component: PanelConsultaVerSolProv,
  },
];

const hasPermission = (permissions, route) => {
  const normalizedRoute = route.startsWith("#") ? route : `#${route}`;
  return permissions.some((p) => p.route === normalizedRoute && p.is_active === true);
};

export default function PanelviewProveedores() {
  const { App, configCollections, resolveCollectionPath } = useApp() || {};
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
            realTime: false,
          }
        : null,
    [acces_userbot, dynamicRefPermisos],
  );

  const { rowsMap: permisosView, isLoading } = useFirestoreQuery(collectionPermisos);

  return isLoading ? (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
      <CircularProgress />
    </Box>
  ) : (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <ProveedorTabs permisosView={permisosView} />
    </RequireAuth>
  );
}

export const ProveedorTabs = ({ permisosView }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const permisos = Array.from(permisosView?.values?.() ?? []);
  const [currentTab, setCurrentTab] = useState(permisos[0]?.route.replace("#", ""));

  const filteredTabs = useMemo(
    () => PROVEEDOR_TABS.filter((tab) => hasPermission(permisos, tab.path)),
    [permisos],
  );

  useEffect(() => {
    if (!permisos.length) return;

    const hash =
      location.hash.replace("#", "") ||
      permisos[0]?.route.replace("#", "") ||
      PATH_PROVEEDORES.root.path;
    const selectedTab = filteredTabs.find((tab) => tab.path === hash);
    if (selectedTab) {
      setCurrentTab(selectedTab.path);
      document.title = selectedTab.title;
    } else {
      navigate(`#${PATH_PROVEEDORES.root.path}`, { replace: true });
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
      title="Gestión de Proveedores"
      description="Registro, Consulta y Edición de Proveedores"
    >
      <Container>
        <Stack key="ProveedorTabs-grl" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {permisos.map((tab) =>
              filteredTabs.some((t) => t.path === tab.route.replace("#", "")) ? (
                <Tab
                  disableRipple
                  key={tab.route}
                  label={tab.name}
                  value={tab.route.replace("#", "")}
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
