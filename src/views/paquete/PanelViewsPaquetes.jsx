import React, { useState, useEffect, useMemo, Suspense } from "react";
import { CircularProgress, Container, Tab, Box, Tabs, Stack, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH, PATH_PAQUETE } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import PanelPaquetes from "@/components/app/paquete/PanelPaquetes.jsx";
import InsertarPaquete from "@/components/app/paquete/PanelInsertarPaquete.jsx";

const ROUTE_VIEW = PATH_PAQUETE.root.path.replace("/", "");

const PAQUETE_TABS = [
  {
    component: PanelPaquetes,
    title: "Consultar Paquetes",
    path: "/paquetes/consulta",
  },
  {
    component: InsertarPaquete,
    title: "Agregar desde raíz",
    path: "/paquetes",
  },
];

const hasPermission = (permissions, route) => {
  const normalizedRoute = route.startsWith("#") ? route : `#${route}`;
  return permissions.some((p) => p.route === normalizedRoute && p.is_active === true);
};

// Componente separado para evitar el error de React
const PaqueteTabsContent = ({ permisosView }) => {
  const permisos = useMemo(() => Array.from(permisosView.values()), [permisosView]);
  const location = useLocation();
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(permisos[0]?.route.replace("#", "") || "");

  const filteredTabs = useMemo(() => {
    return PAQUETE_TABS.filter((tab) => hasPermission(permisos, tab.path));
  }, [permisos]);

  useEffect(() => {
    const hash =
      location.hash.replace("#", "") ||
      permisos[0]?.route.replace("#", "") ||
      PATH_PAQUETE.root.path;
    const selectedTab = filteredTabs.find((tab) => tab.path === hash);
    if (selectedTab) {
      setCurrentTab(selectedTab.path);
      document.title = selectedTab.title;
    } else if (filteredTabs.length > 0) {
      // Redirigir a la primera pestaña disponible si no hay coincidencia
      const firstTab = filteredTabs[0].path;
      navigate(`#${firstTab}`, { replace: true });
    }
  }, [location.hash, filteredTabs, navigate, permisos]);

  const handleChangeTab = (event, newValue) => {
    const selectedTab = filteredTabs.find((tab) => tab.path === newValue);
    if (selectedTab) {
      navigate(`#${selectedTab.path}`);
    }
  };

  if (filteredTabs.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <Typography>
          No tiene permisos para acceder a ninguna funcionalidad de este módulo
        </Typography>
      </Box>
    );
  }

  return (
    <PageContainer
      title="Gestión de Paquetes"
      description="Registro, Consulta y Actualización de Paquetes"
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
            {filteredTabs.map((tab) => {
              const perm = permisos.find((p) => p.route.replace("#", "") === tab.path);
              return (
                <Tab
                  disableRipple
                  key={tab.path}
                  label={perm?.name || tab.title}
                  value={tab.path}
                />
              );
            })}
          </Tabs>

          {filteredTabs.map((tab) => {
            const Component = tab.component;
            const isMatched = tab.path === currentTab;
            return (
              <Box key={tab.path} sx={{ display: isMatched ? "block" : "none" }}>
                {isMatched && (
                  <Suspense fallback={<CircularProgress />}>
                    <Component permisos={permisos} />
                  </Suspense>
                )}
              </Box>
            );
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};

export default function PanelviewPaquete() {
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

  const collectionPermisos = useMemo(() => {
    if (!dynamicRefPermisos || !acces_userbot) return null;
    return {
      ...acces_userbot,
      collectionName: dynamicRefPermisos,
      realTime: true,
    };
  }, [acces_userbot, dynamicRefPermisos, configCollections]);

  const { rowsMap: permisosView, isLoading } = useFirestoreQuery(collectionPermisos);

  useEffect(() => {
    const hasRoutePermission = permissions?.get(ROUTE_VIEW)?.is_active;
    if (!hasRoutePermission) {
      navigate("/panel", { replace: true });
    }
  }, [permissions, navigate]);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (!permisosView || permisosView.size === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <Typography>Cargando permisos...</Typography>
      </Box>
    );
  }

  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <PaqueteTabsContent permisosView={permisosView} />
    </RequireAuth>
  );
}
