import React from "react";
import Formulario from "./FormularioDescuentos/Formulario.jsx";

export default function PanelRegistrarDescuento() {
  return (
    // Se dirige a la funcion del formulario, como es registro se manda la propiedad de "isEditing = false" por lo que las caracteristicas
    // que se usaran en el formulario son todas para un nuevo registro
    <Formulario isEditing={false} />
  );
}
