import React, { useState, useMemo, useEffect } from "react";
import { Tab, Box, Tabs, Stack } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import AccountGeneralBot from "@/components/app/user/bot/account/AccountGeneralBot.jsx";
import ChangePass from "@/components/app/user/bot/account/AccountChangePass.jsx";
import ProfileComponent from "@/components/app/user/bot/account/ProfileComponent.jsx";
import AccountSubscription from "@/components/app/user/bot/account/AccountSubscription.jsx";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import { ConfiguraBotProvider } from "@/contexts/ConfigBotContext";
import { useApp } from "@/contexts/AppContext.jsx";
import { useLocation } from "react-router-dom";
import { evaluateSubscription } from "@/utils/subscriptionStatus.js";

const normalizeLabel = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export default function ConfiguraBot() {
  return (
    <PageContainer title="Bot - Configuración" description="Configuración General del Bot">
      <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
        <ConfiguraBotProvider>
          <Configuration />
        </ConfiguraBotProvider>
      </RequireAuth>
    </PageContainer>
  );
}

const Configuration = () => {
  const TABS = useMemo(
    () => ({
      cuenta: "Cuenta",
      suscripcion: "Suscripción",
      contraseña: "Contraseña",
      datos: "Datos",
    }),
    [],
  );

  const [currentTab, setCurrentTab] = useState(TABS.cuenta);
  const location = useLocation();
  const { App } = useApp();
  const subscriptionStatus = useMemo(
    () => evaluateSubscription(App?.subscription),
    [App?.subscription],
  );

  const ACCOUNT_TABS = useMemo(
    () => [
      {
        value: "Cuenta",
        component: <AccountGeneralBot />,
      },
      {
        value: TABS.suscripcion,
        component: <AccountSubscription />,
      },
      {
        value: TABS.contraseña,
        component: <ChangePass />,
      },
      // {
      //   value: "Alertas",
      //   component: <ApiBot />,
      // },
      {
        value: TABS.datos,
        component: <ProfileComponent />,
      },
    ],
    [TABS],
  );

  const visibleTabs = useMemo(() => {
    if (!subscriptionStatus.locked) {
      return ACCOUNT_TABS;
    }

    return ACCOUNT_TABS.filter((tab) => tab.value === TABS.cuenta || tab.value === TABS.suscripcion);
  }, [ACCOUNT_TABS, subscriptionStatus.locked, TABS.cuenta, TABS.suscripcion]);

  useEffect(() => {
    const requestedTab = location.state?.tab;
    if (
      requestedTab &&
      visibleTabs.some((tab) => normalizeLabel(tab.value) === normalizeLabel(requestedTab))
    ) {
      const matchedTab = visibleTabs.find(
        (tab) => normalizeLabel(tab.value) === normalizeLabel(requestedTab),
      );
      setCurrentTab(matchedTab?.value || requestedTab);
      return;
    }

    if (subscriptionStatus.locked) {
      setCurrentTab(TABS.suscripcion);
    }
  }, [TABS.suscripcion, location.state, subscriptionStatus.locked, visibleTabs]);

  useEffect(() => {
    if (!visibleTabs.some((tab) => tab.value === currentTab) && visibleTabs.length) {
      setCurrentTab(visibleTabs[0].value);
    }
  }, [currentTab, visibleTabs]);

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  return (
    <Stack direction="column" spacing={5} mb={{ xs: 4, sm: 6 }}>
      <Box sx={{ maxWidth: { xs: 290, sm: 800 } }}>
        <Tabs
          value={currentTab}
          scrollButtons="auto"
          variant="scrollable"
          allowScrollButtonsMobile
          onChange={handleChangeTab}
        >
          {visibleTabs.map((tab) => (
            <Tab disableRipple key={tab.value} label={tab.value} value={tab.value} />
          ))}
        </Tabs>
      </Box>

      {visibleTabs.map((tab) => {
        const isMatched = tab.value === currentTab;
        return (
          isMatched && (
            <Box
              key={tab.value}
              sx={{
                width: "100%",
                padding: { xs: "16px", sm: "24px", md: "32px" },
                margin: "0 auto",
                maxWidth: { xs: "90%", sm: "600px", md: "960px", lg: "1200px" },
                boxSizing: "border-box",
                "@media (max-width: 480px)": {
                  padding: "12px",
                },
              }}
            >
              {tab.component}
            </Box>
          )
        );
      })}
    </Stack>
  );
};
