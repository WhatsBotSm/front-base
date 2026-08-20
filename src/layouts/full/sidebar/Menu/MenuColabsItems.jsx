import { PATH_COLABS } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuColabsItems = [
  {
    navlabel: true,
    subheader: PATH_COLABS.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_COLABS.registro.title,
    icon: PATH_COLABS.registro.icon,
    href: PATH_COLABS.registro.path.nav,
  },

  // {
  //   id: uniqueId(),
  //   title: PATH_COLABS.consulta.title,
  //   icon: PATH_COLABS.consulta.icon,
  //   href: PATH_COLABS.consulta.path.nav,
  // },

  // {
  //   id: uniqueId(),
  //   title: PATH_COLABS.registro_mermas.title,
  //   icon: PATH_COLABS.registro_mermas.icon,
  //   href: PATH_COLABS.registro_mermas.path.nav,
  // },
];

export default MenuColabsItems;
