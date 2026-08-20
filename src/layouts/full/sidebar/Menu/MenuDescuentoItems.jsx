import { PATH_DESCUENTO } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuDescuentoItems = [
  {
    navlabel: true,
    subheader: PATH_DESCUENTO.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_DESCUENTO.gestion.title,
    icon: PATH_DESCUENTO.gestion.icon,
    href: PATH_DESCUENTO.gestion.path.nav,
  },
];

export default MenuDescuentoItems;
