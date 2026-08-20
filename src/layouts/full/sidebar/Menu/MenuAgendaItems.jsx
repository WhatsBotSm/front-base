import { PATH_AGENDA } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuAgendaItems = [
  {
    navlabel: true,
    subheader: PATH_AGENDA.root.title,
  },
  // {
  //   id: uniqueId(),
  //   title: PATH_AGENDA.personas.title,
  //   icon: PATH_AGENDA.personas.icon,
  //   href: PATH_AGENDA.personas.path.nav,
  // },
  // {
  //   id: uniqueId(),
  //   title: PATH_AGENDA.tipos.title,
  //   icon: PATH_AGENDA.tipos.icon,
  //   href: PATH_AGENDA.tipos.path.nav,
  // },
  {
    id: uniqueId(),
    title: PATH_AGENDA.agenda.title,
    icon: PATH_AGENDA.agenda.icon,
    href: PATH_AGENDA.agenda.path.nav,
  },
  // {
  //   id: uniqueId(),
  //   title: PATH_AGENDA.direcciones.title,
  //   icon: PATH_AGENDA.direcciones.icon,
  //   href: PATH_AGENDA.direcciones.path.nav,
  // },
];

export default MenuAgendaItems;
