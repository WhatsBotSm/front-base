import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDashboard } from "@/contexts/DashboardContext";
import { getCitas } from "@/servicios/api/cita";
import DashboardCard from "@/components/shared/DashboardCard";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const EventosConfirmados = () => {
  const { token, agenda, updAgenda } = useDashboard();

  useEffect(() => {
    if (token) {
      getCitas(token).then(({ resultado, rangeQuery }) => {
        updAgenda({ ...agenda, Confirmado: resultado, rangeQuery });
      });
    }
  }, [token]);

  return (
    <DashboardCard title="Eventos Confirmados">
      <ScrollArea className="h-[380px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Evento</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Estatus</TableHead>
              <TableHead className="text-right">Llamada</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agenda?.Confirmado?.length > 0 ? (
              agenda.Confirmado.map((cita) => (
                <TableRow key={cita.id_evento}>
                  <TableCell>
                    <p className="text-sm font-semibold text-foreground leading-tight">
                      {cita.titulo}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{cita.ubicacion}</p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{cita.starttime}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">{cita.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {cita.link_event || cita.linkmeet ? (
                      <Link
                        to={cita.link_event || cita.linkmeet}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Link Meet
                      </Link>
                    ) : (
                      <span className="text-sm text-muted-foreground">Sin enlace</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-muted-foreground text-sm">
                  No hay eventos confirmados
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    </DashboardCard>
  );
};

export default EventosConfirmados;
