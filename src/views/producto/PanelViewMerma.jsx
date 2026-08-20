import React, { useState } from "react";
import { Container, Tab, Box, Tabs, Stack } from "@mui/material";
import PageContainer from "@/components/container/PageContainer.jsx";
import PanelMermas from "@/components/app/mermas/Mermasproduct.jsx";
import PanelMermasvista from "@/components/app/mermas/Mermasvista.jsx";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";

export default function PanelviewProducto() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <ProductocatView />
    </RequireAuth>
  );
}

const ProductocatView = () => {
  const [currentTab, setCurrentTab] = useState("Consulta de mermas");

  const ACCOUNT_TABS = [
    {
      value: "Consulta de mermas",
      component: <PanelMermasvista />,
    },
    {
      value: "Registrar merma",
      component: <PanelMermas />,
    },
  ];

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  return (
    <PageContainer title="Bot - Configuración" description="Configuración General del Bot">
      <Container
        maxWidth="lg"
        sx={{
          px: { xs: 2, sm: 4, md: 6 },
          py: { xs: 2, sm: 4 },
        }}
      >
        <Stack spacing={3}>
          <Box sx={{ overflowX: "auto" }}>
            <Tabs
              value={currentTab}
              scrollButtons="auto"
              variant="scrollable"
              allowScrollButtonsMobile
              onChange={handleChangeTab}
              sx={{
                "& .MuiTab-root": {
                  fontSize: { xs: "0.8rem", sm: "1rem" },
                  minWidth: { xs: 100, sm: 120 },
                },
              }}
            >
              {ACCOUNT_TABS.map((tab) => (
                <Tab disableRipple key={tab.value} label={tab.value} value={tab.value} />
              ))}
            </Tabs>
          </Box>

          {ACCOUNT_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return (
              isMatched && (
                <Box
                  key={tab.value}
                  sx={{
                    mt: 2,
                    overflowX: "auto",
                    px: { xs: 1, sm: 2 },
                  }}
                >
                  {tab.component}
                </Box>
              )
            );
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};
