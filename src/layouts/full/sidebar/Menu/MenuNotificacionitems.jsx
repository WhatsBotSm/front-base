import { PATH_NOTIFICACION } from "@/routes/Paths";
import { uniqueId } from "lodash";
const MenuNotificacionitems = [
  {
    navlabel: true,
    subheader: PATH_NOTIFICACION.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_NOTIFICACION.notificaciones.title,
    icon: PATH_NOTIFICACION.notificaciones.icon,
    href: PATH_NOTIFICACION.notificaciones.path.nav,
  },
];
export default MenuNotificacionitems;
