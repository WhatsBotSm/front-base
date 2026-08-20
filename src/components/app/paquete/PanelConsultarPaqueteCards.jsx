import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogContent,
  Grid,
  Stack,
  Paper,
  Tooltip,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useSnackbar } from "notistack";
import { IconEdit, IconSearch } from "@tabler/icons";
import { Form, FormikProvider, useFormik } from "formik";
import * as Yup from "yup";
import { usePaquete } from "@/contexts/PaqueteContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import InsertarPaquete from "../detalle_paquete/InsertarDetaPaquete.jsx";
import ConsultarDetPaquete from "../detalle_paquete/ConsultarDetaPaquete.jsx";

const cardStyle = {
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  alignItems: "center",
  boxShadow: 3,
};

const StyledButton = styled(Button)(({ theme }) => ({
  color: "white",
  alignSelf: "center",
}));

const UpdatePackageSchema = Yup.object().shape({
  id_paquete: Yup.string().required("ID del Paquete es necesario"),
  status_paquete: Yup.string().required("Estado del Paquete es necesario"),
  nombre_paquete: Yup.string().required("Nombre del Paquete es necesario"),
  descripcion_paquete: Yup.string().required("Descripción del Paquete es necesario"),
  descuento_id: Yup.number()
    .typeError("Debe ser un número")
    .required("ID Descuento es necesario")
    .min(0, "Debe ser un número positivo o cero")
    .integer("Debe ser un número entero"),
});

