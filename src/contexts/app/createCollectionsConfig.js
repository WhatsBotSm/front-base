import { appendFirestorePath, joinFirestorePath } from "@/utils/firestorePaths.js";

export const createCollectionsConfig = ({
  idbot,
  formatoMes,
  lote,
  pageSize,
  obtenerRangoSemana,
}) => ({
  categorias_prod: {
    title: "Categorías de Producto",
    collectionName: joinFirestorePath(`categorias_prod_${idbot}`),
    filters: [
      {
        field: "status",
        label: "Estatus",
        type: "select",
        options: ["Activo", "Inactivo"],
        operator: "==",
        value: "Activo",
        fsdb: true,
      },
    ],
    pageSize,
  },
  productos: {
    title: "Productos",
    collectionName: joinFirestorePath(`productos_bot_${idbot}`, "cat-:idCat", "lista-productos"),
    filters: [
      {
        field: "status_prod",
        label: "Estatus",
        type: "select",
        options: ["Activo", "Inactivo"],
        operator: "==",
        value: "Activo",
        fsdb: true,
      },
    ],
    pageSize,
    collectionNameDetalle: appendFirestorePath(":id_producto", "inventario"),
    sortDetalle: {
      field: "fecha_caducidad",
      order: "asc",
    },
    filtersDetalle: [
      {
        field: "id_producto",
        label: "Producto",
        operator: "==",
        value: "id_producto",
        fsdb: true,
      },
    ],
    pageSizeDetalle: pageSize,
  },
  inventario: {
    title: "Inventario",
    collectionName: joinFirestorePath(
      `productos_bot_${idbot}`,
      "cat-:idCat",
      "lista-productos",
      ":idProd",
      "inventario",
    ),
    filters: [
      {
        field: "cantidad_comprada",
        label: "Cantidad Comprada",
        type: "number",
        operator: ">",
        value: 0,
        fsdb: true,
      },
    ],
    filtersDetalle: [
      {
        field: "id_producto",
        label: "Producto",
        operator: "==",
        value: "id_producto",
        fsdb: true,
      },
    ],
    pageSizeDetalle: pageSize,
  },
  mermas: {
    title: "Merma de productos",
    collectionName: joinFirestorePath(`merma_bot_${idbot}`),
    filters: [
      {
        field: "razon",
        label: "Razón",
        type: "select",
        operator: "==",
        value: "Caducidad",
        options: ["Caducidad", "Defecto de fábrica", "Incidente", "Robo", "Devolución", "Otro"],
        fsdb: true,
      },
    ],
    pageSize,
    collectionNameDetalle: joinFirestorePath(`detalle_merma_${idbot}`),
    pageSizeDetalle: pageSize,
  },
  proveedor: {
    title: "Consultar proveedor",
    collectionName: joinFirestorePath(`proveedores_bot_${idbot}`),
    filters: [
      {
        field: "status",
        label: "Estatus",
        type: "select",
        options: ["Activo", "Inactivo"],
        operator: "==",
        value: "Activo",
        fsdb: true,
      },
    ],
    pageSize,
    sort: {
      field: "calificacion",
      order: "asc",
    },
  },
  solicitudes_prov: {
    title: "Consultar pedido a proveedores",
    collectionName: joinFirestorePath(`solicitud_proveedores_bot_${idbot}`),
    filters: [
      {
        field: "estatus_solicitud",
        label: "Estatus",
        type: "select",
        options: ["Pendiente", "Entregado", "Cancelado"],
        operator: "==",
        value: "Pendiente",
        fsdb: true,
      },
    ],
    pageSize,
    sort: {
      field: "fecha_solicitud",
      order: "desc",
    },
  },
  paquetes: {
    title: "Paquetes",
    collectionName: joinFirestorePath(`paquetes_prod_${idbot}`),
    filters: [
      {
        field: "status_paquete",
        label: "Estatus",
        type: "select",
        options: ["Activo", "Inactivo"],
        operator: "==",
        value: "Activo",
        fsdb: true,
      },
    ],
    pageSize,
    collectionNameDetalle: joinFirestorePath(`detalle_paquetes_${idbot}`),
    filtersDetalle: [
      { field: "paquete_id", label: "Paquete", operator: "==", value: "id_paquete", fsdb: true },
      { field: "status", label: "Estatus", operator: "==", value: "Activo", fsdb: true },
    ],
    pageSizeDetalle: pageSize,
  },
  tipos_pedido: {
    title: "Tipos de Pedido",
    collectionName: joinFirestorePath(`cat_tipos_pedido_${idbot}`),
    filters: [
      {
        field: "status",
        label: "status",
        type: "select",
        options: ["Activo", "Inactivo"],
        operator: "==",
        value: "Activo",
        fsdb: true,
      },
    ],
    pageSize,
  },
  pedidos: {
    title: "Pedidos",
    collectionName: joinFirestorePath(`pedidos_bot_${lote}_${idbot}`),
    filters: [
      {
        field: "status_pedido",
        label: "Estatus",
        type: "select",
        options: ["Aceptado", "Pendiente", "Procesado", "Cancelado"],
        operator: "==",
        value: "Pendiente",
        fsdb: true,
      },
    ],
    pageSize,
    collectionNameDetalle: joinFirestorePath(`detalle_pedidos_${lote}_${idbot}`),
    filtersDetalle: [
      { field: "id_pedido", label: "Pedido", operator: "==", value: "id_pedido", fsdb: true },
      {
        field: "status",
        label: "Estatus",
        operator: "in",
        value: ["Aceptado", "Pendiente"],
        fsdb: true,
      },
    ],
    pageSizeDetalle: pageSize,
  },
  colabs: {
    title: "Colaboradores",
    collectionName: joinFirestorePath(`colaboradores_${idbot}`),
    pageSize,
    collectionNameDetalle: joinFirestorePath(`colaboradores_${idbot}`),
    filtersDetalle: [
      {
        field: "id_colaborador",
        label: "Colaborador",
        operator: "==",
        value: "id_colaborador",
        fsdb: true,
      },
    ],
    pageSizeDetalle: pageSize,
  },
  descuentos: {
    title: "Descuentos",
    collectionName: joinFirestorePath(`cat_descuentos_${idbot}`),
    filters: [
      {
        field: "tipo_descuento",
        label: "Tipo de Descuento",
        type: "select",
        operator: "==",
        value: "Porcentaje",
        options: ["Porcentaje", "Unidad"],
        fsdb: true,
      },
    ],
    pageSize,
  },
  pagos: {
    title: "Pagos",
    collectionName: joinFirestorePath(`pagos_suscr_bot_${idbot}`),
    pageSize,
  },
  suscripciones: {
    title: "Suscripciones",
    collectionName: joinFirestorePath(`suscripciones_bot_${idbot}`),
    filters: [
      {
        field: "status_suscr",
        label: "Estatus",
        type: "select",
        options: ["Activa", "Inactiva"],
        operator: "==",
        value: "Activa",
        fsdb: true,
      },
    ],
    pageSize,
  },
  asesor: {
    title: "Asesores Bot",
    collectionName: joinFirestorePath(`asesores_bot_${idbot}`),
    filters: [
      {
        field: "estado",
        label: "Estado",
        type: "select",
        options: ["Disponible", "Ocupado", "Pausa", "Offline"],
        operator: "==",
        value: "Disponible",
        fsdb: true,
      },
    ],
    pageSize,
  },
  solicitudes_asesor: {
    title: "Solicitudes de Asesor",
    collectionName: joinFirestorePath(`solicitudes_asesor_${idbot}`, formatoMes, "solicitudes"),
    filters: [
      {
        field: "estado",
        label: "Estado",
        type: "select",
        options: ["enProceso", "enEspera", "Enviado", "Cancelado", "Cerrada"],
        operator: "==",
        value: "enProceso",
        fsdb: true,
      },
    ],
    pageSize,
  },
  tipos_evento: {
    title: "Tipos de Evento",
    collectionName: joinFirestorePath(`agenda_tipo_evento_${idbot}`),
    pageSize,
  },
  direcciones_envio: {
    title: "Direcciones de envio",
    collectionName: joinFirestorePath(`agenda_direcciones_${idbot}`),
    pageSize,
  },
  eventos: {
    title: "Eventos",
    collectionName: joinFirestorePath(`agenda_eventos_${idbot}`),
    filters: [
      {
        field: "status",
        label: "Estatus",
        type: "select",
        options: ["Pendiente", "Confirmado", "En Proceso", "Completado", "Cancelado"],
        operator: "==",
        value: "Pendiente",
        fsdb: true,
      },
    ],
    collectionNameDetalle: joinFirestorePath(`invitados_${idbot}_evento_:id_evento`),
    filtersDetalle: [
      {
        field: "estatus",
        operator: "==",
        value: "invitado",
        fsdb: true,
      },
    ],
    pageSize,
    pageSizeDetalle: pageSize,
  },
  interacciones_mes: {
    title: `Interacciones ${formatoMes}`,
    collectionName: joinFirestorePath(`RESUMEN_INT_BOT_${idbot}`, formatoMes, "cuentas"),
    sort: {
      field: "numInteracciones",
      order: "desc",
    },
    pageSize,
    pageSizeDetalle: pageSize,
  },
  interacciones_flujo: {
    title: "Interacciones por flujo",
    collectionName: joinFirestorePath(`RESUMEN_HIS_BOT_${idbot}`, ":mes", ":dia"),
    sort: {
      field: "time",
      order: "desc",
    },
    pageSize,
    pageSizeDetalle: pageSize,
  },
  interacciones_hora: {
    title: "Interacciones por hora",
    collectionName: joinFirestorePath(`RESUMEN_HIS_BOT_${idbot}`, ":mes", ":dia"),
    sort: {
      field: "numInteracciones",
      order: "desc",
    },
    pageSize,
    pageSizeDetalle: pageSize,
  },
  interacciones_sem: {
    title: "Dias Semana",
    collectionName: joinFirestorePath(`RESUMEN_HIS_BOT_${idbot}`, formatoMes, "ResumenDia"),
    filters: [
      {
        field: "time",
        label: "Fecha Inicio",
        operator: ">=",
        value: obtenerRangoSemana().inicio,
        fsdb: true,
      },
    ],
    sort: {
      field: "time",
      order: "asc",
    },
    pageSize,
    pageSizeDetalle: pageSize,
  },
  cat_userbot: {
    title: "Usuarios Bot",
    collectionName: joinFirestorePath(`cat_userbot_${idbot}`),
    filters: [
      {
        field: "is_active",
        label: "Activo",
        type: "select",
        options: [1, 0],
        operator: "==",
        value: 1,
        fsdb: true,
      },
    ],
  },
  perfil_access_view: {
    title: "Permisos de Perfil",
    collectionName: joinFirestorePath(`perfil_access_${idbot}`, "perfil_:perfil", "view"),
    collectionNameDetalle: appendFirestorePath(":view", "permisos"),
  },
  perfil_access: {
    title: "Perfil de Acceso",
    collectionName: joinFirestorePath(`perfil_access_${idbot}`),
  },
  acces_userbot: {
    title: "Permisos de Usuarios Bot",
    collectionName: joinFirestorePath(
      `perfil_access_${idbot}`,
      "perfil_:perfil",
      "view",
      ":routeView",
      "permisos",
    ),
    filters: [
      {
        field: "is_active",
        label: "Activo",
        type: "select",
        options: [true, false],
        operator: "==",
        value: true,
        fsdb: true,
      },
    ],
  },
});
