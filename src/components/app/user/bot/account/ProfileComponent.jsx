import React, { useEffect, useState, useRef } from "react";
import { useFormik } from "formik";
import { Box, TextField, Typography, Button, useTheme, useMediaQuery } from "@mui/material";
import { getPersona, updatePersona } from "@/servicios/api/persona";
import { useApp } from "@/contexts/AppContext";
import EditIcon from "@mui/icons-material/Edit";
import IconButton from "@mui/material/IconButton";
import SaveAltIcon from "@mui/icons-material/SaveAlt";

export default function ProfileComponent() {
  const [persona, setPersona] = useState();
  const { App, token } = useApp();
  const [editingField, setEditingField] = useState(null); // Estado para controlar el campo en edición
  const [isBlinking, setIsBlinking] = useState(false);

  // Referencias para los campos
  const nombreRef = useRef(null);
  const amaternoRef = useRef(null);
  const apaternoRef = useRef(null);
  const correoRef = useRef(null);
  const phoneRef = useRef(null);
  const actualizadoRef = useRef(null);
  const statusRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  //funcion para el formato de la fecha para leer dia mes y año
  const formatFecha = (fecha) => {
    if (!fecha) return "N/A";
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  useEffect(() => {
    if (App && token && !persona) {
      const configbot = App?.configbot || {};
      let phone = configbot.phone;
      const fetch = async () => {
        const [personaData] = await getPersona({ token, phone });
        setPersona(personaData);
      };
      fetch();
    }
  }, [token, persona]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_persona: persona?.id_persona || "",
      status: persona?.status || "",
      nombre: persona?.nombre || "No disponible",
      amaterno: persona?.amaterno || "No disponible",
      apaterno: persona?.apaterno || "No disponible",
      correo: persona?.correo || "No disponible",
      phone: persona?.phone || "No disponible",
      actualizado: formatFecha(persona?.actualizado) || "",
    },
    onSubmit: async (values, { setErrors }) => {
      try {
        const updatedPersona = {
          datos: {
            id_persona: parseInt(values.id_persona),
            nombre: values.nombre,
            apaterno: values.apaterno,
            amaterno: values.amaterno,
            status: values.status ? true : false,
            // phone: App.username,
            phone: `${521}${App.username}`,
            correo: values.correo,
          },
        };
        await updatePersona({ persona: updatedPersona, token });
        setEditingField(null);
      } catch (error) {
        console.error("Error en la solicitud:", error); // Imprime el error
        setErrors({ general: error.message });
      }
    },
  });

  const { errors, touched, isSubmitting, handleSubmit, setValues, getFieldProps } = formik;

  //rditar
  const handleEditar = (field, ref) => {
    setEditingField(field); // Editar
    setIsBlinking(true); // Activa el parpadeo
    // Desactivar el parpadeo después de un tiempo
    if (ref && ref.current) {
      ref.current.focus();
    }
    // Detener el parpadeo
    setTimeout(() => {
      setIsBlinking(false);
    }, 1600);
  };

  //guarddar
  const handleGuardar = () => {
    formik.handleSubmit(); // Guardar cambios
    setEditingField(null);
  };

  //estilos opara los textfield

  const textFieldStyles = (field) => ({
    marginRight: 2,
    animation: isBlinking && editingField === field ? "blink-animation 1.5s ease-in-out 5" : "none", // 3 repeticiones
    "@keyframes blink-animation": {
      "100%": { borderColor: "#040504" }, // Azul en el 50%
    },
    "& .MuiOutlinedInput-root": {
      "&.Mui-focused fieldset": {
        borderColor: isBlinking && editingField === field ? "#040504" : "",
      },
    },
  });
  return (
    <Box
      sx={{
        padding: isMobile ? 1 : 2,
        flexDirection: isMobile ? "column" : "column",
        alignItems: isMobile ? "stretch" : "center",
      }}
    >
      <Typography
        variant={isMobile ? "h6" : "h2"}
        sx={{ marginBottom: 2, textAlign: isMobile ? "left" : "center" }}
      >
        Datos del Usuario
      </Typography>

      <form onSubmit={formik.handleSubmit}>
        <Box
          sx={{
            display: "flex",
            transform: isMobile ? "translateX(0)" : "translateX(-220px)",
            alignItems: "center",
            marginBottom: 2,
            flexDirection: isMobile ? "row" : "row",
            gap: isMobile ? 1 : 0,
            justifyContent: isMobile ? "flex-start" : "flex-end",
          }}
        >
          <TextField
            sx={{ ...textFieldStyles("nombre"), width: isMobile ? "180px" : "50%" }}
            label="Nombre"
            {...formik.getFieldProps("nombre")}
            inputRef={nombreRef} // Asignar referencia al TextField
            InputProps={{
              readOnly: editingField !== "nombre", // Desactivar campo si no está en edición
            }}
            //blinking es estilo js para parpadeo
            className={isBlinking && editingField === "nombre" ? "blinking" : ""}
            error={Boolean(touched.nombre && errors.nombre)}
            helperText={touched.nombre && errors.nombre}
            fullWidth={!isMobile}
          />
          <IconButton
            onClick={() =>
              editingField === "nombre" ? handleGuardar() : handleEditar("nombre", nombreRef)
            }
          >
            {editingField === "nombre" ? <SaveAltIcon /> : <EditIcon />}
          </IconButton>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: isMobile ? "stretch" : "space-between",
            gap: isMobile ? 2 : 0,
            marginBottom: 2,
            flexDirection: isMobile ? "column" : "row",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", width: "60%" }}>
            <TextField
              sx={textFieldStyles("apaterno")}
              label="Apellido Paterno"
              inputRef={apaternoRef}
              inputProps={{ readOnly: editingField !== "apaterno" }}
              className={isBlinking && editingField === "apaterno" ? "blinking" : ""}
              {...formik.getFieldProps("apaterno")}
              error={Boolean(touched.apaterno && errors.apaterno)}
              helperText={touched.apaterno && errors.apaterno}
              fullWidth
            />
            <IconButton
              onClick={() =>
                editingField === "apaterno"
                  ? handleGuardar()
                  : handleEditar("apaterno", apaternoRef)
              }
            >
              {editingField === "apaterno" ? <SaveAltIcon /> : <EditIcon />}
            </IconButton>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", width: "60%" }}>
            <TextField
              sx={{ ...textFieldStyles("amaterno"), width: isMobile ? "180px" : "100%" }}
              label="Apellido Materno"
              inputRef={amaternoRef}
              inputProps={{ readOnly: editingField !== "amaterno" }}
              className={isBlinking && editingField === "amaterno" ? "blinking" : ""}
              {...formik.getFieldProps("amaterno")}
              error={Boolean(touched.amaterno && errors.amaterno)}
              helperText={touched.amaterno && errors.amaterno}
              fullWidth
            />
            <IconButton
              onClick={() =>
                editingField === "amaterno"
                  ? handleGuardar()
                  : handleEditar("amaterno", amaternoRef)
              }
            >
              {editingField === "amaterno" ? <SaveAltIcon /> : <EditIcon />}
            </IconButton>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: isMobile ? "" : "space-between",
            marginBottom: 2,
            flexDirection: isMobile ? "column" : "row",
            gap: isMobile ? 2 : 0,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", width: "60%" }}>
            <TextField
              sx={textFieldStyles("correo")}
              label="Correo"
              inputRef={correoRef}
              inputProps={{ readOnly: editingField !== "correo" }}
              className={isBlinking && editingField === "correo" ? "blinking" : ""}
              {...formik.getFieldProps("correo")}
              error={Boolean(touched.correo && errors.correo)}
              helperText={touched.correo && errors.correo}
              fullWidth
            />
            <IconButton
              onClick={() =>
                editingField === "correo" ? handleGuardar() : handleEditar("correo", correoRef)
              }
            >
              {editingField === "correo" ? <SaveAltIcon /> : <EditIcon />}
            </IconButton>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", width: "60%" }}>
            <TextField
              sx={textFieldStyles("phone")}
              label="Teléfono"
              inputRef={phoneRef}
              inputProps={{ readOnly: editingField !== "phone" }}
              className={isBlinking && editingField === "phone" ? "blinking" : ""}
              {...formik.getFieldProps("phone")}
              error={Boolean(touched.phone && errors.phone)}
              helperText={touched.phone && errors.phone}
              fullWidth
            />
            <IconButton
              onClick={() =>
                editingField === "phone" ? handleGuardar() : handleEditar("phone", phoneRef)
              }
            >
              {editingField === "phone" ? <SaveAltIcon /> : <EditIcon />}
            </IconButton>
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            marginBottom: 2,
            transform: isMobile ? "translateX(0)" : "translateX(210px)",
          }}
        >
          <TextField
            sx={{ ...textFieldStyles("actualizado"), width: isMobile ? "180px" : "50%" }}
            inputRef={actualizadoRef}
            inputProps={{ readOnly: editingField !== "actualizado" }}
            className={isBlinking && editingField === "actualizado" ? "blinking" : ""}
            label="fecha de ultima actualización"
            {...formik.getFieldProps("actualizado")}
            error={Boolean(touched.actualizado && errors.actualizado)}
            helperText={touched.actualizado && errors.actualizado}
            fullWidth={!isMobile}
          />
          <IconButton
            onClick={() =>
              editingField === "actualizado"
                ? handleGuardar()
                : handleEditar("actualizado", actualizadoRef)
            }
          >
            {editingField === "actualizado" ? <SaveAltIcon /> : <EditIcon />}
          </IconButton>
        </Box>
      </form>
    </Box>
  );
}
