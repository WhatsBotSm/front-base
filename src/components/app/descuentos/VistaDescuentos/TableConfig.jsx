import ActualizarIcon from "@/assets/iconos/actualizar";

// Se definen los filtros que tendra nuestra vista y se manda uno por defecto a firebase con la propiedad fsdb
export const initialFilters = [
  // { field: 'fecha_inicio', label: 'Fecha Inicio', type: "date-group", operator: '>=', value: '' },
  // { field: 'fecha_fin', label: 'Fecha Fin', type: "date-group", operator: '<=', value: '' },
  {
    field: "tipo_descuento",
    label: "Tipo de Descuento",
    type: "select",
    operator: "==",
    value: "Porcentaje",
    options: ["Porcentaje", "Unidad"],
    fsdb: true,
  },
];

// El filtro que tendran los detalles de los registros, en este caso para "asociarlos" por id
export const initialFiltersDet = [
  { field: "id_descuento", label: "Descuento", operator: "==", value: "id_descuento", fsdb: true },
];

// Se establecen las columnas principales que tendra la vista
export const getColumns = (handleEditar) => [
  { name: "nombre", label: "Nombre" },
  { name: "codigo", label: "Código" },
  { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
];

// Se establecen las columnas que tendran los detalles al hacer el collapse
export const columnsDet = [
  { name: "descripcion", label: "Descripción" },
  { name: "tipo_descuento", label: "Tipo" },
  { name: "valor", label: "Valor" },
  { name: "fecha_inicio", label: "Fecha Inicio" },
  { name: "fecha_fin", label: "Fecha Fin" },
];
