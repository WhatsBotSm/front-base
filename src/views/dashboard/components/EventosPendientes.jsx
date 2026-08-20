import React, { useEffect, useState } from "react";
import { useDashboard } from "@/contexts/DashboardContext";
import { useEventos } from "@/contexts/EventosContext.jsx";
import { getCitasEnEspera } from "@/servicios/api/cita";
import DashboardCard from "@/components/shared/DashboardCard";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const EventosPendientes = () => {
  const { token, agenda, updAgenda } = useDashboard();
  const [agendaTmp, setAgenda] = useState({ Confirmado: [], Pendiente: [], rangeQuery: [""] });
  const { updEventoEstatus } = useEventos();

  useEffect(() => {
    if (token) {
      getCitasEnEspera(token).then(({ resultado, rangeQuery }) => {
        setAgenda({ ...agenda, Pendiente: resultado, rangeQuery });
        updAgenda({ ...agenda, Pendiente: resultado, rangeQuery });
      });
    }
  }, [token]);

  const confirmar = (estatus, id_evento) => {
    updEventoEstatus(token, id_evento, estatus);
  };

  const eventos = agendaTmp?.Pendiente ?? [];

  return (
    <DashboardCard title="Eventos Pendientes">
      <ScrollArea className="h-[380px] pr-2">
        {eventos.length > 0 ? (
          <ol className="relative">
            {eventos.map((evento, idx) => (
              <li key={evento.id_evento ?? idx} className="flex gap-4 pb-6 last:pb-0">
                {/* timeline line + dot */}
                <div className="flex flex-col items-center shrink-0 pt-0.5">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full border-2 border-yellow-400 bg-background shrink-0",
                    )}
                  />
                  {idx < eventos.length - 1 && <span className="mt-1 flex-1 w-px bg-border" />}
                </div>

                {/* content */}
                <div className="flex flex-1 items-start justify-between gap-3 min-w-0 pb-1">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground leading-tight truncate">
                      {evento.titulo || evento.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{evento.starttime}</p>
                  </div>
                  <Button
                    size="sm"
                    className="shrink-0"
                    onClick={() => confirmar(2, evento.id_evento)}
                  >
                    Confirmar
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-muted-foreground">No hay eventos pendientes</p>
          </div>
        )}
      </ScrollArea>
    </DashboardCard>
  );
};

export default EventosPendientes;