export default function ConsultarPaquete() {
  const { App, token } = useApp();
  const { getAllPaquete, listaPaquete, actPaquete, saveDetPaquete } = usePaquete();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedDesc, setExpandedDesc] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogDet, setOpenDialogDet] = useState(false);
  const [openProductDialog, setOpenProductDialog] = useState(false);
  const [selectedPaquete, setSelectedPaquete] = useState(null);
  const [selectedDetalle, setSelectedDetalle] = useState(null);
  const [productFormValues, setProductFormValues] = useState({
    id_paquete: "",
    id_producto: "",
    cantid_prod: "",
  });
  const { enqueueSnackbar } = useSnackbar();
  const [intentos, setIntentos] = useState(0);

  useEffect(() => {
    try {
      console.log("intentos", intentos);
      if (listaPaquete.length === 0 && intentos < 3) {
        setIntentos(intentos + 1);
        getAllPaquete(token);
      }
    } catch (error) {
      console.log("Error obteniendo datos de la BD", error);
    }
  }, [listaPaquete, token]);

  const handleEditar = (paquete) => {
    setOpenDialog(true);
    setValues({
      id_paquete: paquete.id_paquete,
      status_paquete: paquete.status_paquete,
      nombre_paquete: paquete.nombre_paquete,
      descripcion_paquete: paquete.descripcion_paquete,
      descuento_id: paquete.descuento_id,
    });
    formik.setFieldValue("status_paquete", paquete.status_paquete);
  };
  const handleEditarDetalle = (paquete) => {
    setSelectedPaquete(paquete);
    setOpenDialogDet(true);
  };

  const handleCloseDetalle = () => {
    setOpenDialogDet(false);
    setSelectedPaquete(null);
  };

  const handleOpenProductDialog = (paquete) => {
    setProductFormValues({
      id_paquete: paquete.id_paquete,
      id_producto: "",
      cantid_prod: "",
    });
    setOpenProductDialog(true);
  };

  const handleCloseProductDialog = () => {
    setOpenProductDialog(false);
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id_paquete: "",
      status_paquete: "",
      nombre_paquete: "",
      descripcion_paquete: "",
      descuento_id: "",
    },
    validationSchema: UpdatePackageSchema,
    onSubmit: async (paquete, { setErrors, setSubmitting, resetForm }) => {
      try {
        let id_admin_bot = App?.id_admin_bot || 0;
        let id_bot = App?.idbot || 0;
        paquete = {
          id_client_admin_bot: id_admin_bot,
          idbot: id_bot,
          ...paquete,
        };
        let paq_id = paquete.id_paquete;
        await actPaquete(token, paq_id, paquete);
        enqueueSnackbar("El paquete fue actualizado correctamente", { variant: "success" });
        setOpenDialog(false);
        getAllPaquete(token);
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar el paquete: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setValues } = formik;
  const handleClose = () => setOpenDialog(false);
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const getDescription = (paquete) => {
    const maxLength = 100;
    if (expandedDesc[paquete.id_paquete]) {
      return paquete.descripcion_paquete;
    } else {
      return paquete.descripcion_paquete.length > maxLength
        ? paquete.descripcion_paquete.substring(0, maxLength) + "..."
        : paquete.descripcion_paquete;
    }
  };

  const filteredPaquetes = listaPaquete?.filter((paquete) =>
    (paquete.nombre_paquete || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <TextField
          variant="outlined"
          placeholder="Buscar"
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch size={18} />
              </InputAdornment>
            ),
          }}
          sx={{
            height: "36px",
            "& .MuiOutlinedInput-root": {
              height: "100%",
            },
            width: { xs: "100%", sm: "auto" },
            mb: 2,
            alignSelf: { xs: "flex-start", sm: "center" },
          }}
        />
      </Box>
      <Grid container spacing={3}>
        {filteredPaquetes.map((paquete) => (
          <Grid item xs={12} sm={6} md={4} key={paquete.id_paquete}>
            <Card sx={cardStyle}>
              <CardContent>
                <Typography variant="h6" component="div" align="center">
                  {paquete.nombre_paquete || "N/A"}
                </Typography>
                <Typography variant="body2" color="text.secondary" align="center" mt={1}>
                  Estado: {paquete.status_paquete}
                </Typography>
                <Tooltip title={paquete.descripcion_paquete} arrow>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    align="center"
                    mt={1}
                    style={{ cursor: "pointer" }}
                  >
                    Descripción: {getDescription(paquete)}
                  </Typography>
                </Tooltip>
                <Typography variant="body2" color="text.secondary" align="center" mt={1}>
                  ID Descuento: {paquete.descuento_id}
                </Typography>
                <Box mt={2} display="flex" justifyContent="center">
                  <StyledButton
                    variant="contained"
                    color="primary"
                    onClick={() => handleEditar(paquete)}
                    startIcon={<IconEdit size={16} />}
                  >
                    Editar
                  </StyledButton>
                </Box>
                <Box mt={2} display="flex" justifyContent="center">
                  <StyledButton
                    variant="contained"
                    color="primary"
                    onClick={() => handleOpenProductDialog(paquete)}
                    startIcon={<IconEdit size={16} />}
                  >
                    Agregar Producto
                  </StyledButton>
                </Box>
                <Box mt={2} display="flex" justifyContent="center">
                  <StyledButton
                    variant="contained"
                    color="primary"
                    onClick={() => handleEditarDetalle(paquete)}
                    startIcon={<IconEdit size={16} />}
                  >
                    Consultar Productos
                  </StyledButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Popup de edición */}
      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogContent>
          <FormikProvider value={formik}>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Actualizar Paquete
              </Typography>
            </Box>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Grid container spacing={3} justifyContent="center">
                <Grid item xs={12}>
                  <Paper sx={{ p: 3 }}>
                    <Stack spacing={3}>
                      <TextField
                        fullWidth
                        label="ID Paquete"
                        {...getFieldProps("id_paquete")}
                        disabled
                        error={Boolean(touched.id_paquete && errors.id_paquete)}
                        helperText={touched.id_paquete && errors.id_paquete}
                      />
                      <TextField
                        fullWidth
                        label="Nombre del Paquete"
                        {...getFieldProps("nombre_paquete")}
                        error={Boolean(touched.nombre_paquete && errors.nombre_paquete)}
                        helperText={touched.nombre_paquete && errors.nombre_paquete}
                      />
                      <TextField
                        select
                        fullWidth
                        label="Estado del Paquete"
                        SelectProps={{
                          native: true,
                        }}
                        {...getFieldProps("status_paquete")}
                        error={Boolean(touched.status_paquete && errors.status_paquete)}
                        helperText={touched.status_paquete && errors.status_paquete}
                      >
                        <option value="" />
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                      </TextField>
                      <TextField
                        fullWidth
                        label="ID Descuento"
                        type="number"
                        {...getFieldProps("descuento_id")}
                        error={Boolean(touched.descuento_id && errors.descuento_id)}
                        helperText={touched.descuento_id && errors.descuento_id}
                      />
                      <TextField
                        fullWidth
                        label="Descripción del Paquete"
                        {...getFieldProps("descripcion_paquete")}
                        multiline
                        rows={4}
                        error={Boolean(touched.descripcion_paquete && errors.descripcion_paquete)}
                        helperText={touched.descripcion_paquete && errors.descripcion_paquete}
                      />
                      <Box mt={3} display="flex" justifyContent="center">
                        <Button
                          type="submit"
                          variant="contained"
                          color="primary"
                          loading={formik.isSubmitting ? 1 : 0}
                        >
                          Actualizar Información
                        </Button>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>
            </Form>
          </FormikProvider>
          <Box mt={2} display="flex" justifyContent="center">
            <Button onClick={handleClose} color="primary">
              Cancelar
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Popup de agregar producto */}
      <Dialog open={openProductDialog} onClose={handleCloseProductDialog}>
        <Grid justifyContent="center">
          <DialogContent>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Insertar Producto
              </Typography>
            </Box>

            {productFormValues && (
              <InsertarPaquete paquete={productFormValues} onClose={handleClose} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>
      <Dialog open={openDialogDet} onClose={handleCloseDetalle}>
        <Grid justifyContent="center">
          <DialogContent>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Consultar Producto
              </Typography>
            </Box>

            {selectedPaquete && (
              <ConsultarDetPaquete paquete={selectedPaquete} onClose={handleCloseDetalle} />
            )}
          </DialogContent>
        </Grid>
      </Dialog>
    </Box>
  );
}
