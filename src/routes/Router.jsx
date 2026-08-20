import React, { lazy } from "react";
import { Navigate } from "react-router-dom";
import Loadable from "@/layouts/full/shared/loadable/Loadable";
import SubscriptionGate from "@/components/guards/SubscriptionGate.jsx";

import {
  PATH_ROOT,
  PATH_AUTH,
  PATH_DASHBOARD,
  PATH_AGENDA,
  PATH_BOT,
  PATH_PRODUCTOS,
  PATH_PAQUETE,
  PATH_PEDIDO,
  PATH_PROVEEDORES,
  PATH_DESCUENTO,
  PATH_ADMIN,
  PATH_SUSCRIPCIONES,
  PATH_NOTIFICACION,
  PATH_COLABS,
} from "./Paths";
import { exact } from "prop-types";
import PanelViewsPagos from "@/views/suscripciones/PanelViewsPagos";

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import("@/layouts/full/FullLayout")));
const BlankLayout = Loadable(lazy(() => import("@/layouts/blank/BlankLayout")));
const SecureFullLayout = () => (
  <SubscriptionGate>
    <FullLayout />
  </SubscriptionGate>
);

/* ****Pages***** */
// const Dashboard = Loadable(lazy(() => import('@/views/dashboard/Dashboard')));
const Dashboard = Loadable(lazy(() => import("@/views/dashboard/PanelViewsMetricas")));
// const DashboardService = Loadable(lazy(() => import('@/views/dashboard/DashboardService')));
// const Contactos = Loadable(lazy(() => import('@/views/agenda/Contactos')))
const SamplePage = Loadable(lazy(() => import("@/views/sample-page/SamplePage")));
// const Icons = Loadable(lazy(() => import('@/views/icons/Icons')))
const ParamsBot = Loadable(lazy(() => import("@/views/params-bot/ParamsBot")));
const PanelInteraccion = Loadable(lazy(() => import("@/views/interacciones/PanelInteraccion")));
const ConfiguraBot = Loadable(lazy(() => import("@/views/configuration/ConfiguraBot")));
const CalendarAuth = Loadable(lazy(() => import("@/views/authentication/auth/Calendar")));
const Error = Loadable(lazy(() => import("@/views/authentication/Error")));
const Register = Loadable(lazy(() => import("@/views/authentication/Register")));
const Login = Loadable(lazy(() => import("@/views/authentication/Login")));
const VerifyOTP = Loadable(lazy(() => import("@/views/authentication/otpVerificacion")));
const PanelviewProducto = Loadable(lazy(() => import("@/views/producto/PanelviewProducto")));
const PanelViewsPaquetes = Loadable(lazy(() => import("@/views/paquete/PanelViewsPaquetes")));
const PanelViewsColabs = Loadable(lazy(() => import("@/views/colabs/PanelViewsColabs")));
const PanelViewPedidos = Loadable(lazy(() => import("@/views/pedidos/PanelViewPedidos")));
//const PanelPedidoDetalle = Loadable(lazy(()=>import('@/views/pedido_detalles/PanelViewPedidos')))
const PanelViewNot = Loadable(lazy(() => import("@/views/notificaciones/PanelViewNot")));

const PanelViewCatPedidos = Loadable(lazy(() => import("@/views/cat_pedidos/PanelViewCatPedidos")));
const PanelGestionDescuentos = Loadable(
  lazy(() => import("@/views/descuento/PanelGestionDescuentos")),
);

const PanelGestionProveedores = Loadable(
  lazy(() => import("@/views/proveedores/PanelviewProveedores")),
);

// const PanelviewCatproducto = Loadable(lazy(() => import("../views/producto/PanelviewCatproducto")));
//Admin PanelView
const PanelGestionUsuarios = Loadable(lazy(() => import("@/views/admin/PanelGestionUsuarios")));
// const PanelGestionPerfiles = Loadable(lazy(() => import('@/views/admin/PanelGestionPerfiles')))
const PanelGestionSuscripciones = Loadable(
  lazy(() => import("@/views/suscripciones/PanelViewsSuscripciones")),
);
const PanelGestionPagos = Loadable(lazy(() => import("@/views/suscripciones/PanelViewsPagos")));
const PanelViewMerma = Loadable(lazy(() => import("@/views/producto/PanelViewMerma")));
const PanelGestionPersona = Loadable(lazy(() => import("@/views/agenda/PanelViewsPersona")));
const PanelGestionTipoEvento = Loadable(lazy(() => import("@/views/agenda/PanelViewsTipoEvento")));
const PanelGestionEventos = Loadable(lazy(() => import("@/views/agenda/PanelViewsEventos")));
const PanelGestionDirecciones = Loadable(
  lazy(() => import("@/views/agenda/PanelViewsDirecciones")),
);

