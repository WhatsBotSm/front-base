import React from "react";
import { Grid, Box } from "@mui/material";
import PageContainer from "@/components/container/PageContainer";
import { RequireAuth, useIsAuthenticated } from "react-auth-kit";
import { useLocation } from "react-router";
import { useNavigate } from "react-router-dom";
import { ContactosProvider } from "@/contexts/ContactsContexts.jsx";
// components
import TableContactos from "./contactos/TableContactos";

// export default function PersonalData() {
//   return (
//     <>
//       <ContactosProvider>
//         <Contactos />
//       </DashboardProvider>
//     </>
//   );
// }

const Contactos = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useIsAuthenticated();

  if (!isAuthenticated()) {
    navigate("/auth/login");
  }

  if (location.pathname === "/") {
    navigate("/panel");
  }
  return (
    <RequireAuth loginPath={"/auth/login"}>
      <ContactosProvider>
        <PageContainer title="Dashboard" description="this is Dashboard">
          <Box>
            <Grid container spacing={3}>
              <Grid item xs={12} lg={12}>
                <TableContactos />
              </Grid>
            </Grid>
          </Box>
        </PageContainer>
      </ContactosProvider>
    </RequireAuth>
  );
};

export default Contactos;
