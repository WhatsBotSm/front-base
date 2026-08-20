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
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { IconEdit, IconSearch } from "@tabler/icons";
import { Form, FormikProvider, useFormik } from "formik";
import * as Yup from "yup";
import { useColaborador } from "@/contexts/ColaboradorContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import { useSnackbar } from "notistack";

const cardStyle = {
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  boxShadow: 3,
};

const StyledButton = styled(Button)(() => ({
  color: "white",
  alignSelf: "center",
}));

const UpdateColaboradorSchema = Yup.object().shape({
  nombres: Yup.string().required("Nombres requeridos"),
  ap_paterno: Yup.string().required("Apellido paterno requerido"),
  ap_materno: Yup.string(),
  correo: Yup.string().email("Correo inválido").required("Correo requerido"),
  tel_personal: Yup.string().required("Teléfono requerido"),
});

export default function PanelConsultarColabCards() {
  const { token, App, configCollections } = useApp();
  const { listaColaborador, actColaborador, getAllColaborador } = useColaborador();
  const { colabs } = configCollections;
  const [searchTerm, setSearchTerm] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedColab, setSelectedColab] = useState(null);
  const { enqueueSnackbar } = useSnackbar();

  // useEffect(() => {
  //   if (!token || !App?.idbot) return;

  //   console.log("PanelConsultarColabCards → obteniendo colaboradores");

  //   getAllColaborador(token, {
  //     idbot: App.idbot,
  //     page: 1,
  //     pageSize: 20,
  //     searchTerm: "",
  //   });
  // }, [token, App?.idbot]);

  const filteredColabs = listaColaborador.filter((c) =>
    `${c.nombres} ${c.ap_paterno}`.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleEditar = (colab) => {
    setSelectedColab(colab);
    setValues({ ...colab });
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
    setSelectedColab(null);
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      nombres: "",
      ap_paterno: "",
      ap_materno: "",
      tel_personal: "",
      tel_emergencias: "",
      correo: "",
      rfc: "",
      curp: "",
      régimen: "",
      tip_sangre: "",
      calle: "",
      numero: "",
      colonia: "",
      municipio: "",
      estado: "",
      país: "",
      cod_postal: "",
      num_seg_social: "",
    },
    validationSchema: UpdateColaboradorSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const id_colaborador = selectedColab.id_colaborador;

        await actColaborador(token, id_colaborador, values);

        enqueueSnackbar("Colaborador actualizado correctamente", {
          variant: "success",
        });

        handleClose();

        // refrescar lista
        getAllColaborador(token, {
          idbot: App.idbot,
          page: 1,
          pageSize: 20,
          searchTerm,
        });
      } catch (error) {
        enqueueSnackbar("Error al actualizar colaborador", {
          variant: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps, setValues } = formik;

  return (
    <Box>
      {/* BUSCADOR */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <TextField
          placeholder="Buscar colaborador"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconSearch size={18} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* CARDS */}
      <Grid container spacing={3}>
        {filteredColabs.map((colab) => (
          <Grid item xs={12} sm={6} md={4} key={colab.id_colaborador}>
            <Card sx={cardStyle}>
              <CardContent>
                <Typography variant="h6" align="center">
                  {colab.nombres} {colab.ap_paterno}
                </Typography>

                <Typography variant="body2" align="center" mt={1}>
                  {colab.correo}
                </Typography>

                <Typography variant="body2" align="center" mt={1}>
                  Tel: {colab.tel_personal}
                </Typography>

                <Box mt={2} display="flex" justifyContent="center">
                  <StyledButton
                    variant="contained"
                    color="primary"
                    startIcon={<IconEdit size={16} />}
                    onClick={() => handleEditar(colab)}
                  >
                    Editar
                  </StyledButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* MODAL EDITAR */}
      <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogContent>
          <FormikProvider value={formik}>
            <Form onSubmit={handleSubmit}>
              <Paper sx={{ p: 3 }}>
                <Stack spacing={2}>
                  <TextField
                    label="Nombres"
                    {...getFieldProps("nombres")}
                    error={touched.nombres && Boolean(errors.nombres)}
                    helperText={touched.nombres && errors.nombres}
                  />

                  <TextField
                    label="Apellido paterno"
                    {...getFieldProps("ap_paterno")}
                    error={touched.ap_paterno && Boolean(errors.ap_paterno)}
                    helperText={touched.ap_paterno && errors.ap_paterno}
                  />

                  <TextField label="Apellido materno" {...getFieldProps("ap_materno")} />

                  <TextField label="Correo" {...getFieldProps("correo")} />

                  <TextField label="Teléfono" {...getFieldProps("tel_personal")} />

                  <Button type="submit" variant="contained">
                    Guardar cambios
                  </Button>
                </Stack>
              </Paper>
            </Form>
          </FormikProvider>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