const Router = [
  {
    path: PATH_ROOT.root.path,
    element: <BlankLayout />,
    children: [
      { path: PATH_ROOT.root.path, element: <Navigate to={PATH_AUTH.login.path.nav} /> },
      { path: PATH_ROOT.not_found.path.root, element: <Error /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_AUTH.root.path,
    element: <BlankLayout />,
    children: [
      { path: PATH_AUTH.login.path.nav, exact: true, element: <Login /> },
      { path: PATH_AUTH.verify.path.nav, exact: true, element: <VerifyOTP /> },
      // { path: PATH_AUTH.register.path.nav, exact: true, element: <Register /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_DASHBOARD.root.path,
    element: <SecureFullLayout />,
    children: [
      {
        path: PATH_DASHBOARD.metricas.path.nav,
        exact: true,
        element: <Dashboard service={"metricas"} title={PATH_DASHBOARD.metricas.title} />,
      },
      // {
      //   path: PATH_DASHBOARD.pedidos.path.nav,
      //   exact: true,
      //   element: <DashboardService service={'pedidos'} title={PATH_DASHBOARD.pedidos.title} />,
      // },
      // { path: PATH_DASHBOARD.pedidos.path.nav, exact: true, element: <Dashboard service={'pedidos'} title={PATH_DASHBOARD.pedidos.title} /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_BOT.root.path,
    element: <SecureFullLayout />,
    children: [
      // { path: PATH_BOT.g_calendar.path.nav, exact: true, element: <SamplePage /> },
      { path: PATH_BOT.configura.path.nav, exact: true, element: <ConfiguraBot /> },
      { path: PATH_BOT.params.path.nav, exact: true, element: <ParamsBot /> },
      { path: PATH_BOT.interactions.path.nav, exact: true, element: <PanelInteraccion /> },
      { path: PATH_BOT.usuarios.path.nav, exact: true, element: <PanelGestionUsuarios /> },
      // { path: PATH_BOT.perfiles.path.nav, exact: true, element: <PanelGestionPerfiles /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_PRODUCTOS.root.path,
    element: <SecureFullLayout />,
    children: [
      // { path: PATH_BOT.g_calendar.path.nav, exact: true, element: <SamplePage /> },
      // { path: PATH_PRODUCTOS.consulta.path.nav, exact: true, element: <PanelviewCatproducto /> },
      { path: PATH_PRODUCTOS.registro.path.nav, exact: true, element: <PanelviewProducto /> },
      { path: PATH_PRODUCTOS.registro_mermas.path.nav, exact: true, element: <PanelViewMerma /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_COLABS.root.path,
    element: <SecureFullLayout />,
    children: [
      { path: PATH_COLABS.registro.path.nav, exact: true, element: <PanelViewsColabs /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_NOTIFICACION.root.path,
    element: <SecureFullLayout />,
    children: [
      { path: PATH_NOTIFICACION.notificaciones.path.nav, exact: true, element: <PanelViewNot /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_PAQUETE.root.path,
    element: <SecureFullLayout />,
    children: [
      // { path: PATH_BOT.g_calendar.path.nav, exact: true, element: <SamplePage /> },
      { path: PATH_PAQUETE.registro.path.nav, exact: true, element: <PanelViewsPaquetes /> },
      // { path: PATH_PAQUETE.detalle.path.nav, exact: true, element: <PanelViewsDetaPaquetes /> },
    ],
  },
  {
    path: PATH_PEDIDO.root.path,
    element: <SecureFullLayout />,
    children: [
      { path: PATH_PEDIDO.registro.path.nav, exact: true, element: <PanelViewPedidos /> },
      { path: PATH_PEDIDO.cat_pedidos.path.nav, exact: true, element: <PanelViewCatPedidos /> },
      // {path:PATH_PEDIDO.pedido_detalles.path.nav,exact:true,element:<PanelPedidoDetalle/>},
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  // Rutas y establecimiento de elemento para el path
  {
    path: PATH_DESCUENTO.root.path,
    element: <SecureFullLayout />,
    children: [
      { path: PATH_DESCUENTO.gestion.path.nav, exact: true, element: <PanelGestionDescuentos /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_PROVEEDORES.root.path,
    element: <SecureFullLayout />,
    children: [
      // path: "solicitud/provedores", element: <RegistrarSolicitudProveedor /> }, //jonathan
      {
        path: PATH_PROVEEDORES.gestion.path.nav,
        exact: true,
        element: <PanelGestionProveedores />,
      },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },

  {
    path: PATH_ADMIN.root.path,
    element: <SecureFullLayout />,
    children: [
      { path: PATH_ADMIN.users.path.nav, exact: true, element: <PanelGestionUsuarios /> },
      // { path: PATH_ADMIN.perfiles.path.nav, exact: true, element: <PanelGestionPerfiles /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_SUSCRIPCIONES.root.path,
    element: <SecureFullLayout />,
    children: [
      {
        path: PATH_SUSCRIPCIONES.suscripciones.path.nav,
        exact: true,
        element: <PanelGestionSuscripciones />,
      },
      { path: PATH_SUSCRIPCIONES.pagos.path.nav, exact: true, element: <PanelGestionPagos /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
  {
    path: PATH_AGENDA.root.path,
    element: <SecureFullLayout />,
    children: [
      // { path: PATH_AGENDA.personas.path.nav, exact: true, element: <PanelGestionPersona /> },
      // { path: PATH_AGENDA.tipos.path.nav, exact: true, element: <PanelGestionTipoEvento /> },
      { path: PATH_AGENDA.agenda.path.nav, exact: true, element: <PanelGestionEventos /> },
      // { path: PATH_AGENDA.direcciones.path.nav, exact: true, element: <PanelGestionDirecciones /> },
      { path: "*", element: <Navigate to={PATH_AUTH.login.path.nav} /> },
    ],
  },
];

export default Router;
