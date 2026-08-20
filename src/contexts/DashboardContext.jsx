import React, { createContext, useState, useEffect, useMemo } from "react";
import { useAuthUser, useAuthHeader } from "react-auth-kit";
export const DashboardContext = createContext();

export const DashboardProvider = (props) => {
  let dashboard = {
    NumCitasPorMes: { all: [] },
  };

  const authHeader = useAuthHeader();
  const auth = useAuthUser();
  const [token, setConfig] = useState();

  const getHeaders = () => {
    // console.log('getHeaders');
    const tokenAuth = authHeader().replace("Bearer", "");
    const bot = auth();
    setConfig({
      headers: {
        nombre_aplicativo: bot?.namebot || 0,
        identificador_usuario: bot?.idbot || "",
        idsession: tokenAuth,
      },
    });
  };

  useEffect(() => {
    getHeaders();
  }, []);

  const [Dashboard, SetDashboard] = useState(dashboard);

  const updDashboard = async (objDashboard) => {
    // console.log(objDashboard);
    SetDashboard(objDashboard);
  };

  const [agenda, setAgenda] = useState({ Confirmado: [], Pendiente: [], rangeQuery: [""] });

  const updAgenda = async (objAgenda) => {
    setAgenda(objAgenda);
    // console.log('context updAgenda',objAgenda);
  };

  const [numCitasMes, SetNumCitasMes] = useState([]);

  const updNumCitasMes = async (arr) => {
    SetNumCitasMes(arr);
  };

  const value = useMemo(() => {
    return {
      Dashboard,
      updDashboard,
      agenda,
      updAgenda,
      token,
      numCitasMes,
      updNumCitasMes,
    };
  }, [token, Dashboard, agenda, numCitasMes]);

  return <DashboardContext.Provider value={value} {...props} />;
};

export const useDashboard = () => {
  const context = React.useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard debe estar dentro del proveedor DashboardContext");
  }
  return context;
};
