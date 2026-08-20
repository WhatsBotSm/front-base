import React from "react";
import Formulario from "./FormularioDescuentos/Formulario.jsx";

export default function PanelEditarDescuento({ descuento, onClose }) {
  return (
    // Se dirige a la funcion del formulario, como es de edicion se manda la propiedad de "isEditing = true" por lo que las caracteristicas
    // que se usaran en el formulario son todas para editar un registro
    // descuento es el registro que vamos a editar
    <Formulario descuento={descuento} onClose={onClose} isEditing={true} />
  );
}
