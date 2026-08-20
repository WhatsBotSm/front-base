import {
  IconCalendar,
  IconLayoutDashboard,
  IconLogin,
  IconMessageChatbot,
  IconUsers,
  IconSettings,
  IconBook2,
  IconAddressBook,
  IconWriting,
  IconTableShortcut,
  IconSearch,
} from "@tabler/icons";
import ArticleIcon from "@mui/icons-material/Article";
import CategoryIcon from "@mui/icons-material/Category";
import ProveedorIcon from "../assets/iconos/proveedor";
import DescuentoIcon from "../assets/iconos/descuento";
import PedidosIcon from "../assets/iconos/pedidos";
import PaqueteIcon from "../assets/iconos/paquete";
import ProductoIcon from "../assets/iconos/producto";
import CatProductosIcon from "../assets/iconos/catproductos";
import SuscripcionIcon from "../assets/iconos/suscripcion";
import PagarIcon from "../assets/iconos/pagar";
import PerfilIcon from "../assets/iconos/perfil";
import UsuarioIcon from "../assets/iconos/sesion";
import ConfiguracionIcon from "../assets/iconos/configuracion";
import PersonaIcon from "../assets/iconos/personas";
import TipoEventoIcon from "../assets/iconos/tipoEvento";
import EventosIcon from "../assets/iconos/eventos";
import DireccionesIcon from "../assets/iconos/direcciones";

function path(baseRoot, sublink) {
  return { nav: `${baseRoot}${sublink}`, root: `${sublink}` };
}

const ROOT = "/";
const ROOTS_DASHBOARD = "/panel";
const ROOTS_AGENDA = "/agenda";
const ROOTS_AUTH = "/auth";
const ROOTS_BOT = "/whtsbsm";
const ROOTS_PRODUCTOS = "/productos";
const ROOTS_PAQUETE = "/paquetes";
const ROOTS_PEDIDO = "/pedidos";
const ROOTS_DESCUENTO = "/descuento";
const ROOTS_ADMIN = "/admin";
const ROOTS_SUSCRIPCIONES = "/suscripcion";
const ROOTS_MERMAS = "/mermas";
const ROOTS_PROVEEDORES = "/proveedores";
const ROOTS_USUARIOS = "/usuarios";
const ROOTS_NOTIFICACION = "/notificaciones";
const ROOTS_COLABS = "/colabs";

// ----------------------------------------------------------------------

export const PATH_ROOT = {
  root: { isRoot: true, path: ROOT, title: "Panel WhatsBotSm" },
  not_found: { path: path(ROOT, "404"), title: "Contactos" },
};

export const PATH_AUTH = {
  root: { path: ROOTS_AUTH, title: "Autenticación" },
  login: {
    path: path(ROOTS_AUTH, "/login"),
    title: "Inicio de Sesión",
  },
  verify: { path: path(ROOTS_AUTH, "/verify"), title: "Verificar el OTP" },
  // register: { path: path(ROOTS_AUTH, '/register'), title: 'Registro' },
  // registerUnprotected: path(ROOTS_AUTH, '/register-unprotected'),
  // resetPassword: path(ROOTS_AUTH, '/reset-password'),
  // verify: path(ROOTS_AUTH, '/verify')
};

export const PATH_DASHBOARD = {
  root: { isRoot: true, path: ROOTS_DASHBOARD, title: "MÉTRICAS" },
  metricas: {
    path: path(ROOTS_DASHBOARD, "/metricas"),
    title: "Mensajes R.",
    icon: IconBook2,
  },
  pedidos: {
    path: path(ROOTS_DASHBOARD, "/pedidos"),
    title: "Pedidos",
    icon: IconBook2,
  },
};

