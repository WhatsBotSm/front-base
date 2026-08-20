import { useState } from "react";
import { Box, TextField, Typography } from "@mui/material";

/**
 * Componente reutilizable para un campo de texto con contador de caracteres
 *
 * @param {Object} props - Propiedades del componente
 * @param {string} props.id - ID del campo
 * @param {string} props.label - Etiqueta del campo
 * @param {number} props.maxLength - Longitud máxima permitida
 * @param {boolean} props.multiline - Si el campo debe ser multilinea
 * @param {number} props.rows - Número de filas (para campos multilinea)
 * @param {Function} props.onChange - Función a ejecutar cuando cambia el valor
 * @param {Object} props.formik - Instancia de formik
 * @param {string} props.name - Nombre del campo en formik
 * @param {Object} props.error - Error de validación
 * @param {string} props.helperText - Texto de ayuda
 * @param {Object} props.extraProps - Propiedades adicionales para el TextField
 */
export default function TextFieldWithCounter({
  id,
  label,
  maxLength,
  multiline = false,
  rows = 4,
  formik,
  name,
  error,
  helperText,
  extraProps = {},
}) {
  // Estado para el contador de caracteres
  const [charCount, setCharCount] = useState(formik.values[name] ? formik.values[name].length : 0);

  // Manejador de cambios
  const handleChange = (e) => {
    const value = e.target.value;
    setCharCount(value.length);
    formik.handleChange(e);
  };

  return (
    <Box sx={{ width: "100%" }}>
      <TextField
        id={id}
        fullWidth
        label={label}
        multiline={multiline}
        rows={rows}
        name={name}
        value={formik.values[name]}
        onChange={handleChange}
        onBlur={formik.handleBlur}
        error={error}
        helperText={helperText}
        inputProps={{ maxLength }}
        {...extraProps}
      />
      <Typography
        variant="caption"
        align="right"
        sx={{
          display: "block",
          mt: 0.5,
          color: charCount >= maxLength ? "error.main" : "text.secondary",
        }}
      >
        {charCount}/{maxLength} caracteres
      </Typography>
    </Box>
  );
}
