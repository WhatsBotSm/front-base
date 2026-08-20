import React from "react";
import { ProductoProvider } from "@/contexts/ProductoContext.jsx";
import { PaqueteProvider } from "@/contexts/PaqueteContext.jsx";
import { ColaboradorProvider } from "@/contexts/ColaboradorContext.jsx";
import { DescuentoProvider } from "@/contexts/DescuentoContext.jsx";
import { CatPedidoProvider } from "@/contexts/CategoriaPedidoContext.jsx";
import { PedidoProvider } from "@/contexts/PedidoContext.jsx";
import { SuscripcionesProvider } from "@/contexts/SuscripcionesContext.jsx";
import { MermaProvider } from "@/contexts/MermaContext.jsx";
import { ProveedorProvider } from "@/contexts/ProveedorContext.jsx";
import { PersonasProvider } from "@/contexts/PersonasContext.jsx";
import { TipoEventoProvider } from "@/contexts/TipoEventoContext.jsx";
import { EventosProvider } from "@/contexts/EventosContext.jsx";
import { InvitadosProvider } from "@/contexts/InvitadosContext.jsx";
import { DireccionesProvider } from "@/contexts/DireccionesEnvioContext.jsx";
import { AsesorProvider } from "@/contexts/AsesorContext.jsx";

export const DomainProviders = ({ children }) => (
  <ProductoProvider>
    <PaqueteProvider>
      <ColaboradorProvider>
        <DescuentoProvider>
          <CatPedidoProvider>
            <PedidoProvider>
              <SuscripcionesProvider>
                <MermaProvider>
                  <ProveedorProvider>
                    <PersonasProvider>
                      <TipoEventoProvider>
                        <EventosProvider>
                          <InvitadosProvider>
                            <DireccionesProvider>
                              <AsesorProvider>{children}</AsesorProvider>
                            </DireccionesProvider>
                          </InvitadosProvider>
                        </EventosProvider>
                      </TipoEventoProvider>
                    </PersonasProvider>
                  </ProveedorProvider>
                </MermaProvider>
              </SuscripcionesProvider>
            </PedidoProvider>
          </CatPedidoProvider>
        </DescuentoProvider>
      </ColaboradorProvider>
    </PaqueteProvider>
  </ProductoProvider>
);