export const PATH_BOT = {
  root: { isRoot: true, path: ROOTS_BOT, title: "WhatsBotSm" },
  params: {
    path: path(ROOTS_BOT, "/configura/respuestas"),
    title: "Respuestas Bot",
    icon: ConfiguracionIcon,
  },
  g_calendar: {
    path: path(ROOTS_BOT, "/configura/auth/g-calendar"),
    title: "con Google",
    icon: IconCalendar,
  },
  configura: {
    path: path(ROOTS_BOT, "/cuenta"),
    title: "Cuenta",
    icon: PerfilIcon,
  },
  interactions: {
    path: path(ROOTS_BOT, "/interacciones/cuenta"),
    title: "Interacciones",
    icon: IconMessageChatbot,
  },
  usuarios: {
    path: path(ROOTS_BOT, "/usuarios"),
    title: "Usuarios",
    icon: PerfilIcon,
  },
};

export const PATH_PRODUCTOS = {
  root: { isRoot: true, path: ROOTS_PRODUCTOS, title: "PRODUCTOS" },
  consulta_categoria: {
    path: path(ROOTS_PRODUCTOS, "/categoria/consulta"),
    title: "Mermas",
    icon: IconTableShortcut,
  },
  categoria: {
    path: path(ROOTS_PRODUCTOS, "/categoria"),
    title: "Mermas",
    icon: IconTableShortcut,
  },
  consulta: {
    path: path(ROOTS_PRODUCTOS, "/consulta"),
    title: "Categoría Productos",
    icon: CatProductosIcon,
  },
  registro: { path: path(ROOTS_PRODUCTOS, "/"), title: "Productos", icon: ProductoIcon },
  consulta_mermas: {
    path: path(ROOTS_PRODUCTOS, "/merma/consulta"),
    title: "Mermas",
    icon: IconTableShortcut,
  },
  registro_mermas: {
    path: path(ROOTS_PRODUCTOS, "/merma"),
    title: "Mermas",
    icon: IconTableShortcut,
  },
  inventario: {
    path: path(ROOTS_PRODUCTOS, "/inventario/consulta"),
    title: "Consulta Inventario",
    icon: IconTableShortcut,
  },
  registroinv: {
    path: path(ROOTS_PRODUCTOS, "/inventario"),
    title: "Registro Inventario",
    icon: IconTableShortcut,
  },
};

export const PATH_COLABS = {
  root: { isRoot: true, path: ROOTS_COLABS, title: "COLABORADORES" },
  consulta: {
    path: path(ROOTS_COLABS, "/consulta"),
    title: "Consulta colaboradores",
    icon: CatProductosIcon,
  },
  registro: { path: path(ROOTS_COLABS, "/"), title: "Registra Colaborador", icon: ProductoIcon },
};

export const PATH_NOTIFICACION = {
  root: { isRoot: true, path: ROOTS_NOTIFICACION, title: "NOTIFICACIONES" },
  notificaciones: {
    path: path(ROOTS_NOTIFICACION, "/consulta"),
    title: "Notificaciones",
    icon: ProductoIcon,
  },
};

export const PATH_PAQUETE = {
  root: { isRoot: true, path: ROOTS_PAQUETE, title: "PAQUETES" },
  consultar: {
    path: path(ROOTS_PAQUETE, "/consulta"),
    title: "Consultar Paquetes",
    icon: PaqueteIcon,
  },
  registro: { path: path(ROOTS_PAQUETE, "/"), title: "Insertar Paquete", icon: PaqueteIcon },
  actualizar: {
    path: path(ROOTS_PAQUETE, "/actualizar"),
    title: "Actualizar Paquete",
    icon: PaqueteIcon,
  },
};

export const PATH_PEDIDO = {
  root: { isRoot: true, path: ROOTS_PEDIDO, title: "PEDIDOS" },
  consultar: {
    path: path(ROOTS_PEDIDO, "/consulta"),
    title: "Consultar Pedidos",
    icon: PedidosIcon,
  },
  registro: { path: path(ROOTS_PEDIDO, "/"), title: "Insertar Pedido", icon: PedidosIcon },
  actualizar: {
    path: path(ROOTS_PEDIDO, "/actualizar"),
    title: "Actualizar Pedido",
    icon: PedidosIcon,
  },

  cat_pedidos: {
    path: path(ROOTS_PEDIDO, "/categoria/pedido"),
    title: "Agregar Categoría Pedido",
    icon: PedidosIcon,
  },
  cat_consultar: {
    path: path(ROOTS_PEDIDO, "/categoria/pedido/consulta"),
    title: "Consultar Categoría Pedido",
    icon: PedidosIcon,
  },
  cat_actualizar: {
    path: path(ROOTS_PEDIDO, "/categoria/pedido/actualizar"),
    title: "Actualizar Categoría Pedido",
    icon: PedidosIcon,
  },
};

