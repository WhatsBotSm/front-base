import { PATH_ADMIN } from "@/routes/Paths";
import { uniqueId } from "lodash";

const MenuAdminItems = [
  {
    navlabel: true,
    subheader: PATH_ADMIN.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_ADMIN.users.title,
    icon: PATH_ADMIN.users.icon,
    href: PATH_ADMIN.users.path.nav,
  },
  // {
  //   id: uniqueId(),
  //   title: PATH_ADMIN.perfiles.title,
  //   icon: PATH_ADMIN.perfiles.icon,
  //   href: PATH_ADMIN.perfiles.path.nav,
  // },
];

export default MenuAdminItems;
