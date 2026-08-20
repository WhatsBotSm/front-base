import React, { useState, useEffect } from "react";
import { Container, Box, Stack, Tab, Tabs } from "@mui/material";
import PageContainer from "@/components/container/PageContainer.jsx";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { AdminProvider } from "@/contexts/AdminContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";

import Editar from "@/components/app/admin/editar.jsx";
import EditarDetalleModulos from "@/components/app/admin/PanelEditarDetalleModulos.jsx";
import EditarModulo from "@/components/app/admin/PanelEditarModulo.jsx";
import EditarPerfiles from "@/components/app/admin/PanelEditarPerfiles.jsx";
// import EditarPermisos from '@/components/app/admin/PanelEditarPermisos.jsx';
import EditarUsuarios from "@/components/app/admin/PanelEditarUsuarios.jsx";
import RegistroDetalleModulos from "@/components/app/admin/PanelRegistroDetalleModulo.jsx";
import RegistroModulo from "@/components/app/admin/PanelRegistroModulo.jsx";
import PanelRegistroPerfiles from "@/components/app/admin/wizardPerfil/PanelRegistroPerfiles.jsx";
import RegistroPermisos from "@/components/app/admin/PanelRegistroPermisos.jsx";
import PanelRegistroUsuario from "@/components/app/admin/PanelRegistroUsuario.jsx";
// import VistaWizard from '@/components/app/admin/PanelWizard.jsx';
import VistaDetalleModulos from "@/components/app/admin/VistaDetalleModulos.jsx";
import VistaModulos from "@/components/app/admin/vistaModulos.jsx";
import VistaPerfiles from "@/components/app/admin/VistaPerfiles.jsx";
import VistaUsuarios from "@/components/app/admin/VistaUsuarios.jsx";
import SeleccionPermisos from "@/components/app/admin/wizardPerfil/seleccionPermisos.jsx";
import SeleccionarUsuario from "@/components/app/admin/wizardPerfil/seleccionarUsuario.jsx";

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
  const [currentTab, setCurrentTab] = useState("Perfiles");
  const { App, token } = useApp();

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const USUARIOS_TABS = [
    {
      value: "Perfiles",
      label: "Ver Perfiles",
      component: <SeleccionPermisos />,
    },
    {
      value: "Usuarios",
      label: "Ver Usuarios",
      component: <SeleccionarUsuario />,
    },
    {
      value: "PanelRegistroPerfiles",
      label: "Registro Perfiles",
      component: <PanelRegistroPerfiles />,
    },
    // {
    //   value: "EditarUsuarios",
    //   label: "EditarUsuarios",
    //   component: <EditarUsuarios />,
    // },
    {
      value: "RegistroUsuarios",
      label: "Registrar Usuarios",
      component: <PanelRegistroUsuario />,
    },
  ];

  return (
    <PageContainer
      title="Gestión de Usuarios"
      description="Registro, Consulta y Edición de Usuarios"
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
