export const ScrollBarStyle = (theme) => ({
  "::-webkit-scrollbar": {
    width: "6px",
    height: "6px", // Añade altura para scrollbars horizontales
  },
  "::-webkit-scrollbar-track": {
    background: theme.palette.grey[200], // Cambia a un gris más claro para mejor contraste
    borderRadius: "30px", // Corrige "30x" a "30px"
    boxShadow: "inset 0 0 5px rgba(0, 0, 0, 0.1)", // Sombra interna para mayor profundidad
  },
  "::-webkit-scrollbar-thumb": {
    background: `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.dark})`,
    borderRadius: "30px", // Ajusta el border-radius para un aspecto más suave
    boxShadow: "0 1px 5px rgba(0, 0, 0, 0.2)", // Sombra más pronunciada
    transition: "background 0.2s ease, transform 0.2s ease", // Añade una transición para el hover
  },
  "::-webkit-scrollbar-thumb:hover": {
    background: theme.palette.primary.main,
    transform: "scale(1.1)", // Efecto de escala al pasar el mouse
  },
  "::-webkit-scrollbar-thumb:active": {
    background: theme.palette.primary.dark,
    transform: "scale(0.95)", // Efecto de escala al hacer clic
  },
  html: {
    scrollbarWidth: "thin",
    scrollbarColor: `${theme.palette.divider} ${theme.palette.grey[200]}`, // Asegúrate de que coincidan
  },
});
