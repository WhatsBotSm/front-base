import MenuDashboardItems from "./Menu/MenuDashboardItems";
import MenuAgendaItems from "./Menu/MenuAgendaItems";
import MenuBotItems from "./Menu/MenuBotItems";
import MenuSesionItems from "./Menu/MenuSesionItems";
import MenuProductosItems from "./Menu/MenuProductoitems";
import MenuPaquetesItems from "./Menu/MenuPaquetesItems";
import MenuPedidosItems from "./Menu/MenuPedidosItems";
import MenuProveedoresItems from "./Menu/MenuProveedoresItems";
import MenuDescuentoItems from "./Menu/MenuDescuentoItems";
import MenuAdminItems from "./Menu/MenuAdminItems";
import MenuSuscripcionesItems from "./Menu/MenuSuscripcionesItems";
import MenuNotificacionItems from "./Menu/MenuNotificacionitems";
import MenuColabsItems from "./Menu/MenuColabsItems";

const Menuitems = {
  respuestas: { id: "respuestas", routes: [MenuBotItems[0], MenuBotItems[1]] },
  cuenta: { id: "cuenta", routes: [MenuBotItems[0], MenuBotItems[2]] },
  admin: { id: "admin", routes: [MenuBotItems[0], MenuBotItems[3]] },
  metricas: { id: "metricas", routes: MenuDashboardItems },
  notificacion: { id: "notificacion", routes: MenuNotificacionItems },
  agenda: { id: "agenda", routes: MenuAgendaItems },
  descuento: { id: "descuento", routes: MenuDescuentoItems },
  paquetes: { id: "paquetes", routes: MenuPaquetesItems },
  pedidos: { id: "pedidos", routes: MenuPedidosItems },
  productos: { id: "productos", routes: MenuProductosItems },
  proveedores: { id: "proveedores", routes: MenuProveedoresItems },
  suscripcion: { id: "suscripcion", routes: MenuSuscripcionesItems },
  sesion: { id: "sesion", routes: MenuSesionItems },
  colabs: { id: "colabs", routes: MenuColabsItems },
};

export default Menuitems;
