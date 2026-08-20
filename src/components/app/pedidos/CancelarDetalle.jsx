import * as Yup from "yup"; // Importa Yup para la validación de formularios (aunque en este componente no se usa)
import { useSnackbar } from "notistack"; // Hook para mostrar notificaciones
import React from "react"; // Importa React
import { Formik, Form } from "formik"; // Importa Formik para manejar formularios
import { usePedido } from "@/contexts/PedidoContext.jsx"; // Contexto para manejar pedidos
import { useApp } from "@/contexts/AppContext.jsx"; // Contexto para manejar la app y el token
import { useDetallePedido } from "@/contexts/PedidoDetalleContext.jsx"; // Contexto para manejar detalles de pedidos
import { Button, Box, Grid, Card, Stack, Typography, IconButton } from "@mui/material"; // Componentes de Material UI
import { styled } from "@mui/material/styles";
import { red } from "@mui/material/colors"; // Color rojo para los estilos
// Define un botón estilizado con el color blanco para el texto
import CancelarIcon from "@/assets/iconos/cancelar.jsx";

const StyledButton = styled(IconButton)(({ theme }) => ({
  color: "white",
  // backgroundColor: theme.palette.primary.main,
  "&:hover": {
    // backgroundColor: theme.palette.primary.dark,
  },
  width: 100,
  height: 50,
  borderRadius: "20px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: 0,
}));

/**
 * Componente para cancelar un detalle de pedido.
 * @param {Object} props - Props del componente.
 * @param {Object} props.pedido - Objeto que contiene la información del pedido a cancelar.
 * @param {Function} props.onClose - Función que se llama al cerrar el diálogo.
 */
export default function CancelarDetallePed({ pedido, onClose }) {
  const { enqueueSnackbar } = useSnackbar(); // Hook para mostrar notificaciones
  const { actdetallePedidoCancelar } = useDetallePedido(); // Función para cancelar el detalle del pedido
  const { App, token } = useApp(); // Información de la app y token de autenticación

  // Valores iniciales para el formulario, basados en el pedido recibido
  const initialValues = {
    id_pedido: pedido?.id_pedido || "", // ID del pedido
    id_detalle_pedido: pedido?.id_detalle_pedido || "", // ID del detalle del pedido
    status: pedido?.status || "", // Estado del pedido
  };

  // Función que maneja el envío del formulario
  const handleSubmit = async (pedido, { setSubmitting }) => {
    try {
      const { id_pedido, id_detalle_pedido } = pedido; // Extrae los IDs del pedido

      // onUpdate(pedido); // Llama a la función onUpdate para actualizar el estado
      await actdetallePedidoCancelar(token, id_pedido, id_detalle_pedido, pedido); // Cancela el detalle del pedido
      enqueueSnackbar("Se canceló el detalle de pedido correctamente.", { variant: "success" }); // Muestra una notificación de éxito
      onClose(); // Llama a la función onClose para cerrar el diálogo
    } catch (error) {
      enqueueSnackbar(`Error al cancelar el detalle del pedido: ${error.message}`, {
        variant: "error",
      }); // Muestra una notificación de error
    } finally {
      setSubmitting(false); // Finaliza el estado de envío
    }
  };

  return (
    <Formik
      initialValues={initialValues} // Valores iniciales del formulario
      onSubmit={handleSubmit} // Función de envío del formulario
      enableReinitialize // Permite reinicializar el formulario si los valores iniciales cambian
    >
      {({ handleSubmit, isSubmitting }) => (
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <StyledButton
                type="submit" // Define el botón como tipo submit
                variant="contained" // Variante del botón
              >
                <CancelarIcon width="48" height="48" />
              </StyledButton>
            </Box>
          </Grid>
        </Form>
      )}
    </Formik>
  );
}
