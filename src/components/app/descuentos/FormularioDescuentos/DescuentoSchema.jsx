import * as Yup from "yup";

// Esquema y validaciones del yup
export const DescuentoSchema = Yup.object().shape({
  nombre: Yup.string().required("El nombre del descuento es necesario"),
  descripcion: Yup.string().required("La descripción es necesaria"),
  tipo_descuento: Yup.string().required("El tipo de descuento es necesario"),
  valor: Yup.string().required("El valor es necesario"),
  valorNumerico: Yup.number()
    .required("El valor es necesario")
    .positive("El valor debe ser un número válido mayor que cero"),
  fecha_inicio: Yup.date().required("La fecha de inicio es necesaria").nullable(),
  fecha_fin: Yup.date()
    .required("La fecha de fin es necesaria")
    .nullable()
    .min(Yup.ref("fecha_inicio"), "La fecha de fin no puede ser anterior a la fecha de inicio"),
  codigo: Yup.string(),
});
