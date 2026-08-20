import { PATH_PROVEEDORES } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuProveedoresItems = [
  {
    navlabel: true,
    subheader: PATH_PROVEEDORES.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_PROVEEDORES.gestion.title,
    icon: PATH_PROVEEDORES.gestion.icon,
    href: PATH_PROVEEDORES.gestion.path.nav,
  },
];

export default MenuProveedoresItems;
