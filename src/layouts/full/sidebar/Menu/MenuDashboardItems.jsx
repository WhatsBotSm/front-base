import { PATH_DASHBOARD } from "@/routes/Paths";

import { uniqueId } from "lodash";

const MenuDashboardItems = [
  {
    navlabel: true,
    subheader: PATH_DASHBOARD.root.title,
  },
  {
    id: uniqueId(),
    title: PATH_DASHBOARD.metricas.title,
    icon: PATH_DASHBOARD.metricas.icon,
    href: PATH_DASHBOARD.metricas.path.nav,
  },
];

export default MenuDashboardItems;
