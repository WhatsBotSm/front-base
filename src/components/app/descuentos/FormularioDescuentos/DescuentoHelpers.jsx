// descuentoHelpers.js
import dayjs from "dayjs";
import { formatNumber } from "./Utils";

// Obtiene los valores iniciales que se estableceran en el formulario
export const getInitialValues = (descuento, isEditing) => {
  // Si es un formulario se edicion los campos se llenan con lo que llega del registro seleccionado
  if (isEditing) {
    return {
      nombre: descuento?.nombre || "",
      descripcion: descuento?.descripcion || "",
      tipo_descuento: descuento?.tipo_descuento || "",
      valor: formatNumber(descuento?.valor || ""),
      valorNumerico: descuento?.valor || 0,
      fecha_inicio: descuento?.fecha_inicio ? dayjs(descuento.fecha_inicio) : null,
      fecha_fin: descuento?.fecha_fin ? dayjs(descuento.fecha_fin) : null,
      codigo: descuento?.codigo || "",
    };
  }
  // Si es un formulario de registro los campos se dejan vacíos
  return {
    nombre: "",
    descripcion: "",
    tipo_descuento: "",
    valor: "",
    valorNumerico: 0,
    fecha_inicio: null,
    fecha_fin: null,
    codigo: "",
  };
};

// Se crea el payload, los datos que vamos a mandar al backend
export const createPayload = (values, id_admin_bot, isEditing) => {
  // El payload base que usan tanto registro como edicion
  const basePayload = {
    nombre: values.nombre,
    descripcion: values.descripcion,
    tipo_descuento: values.tipo_descuento,
    valor: values.valorNumerico,
    fecha_inicio: values.fecha_inicio ? dayjs(values.fecha_inicio).format("YYYY-MM-DD") : null,
    fecha_fin: values.fecha_fin ? dayjs(values.fecha_fin).format("YYYY-MM-DD") : null,
    codigo: values.codigo,
  };

  // Si es edicion se agregan estos campos
  if (isEditing) {
    return {
      ...basePayload,
      id_client_admin_bot: id_admin_bot,
      idbot_control: id_admin_bot.toString(),
    };
  }

  // Si es registro se agregan estos campos
  return {
    ...basePayload,
    id_client_admin_bot: id_admin_bot,
  };
};
