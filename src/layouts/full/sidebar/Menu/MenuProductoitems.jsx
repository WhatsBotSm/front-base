import { PATH_PRODUCTOS } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuProductosItems = [
  {
    navlabel: true,
    subheader: PATH_PRODUCTOS.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_PRODUCTOS.registro.title,
    icon: PATH_PRODUCTOS.registro.icon,
    href: PATH_PRODUCTOS.registro.path.nav,
  },

  // {
  //   id: uniqueId(),
  //   title: PATH_PRODUCTOS.consulta.title,
  //   icon: PATH_PRODUCTOS.consulta.icon,
  //   href: PATH_PRODUCTOS.consulta.path.nav,
  // },

  // {
  //   id: uniqueId(),
  //   title: PATH_PRODUCTOS.registro_mermas.title,
  //   icon: PATH_PRODUCTOS.registro_mermas.icon,
  //   href: PATH_PRODUCTOS.registro_mermas.path.nav,
  // },
];

export default MenuProductosItems;
