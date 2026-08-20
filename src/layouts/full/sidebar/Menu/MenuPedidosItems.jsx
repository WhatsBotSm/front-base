import { PATH_PEDIDO } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuPedidosItems = [
  {
    navlabel: true,
    subheader: PATH_PEDIDO.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_PEDIDO.registro.title,
    icon: PATH_PEDIDO.registro.icon,
    href: PATH_PEDIDO.registro.path.nav,
  },
  //categoria pedidos para la barra de navegacion
  // {
  //   id: uniqueId(),
  //   title: PATH_PEDIDO.cat_pedidos.title,
  //   icon: PATH_PEDIDO.cat_pedidos.icon,
  //   href: PATH_PEDIDO.cat_pedidos.path.nav,
  // },
];

export default MenuPedidosItems;