export const PATH_DESCUENTO = {
  root: { isRoot: true, path: ROOTS_DESCUENTO, title: "DESCUENTOS" },
  gestion: { path: path(ROOTS_DESCUENTO, "/consulta"), title: "Descuentos", icon: DescuentoIcon },
};

export const PATH_PROVEEDORES = {
  root: { isRoot: true, path: ROOTS_PROVEEDORES, title: "Proveedor" },
  gestion: {
    path: path(ROOTS_PROVEEDORES, "/proveedores"),
    title: "Proveedor",
    icon: ProveedorIcon,
  },
  // registro: { path: path(ROOTS_PROVEEDORES, "/registro"), title: "Proveedores", icon: ProveedorIcon },
  versolicitud: {
    path: path(ROOTS_PROVEEDORES, "/solicitud/provedores/consultar"),
    title: " Ver Solicitudes",
    icon: ProveedorIcon,
  },
  consulta: {
    path: path(ROOTS_PROVEEDORES, "/proveedores/consulta"),
    title: "ConsultaProv",
    icon: ProveedorIcon,
  },
  solicitud: {
    path: path(ROOTS_PROVEEDORES, "/solicitud/provedores"),
    title: "Registrar Solicitud Proveedor",
    icon: ProveedorIcon,
  }, // jonathan
};

export const PATH_ADMIN = {
  root: { isRoot: true, path: ROOTS_ADMIN, title: "Admin" },
  users: { path: path(ROOTS_ADMIN, "/usuario"), title: "Usuarios", icon: IconTableShortcut },
  perfiles: { path: path(ROOTS_ADMIN, "/perfil"), title: "Perfiles", icon: IconTableShortcut },
};

export const PATH_SUSCRIPCIONES = {
  root: { isRoot: true, path: ROOTS_SUSCRIPCIONES, title: "Suscricpiones" },
  suscripciones: {
    path: path(ROOTS_SUSCRIPCIONES, "/suscripciones"),
    title: "Suscripciones",
    icon: SuscripcionIcon,
  },
  pagos: { path: path(ROOTS_SUSCRIPCIONES, "/pagos"), title: "Pagos", icon: PagarIcon },
};

export const PATH_AGENDA = {
  root: { isRoot: true, path: ROOTS_AGENDA, title: "Agenda" },
  agenda: { path: path(ROOTS_AGENDA, "/"), title: "Agenda", icon: EventosIcon },
  personas: { path: path(ROOTS_AGENDA, "/personas"), title: "Personas", icon: PersonaIcon },
  tipos: {
    path: path(ROOTS_AGENDA, "/tipo/evento"),
    title: "Tipos de Evento",
    icon: TipoEventoIcon,
  },
  consulta_tipos: {
    path: path(ROOTS_AGENDA, "/tipo/evento/consulta"),
    title: "Consulta Tipos de Evento",
    icon: TipoEventoIcon,
  },
  eventos: { path: path(ROOTS_AGENDA, "/evento"), title: "Eventos", icon: EventosIcon },
  consulta_eventos: {
    path: path(ROOTS_AGENDA, "/evento/consulta"),
    title: "Consulta Eventos",
    icon: EventosIcon,
  },
  invitados: { path: path(ROOTS_AGENDA, "/invitado"), title: "Invitados", icon: EventosIcon },
  consulta_invitados: {
    path: path(ROOTS_AGENDA, "/invitado/consulta"),
    title: "Consulta Invitados",
    icon: EventosIcon,
  },
  direcciones: {
    path: path(ROOTS_AGENDA, "/direcciones"),
    title: "Direcciones",
    icon: DireccionesIcon,
  },
};
