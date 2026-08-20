import { PATH_PAQUETE } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuPaquetesItems = [
  {
    navlabel: true,
    subheader: PATH_PAQUETE.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_PAQUETE.registro.title,
    icon: PATH_PAQUETE.registro.icon,
    href: PATH_PAQUETE.registro.path.nav,
  },
  // {
  //   id: uniqueId(),
  //   title: PATH_PAQUETE.detalle.title,
  //   icon: PATH_PAQUETE.detalle.icon,
  //   href: PATH_PAQUETE.detalle.path.nav,
  // },
];

export default MenuPaquetesItems;
