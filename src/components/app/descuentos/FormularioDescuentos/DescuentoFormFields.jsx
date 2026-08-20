import React from "react";
import { TextField, Stack, InputAdornment } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { tipo } from "./Utils";

export default function DescuentoFormFields({ formik, handleValueChange }) {
  // Se definen los campos o inputs que tendra el formulario, en este caso son los mismos para editar o para registrar
  const { values, errors, touched, getFieldProps, setFieldValue } = formik;

  return (
    <>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
        <TextField
          fullWidth
          label="* Nombre del Descuento"
          {...getFieldProps("nombre")}
          inputProps={{ maxLength: 30 }}
          error={Boolean(touched.nombre && errors.nombre)}
          helperText={touched.nombre && errors.nombre}
        />
        <TextField
          fullWidth
          label="Código"
          {...getFieldProps("codigo")}
          inputProps={{ maxLength: 10 }}
          error={Boolean(touched.codigo && errors.codigo)}
          helperText={touched.codigo && errors.codigo}
        />
      </Stack>
      <TextField
        fullWidth
        label="* Descripción"
        multiline
        rows={4}
        {...getFieldProps("descripcion")}
        inputProps={{ maxLength: 200 }}
        error={Boolean(touched.descripcion && errors.descripcion)}
        helperText={touched.descripcion && errors.descripcion}
      />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
        <TextField
          select
          fullWidth
          label="* Tipo de Descuento"
          SelectProps={{
            native: true,
          }}
          {...getFieldProps("tipo_descuento")}
          error={Boolean(touched.tipo_descuento && errors.tipo_descuento)}
          helperText={touched.tipo_descuento && errors.tipo_descuento}
        >
          <option value="" />
          {tipo.map((option) => (
            <option key={option.code} value={option.code}>
              {option.label}
            </option>
          ))}
        </TextField>
        <TextField
          fullWidth
          label="* Valor"
          value={values.valor}
          onChange={handleValueChange}
          onBlur={formik.handleBlur}
          name="valor"
          error={Boolean(touched.valor && (errors.valor || errors.valorNumerico))}
          helperText={(touched.valor && (errors.valor || errors.valorNumerico)) || ""}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                {values.tipo_descuento === "Porcentaje"
                  ? "%"
                  : values.tipo_descuento === "Unidad"
                    ? "$"
                    : ""}
              </InputAdornment>
            ),
          }}
        />
      </Stack>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
        <DatePicker
          label="* Fecha de Inicio"
          value={values.fecha_inicio}
          onChange={(date) => setFieldValue("fecha_inicio", date)}
          maxDate={values.fecha_fin || undefined}
          slotProps={{
            textField: {
              fullWidth: true,
              error: Boolean(touched.fecha_inicio && errors.fecha_inicio),
              helperText: touched.fecha_inicio && errors.fecha_inicio,
            },
          }}
        />
        <DatePicker
          label="* Fecha de Fin"
          value={values.fecha_fin}
          onChange={(date) => setFieldValue("fecha_fin", date)}
          minDate={values.fecha_inicio || undefined}
          slotProps={{
            textField: {
              fullWidth: true,
              error: Boolean(touched.fecha_fin && errors.fecha_fin),
              helperText: touched.fecha_fin && errors.fecha_fin,
            },
          }}
        />
      </Stack>
    </>
  );
}
