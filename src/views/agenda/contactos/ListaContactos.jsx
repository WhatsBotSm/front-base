import React, { useEffect } from "react";
import { useContactos } from "@/contexts/ContactsContexts";
import { Link } from "react-router-dom";
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";
import DashboardCard from "@/components/shared/DashboardCard";
import { RequireAuth } from "react-auth-kit";
import { getCitas } from "@/servicios/api/cita";

const EventosConfirmados = () => {
  const { bot, Contactos, updContactos, getConfigParams, updateItemParamBot, token } =
    useContactos();
  useEffect(() => {
    if (token) {
      // obterner lista de contactos
    }
  }, [token]);
  //"name", patern, matern, pr.status, address, pr.phone, pr.email
  return (
    // <RequireAuth loginPath={'/auth/login'}>
    <DashboardCard title={`Mis Contactos`}>
      <Box sx={{ overflow: "auto", width: { xs: "280px", sm: "auto" } }}>
        <Table
          aria-label="simple table"
          sx={{
            whiteSpace: "nowrap",
            mt: 2,
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  Name
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  A. Paterno
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  A. Materno
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="subtitle2" fontWeight={600}>
                  Estatus
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="subtitle2" fontWeight={600}>
                  Dirección
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="subtitle2" fontWeight={600}>
                  Correo
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Contactos?.length > 0 ? (
              Contactos.map((cita) => (
                <TableRow key={cita.id}>
                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: "15px",
                        fontWeight: "500",
                      }}
                    >
                      {cita.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {cita.title}
                        </Typography>
                        <Typography
                          color="textSecondary"
                          sx={{
                            fontSize: "13px",
                          }}
                        >
                          {cita.location}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography color="textSecondary" variant="subtitle2" fontWeight={400}>
                      {cita.starttime}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      sx={{
                        px: "4px",
                        backgroundColor: "primary.main",
                        color: "#fff",
                      }}
                      size="small"
                      label={cita.status}
                    ></Chip>
                  </TableCell>
                  <TableCell>
                    <Typography
                      component={Link}
                      to={cita.linkmeet}
                      target="_blank"
                      rel="noopener noreferrer"
                      fontWeight="500"
                      sx={{
                        textDecoration: "none",
                        color: "primary.main",
                      }}
                    >
                      Link Meet
                    </Typography>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow key="0">
                <TableCell>
                  <Typography
                    sx={{
                      fontSize: "15px",
                      fontWeight: "500",
                    }}
                  >
                    NO HAY CITAS
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </DashboardCard>
    // </RequireAuth>
  );
};

export default EventosConfirmados;
