import React, { useState, useEffect, useMemo } from "react";
import { CircularProgress, Container, Tab, Box, Tabs, Stack } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH, PATH_AGENDA } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestoreQuery from "@/hooks/useFirestoreQuery.jsx";
import PanelEventos from "@/components/app/eventos/PanelEventos.jsx";
import PanelRegistroEventos from "@/components/app/eventos/PanelRegistroEventos.jsx";
import PanelEventosInvitados from "@/components/app/eventos/PanelEventosInvitados.jsx";
import PanelTipoEvento from "@/components/app/tipo_evento/PanelTipoEvento.jsx";
import PanelRegistroTipoEven from "@/components/app/tipo_evento/PanelRegistroTipoEven.jsx";

const ROUTE_VIEW = PATH_AGENDA.root.path.replace("/", "");

const EVENTOS_TABS = [
  {
    path: PATH_AGENDA.tipos.path.root,
    title: "Registrar tipo de evento",
    component: PanelRegistroTipoEven,
  },
  {
    path: PATH_AGENDA.consulta_tipos.path.root,
    title: "Consultar tipo de evento",
    component: PanelTipoEvento,
  },
  {
    path: PATH_AGENDA.eventos.path.root,
    title: "Registrar Eventos",
    component: PanelRegistroEventos,
  },
  {
    path: PATH_AGENDA.consulta_eventos.path.root,
    title: "Consultar Eventos",
    component: PanelEventos,
  },
  {
    path: PATH_AGENDA.consulta_invitados.path.root,
    title: "Consultar Invitados",
    component: PanelEventosInvitados,
  },
];

const hasPermission = (permissions, route) => {
  const normalizedRoute = route.startsWith("#") ? route : `#${route}`;
  return permissions.some((p) => p.route === normalizedRoute && p.is_active === true);
};

export default function PanelViewsEventos() {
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
      <EventosTabs permisosView={permisosView} />
    </RequireAuth>
  );
}

export const EventosTabs = ({ permisosView }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const permisos = Array.from(permisosView?.values?.() ?? []);
  const [currentTab, setCurrentTab] = useState(permisos[0]?.route.replace("#", ""));

  const filteredTabs = useMemo(
    () => EVENTOS_TABS.filter((tab) => hasPermission(permisos, tab.path)),
    [permisos],
  );

  useEffect(() => {
    if (!permisos.length) return;

    const hash =
      location.hash.replace("#", "") ||
      permisos[0]?.route.replace("#", "") ||
      PATH_AGENDA.root.path;
    const selectedTab = filteredTabs.find((tab) => tab.path === hash);
    if (selectedTab) {
      setCurrentTab(selectedTab.path);
      document.title = selectedTab.title;
    } else {
      navigate(`#${PATH_AGENDA.root.path}`, { replace: true });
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
    <PageContainer title="Gestión de Eventos" description="Registro, Consulta y Edición de Eventos">
      <Container>
        <Stack key="EventosTabs-grl" spacing={2}>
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
            const isMatched = tab.path === currentTab;
            return isMatched ? (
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
