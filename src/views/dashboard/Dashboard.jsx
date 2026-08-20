import React from "react";
import { RequireAuth, useIsAuthenticated } from "react-auth-kit";
import { useNavigate } from "react-router-dom";
import { DashboardProvider } from "@/contexts/DashboardContext";
import PageContainer from "@/components/container/PageContainer";
import InteraccionesMes from "@/components/app/metricas/InteraccionesMes";
import InteraccionesSemana from "@/components/app/metricas/InteraccionesSemana";
import InteraccionesHora from "@/components/app/metricas/InteraccionesHora";
import { PATH_AUTH } from "@/routes/Paths";

const Dashboard = ({ service, title }) => {
  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();

  if (!isAuthenticated()) {
    navigate(PATH_AUTH.login.path.nav);
  }

  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <DashboardProvider>
        <PageContainer
          title={title || `${service}-WhatsBotSm`}
          description={`Esto es ${title || service + "-WhatsBotSm"}`}
        >
          <div className="flex flex-col gap-6">
            <InteraccionesMes />
            <InteraccionesSemana />
            <InteraccionesHora />
          </div>
        </PageContainer>
      </DashboardProvider>
    </RequireAuth>
  );
};

export default Dashboard;
