// Formatea numeros con comas (,)
export const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// Formatea numeros quitando las comas
export const parseNumber = (str) => {
  return parseFloat(str.replace(/,/g, "")) || 0;
};

// Define los tipos de descuento en el formulario
export const tipo = [
  { code: "Porcentaje", label: "Porcentaje" },
  { code: "Unidad", label: "Unidad" },
];
