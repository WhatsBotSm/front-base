import { PATH_BOT } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuBotItems = [
  {
    navlabel: true,
    subheader: PATH_BOT.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_BOT.params.title,
    icon: PATH_BOT.params.icon,
    href: PATH_BOT.params.path.nav,
  },
  // {
  //   id: uniqueId(),
  //   title: PATH_BOT.g_calendar.title,
  //   icon: PATH_BOT.g_calendar.icon,
  //   href: PATH_BOT.g_calendar.path.nav,
  // },
  {
    id: uniqueId(),
    title: PATH_BOT.configura.title,
    icon: PATH_BOT.configura.icon,
    href: PATH_BOT.configura.path.nav,
  },
  {
    id: uniqueId(),
    title: PATH_BOT.usuarios.title,
    icon: PATH_BOT.usuarios.icon,
    href: PATH_BOT.usuarios.path.nav,
  },
  // {
  //   id: uniqueId(),
  //   title: PATH_BOT.interactions.title,
  //   icon: PATH_BOT.interactions.icon,
  //   href: PATH_BOT.interactions.path.nav,
  // },
  // {
  //   id: uniqueId(),
  //   title: PATH_BOT.usuarios.title,
  //   icon: PATH_BOT.usuarios.icon,
  //   href: PATH_BOT.usuarios.path.nav,
  // }
];

export default MenuBotItems;
