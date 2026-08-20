import React, { useState, useEffect } from "react";
import { Grid, Box } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { RequireAuth, useIsAuthenticated } from "react-auth-kit";
// import { useLocation } from 'react-router'
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { DashboardProvider } from "@/contexts/DashboardContext";
// components
import InteraccionesGrafico from "./components/InteraccionesGrafico";
// import YearlyBreakup from './components/YearlyBreakup';
import EventosPendientes from "./components/EventosPendientes";
import EventosConfirmados from "./components/EventosConfirmados";
import IndicadorChartCurly from "./components/IndicadorChartCurly";
import { PATH_AUTH } from "@/routes/Paths";
// import { getMonitorStatus, getStatusTRAN, getLastOperationTRAN } from '@/servicios/api/monitoreo'

let Mon_Statuss = {
  Total: {
    numService: 0,
  },
  StatusCorrecto: {
    numService: 0,
  },
  SinInfoStatus: {
    numService: 0,
  },
  StatusEnvioPendiente: {
    numService: 0,
  },
  StatusError: {
    numService: 0,
  },
  Devol: {
    numService: 0,
  },
};

let ServiceTRAN = {
  TRANIn: {
    HORA: "xxxx-xx-xxxxx:xx:xx.xxx",
    TIPOPAGO: 0,
    MONTO: 0,
    REFNUM: 0,
    CLAVE_RASTREO: "-",
    ORIGEN: "-ORIGEN ",
  },
  TRANOut: {
    HORA: "xxxx-xx-xxxxx:xx:xx.xxx",
    TIPOPAGO: 0,
    MONTO: 0,
    REFNUM: 0,
    CLAVE_RASTREO: "-",
    ORIGEN: "-ORIGEN ",
  },
};

const DashboardService = ({ service, title }) => {
  const formatDataTRANTrx = (data) => {
    if (!data) return "";
    return `${data?.HORA || ""} TIPO:${data?.TIPOPAGO || ""} \n MONTO:$${data?.MONTO || ""}\n| ${data?.ORIGEN || ""}`;
  };

  const formatDataInstancia = (data) => {
    if (!data) return "";
    let statusIkoss = `TimeBPT: ${data?.Ikoss?.inicio || ""} | ${data?.Ikoss?.fin || ""}`;
    let statusPaymnt = `TimeBMX: ${data?.Paymnt?.inicio} | ${data?.Paymnt?.fin || ""}`;
    return `${statusIkoss} \n ${statusPaymnt}`;
  };

  const formatDataStatus = (data) => {
    if (!data) return "";
    let statusIkoss = `WhatsBotSm: ${data?.Ikoss?.conectado ? "Conectado" : "Sin conexión"}`;
    let statusPaymnt = `Paymnt: ${data?.Paymnt?.conectado ? "Conectado" : "Sin conexión"}`;
    return `${statusIkoss}   - -   ${statusPaymnt}`;
  };

  const [Dashboard, SetDashboard] = useState(Mon_Statuss);
  const [InstanciaA, SetInstanciaA] = useState(formatDataInstancia({}));
  const [InstanciaB, SetInstanciaB] = useState(formatDataInstancia({}));
  const [operTRAN, SetOperTRAN] = useState(ServiceTRAN);
  const title_dashboard = `${title || service + "-WhatsBotSm"}`;
  const descr_dashboard = `Esto es ${title || service + "-WhatsBotSm"}`;
  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();
  const [handLive, setHandLive] = useState(false);
  const [counter, updCounter] = useState(0);
  const { token } = useApp();

  if (!isAuthenticated()) {
    navigate(PATH_AUTH.login.path.nav);
  }

  /* useEffect(() => {
    if (token) {
      if (counter === 0) {
        // reserved for live monitoring
      }
      if (counter > 0) {
        return undefined;
      }
    }
  }, [token, counter]) */

  let menuService = [
    {
      title: "PRODUCTOS",
      status: Dashboard?.StatusError?.numService || "12",
      description: "mensaje",
    },
    {
      title: "PAQUETES",
      status: Dashboard?.StatusEnvioPendiente?.numService || "6",
      description: "mensaje",
    },
    {
      title: "PEDIDOS",
      status: Dashboard?.Devol?.numService || "0",
      description: "mensaje",
    },
    {
      title: "DESCUENTOS",
      status: Dashboard?.StatusCorrecto?.numService || "0",
      description: "mensaje",
    },
    {
      title: "OTRO",
      description: Dashboard?.StatusCorrecto?.numService || "Mensaje de Alerta...",
    },
    {
      title: "OTRO",
      description: Dashboard?.StatusCorrecto?.numService || "Mensaje de Alerta...",
    },
  ];

  let listChartIndicators = [
    {
      title: "Ult. Trx TRAN",
      subtitle: "IN",
      description: formatDataTRANTrx(operTRAN?.TRANIn),
      status: operTRAN.TRANIn.CLAVE_RASTREO,
    },
    {
      title: "Ult. Trx TRAN",
      subtitle: "OUT",
      description: formatDataTRANTrx(operTRAN.TRANOut),
      status: operTRAN.TRANOut.CLAVE_RASTREO,
    },
    {
      title: "Instancia",
      subtitle: "A",
      description: formatDataInstancia(InstanciaA),
      status: formatDataStatus(InstanciaA),
    },
    {
      title: "Instancia",
      subtitle: "B",
      description: formatDataInstancia(InstanciaB),
      status: formatDataStatus(InstanciaB),
    },
  ];

  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <DashboardProvider>
        <PageContainer title={title_dashboard} description={descr_dashboard}>
          <Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={12} lg={12}>
                <Grid container spacing={3}>
                  {menuService.map((indicator) => (
                    <Grid item xs={12} md={6} lg={2} key={indicator.title}>
                      <IndicadorChartCurly key={indicator?.title?.trim()} {...indicator} />
                    </Grid>
                  ))}
                </Grid>
              </Grid>
              <Grid item xs={12} md={12} lg={6}>
                <Grid container spacing={3}>
                  {listChartIndicators.map((indicator) => (
                    <Grid
                      item
                      xs={12}
                      md={6}
                      lg={6}
                      key={`${indicator.title}-${indicator.subtitle}`}
                    >
                      <IndicadorChartCurly key={indicator?.title?.trim()} {...indicator} />
                    </Grid>
                  ))}
                </Grid>
              </Grid>
              <Grid item xs={12} md={12} lg={6}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} lg={12}>
                    <InteraccionesGrafico />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Box>
        </PageContainer>
      </DashboardProvider>
    </RequireAuth>
  );
};

export default DashboardService;
