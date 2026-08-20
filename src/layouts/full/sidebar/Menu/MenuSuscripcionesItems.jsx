import { PATH_SUSCRIPCIONES } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuSuscripcionesItems = [
  {
    navlabel: true,
    subheader: PATH_SUSCRIPCIONES.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_SUSCRIPCIONES.suscripciones.title,
    icon: PATH_SUSCRIPCIONES.suscripciones.icon,
    href: PATH_SUSCRIPCIONES.suscripciones.path.nav,
  },
  {
    id: uniqueId(),
    title: PATH_SUSCRIPCIONES.pagos.title,
    icon: PATH_SUSCRIPCIONES.pagos.icon,
    href: PATH_SUSCRIPCIONES.pagos.path.nav,
  },
];

export default MenuSuscripcionesItems;
