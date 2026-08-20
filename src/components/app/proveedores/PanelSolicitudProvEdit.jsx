import React from "react";
import { Box, Grid, TextField, Button, Typography } from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import dayjs from "dayjs";
import { useApp } from "@/contexts/AppContext.jsx";
import { useProveedor } from "@/contexts/ProveedorContext.jsx";
import { useSnackbar } from "notistack";

const PanelSolicitudProvEdit = ({ pedido, onClose }) => {
  const { App, token } = useApp();
  const { updateSolicitudProv } = useProveedor(); // contexto
  const { enqueueSnackbar } = useSnackbar();

  const PedidoSchema = Yup.object().shape({
    cantidad: Yup.number().min(1).required("Cantidad obligatoria"),
    precio_unitario: Yup.number().min(0).required("Precio unitario obligatorio"),
    estatus_solicitud: Yup.string().required("Estatus obligatorio"),
    fecha_estimada_entrega: Yup.date()
      .required("Fecha estimada obligatoria")
      .min(pedido.fecha_solicitud, "No puede ser anterior a la solicitud"),
  });

  const formik = useFormik({
    initialValues: {
      cantidad: pedido.cantidad || 0,
      precio_unitario: pedido.precio_unitario || 0,
      estatus_solicitud: pedido.estatus_solicitud || "",
      fecha_estimada_entrega: dayjs(pedido.fecha_estimada_entrega).format("YYYY-MM-DD"),
    },
    validationSchema: PedidoSchema,
    onSubmit: async (values) => {
      try {
        const actualizado = {
          ...pedido,
          cantidad: Number(values.cantidad),
          precio_unitario: Number(values.precio_unitario),
          precio_compra: Number(values.cantidad) * Number(values.precio_unitario),
          estatus_solicitud: values.estatus_solicitud,
          fecha_estimada_entrega: values.fecha_estimada_entrega,
        };

        await updateSolicitudProv(token, actualizado);
        enqueueSnackbar("Pedido actualizado correctamente", { variant: "success" });
        onClose();
      } catch (error) {
        console.error("Error al actualizar el pedido:", error);
        enqueueSnackbar("Error al actualizar el pedido", { variant: "error" });
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps } = formik;

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" mb={2}>
        Editar Pedido a Proveedor
      </Typography>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Cantidad"
              type="number"
              {...getFieldProps("cantidad")}
              error={Boolean(touched.cantidad && errors.cantidad)}
              helperText={touched.cantidad && errors.cantidad}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Precio Unitario"
              type="number"
              {...getFieldProps("precio_unitario")}
              error={Boolean(touched.precio_unitario && errors.precio_unitario)}
              helperText={touched.precio_unitario && errors.precio_unitario}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Fecha estimada de entrega"
              type="date"
              InputLabelProps={{ shrink: true }}
              {...getFieldProps("fecha_estimada_entrega")}
              error={Boolean(touched.fecha_estimada_entrega && errors.fecha_estimada_entrega)}
              helperText={touched.fecha_estimada_entrega && errors.fecha_estimada_entrega}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              select
              fullWidth
              label="Estatus"
              SelectProps={{ native: true }}
              {...getFieldProps("estatus_solicitud")}
              error={Boolean(touched.estatus_solicitud && errors.estatus_solicitud)}
              helperText={touched.estatus_solicitud && errors.estatus_solicitud}
            >
              <option value="">Seleccione un estatus</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Entregado">Entregado</option>
              <option value="Cancelado">Cancelado</option>
            </TextField>
          </Grid>
          <Grid item xs={12} sx={{ textAlign: "right" }}>
            <Button onClick={onClose} sx={{ mr: 2 }}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained">
              Guardar
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default PanelSolicitudProvEdit;
