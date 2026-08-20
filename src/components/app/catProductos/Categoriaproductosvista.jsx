import React, { useState, useCallback, useMemo } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  IconButton,
  CircularProgress,
  Grid,
  Card,
  Stack,
} from "@mui/material";
import { useSnackbar } from "notistack";
import { Form, FormikProvider, useFormik } from "formik";
import * as Yup from "yup";
import ResponsiveDataGrid from "../../datagrid/ResponsiveDataGrid";
import { useProducto } from "@/contexts/ProductoContext";
import { useApp } from "@/contexts/AppContext";
import ActualizarIcon from "@/assets/iconos/actualizar.jsx";
import GuardarIcon from "@/assets/iconos/guardar";
import CancelarIcon from "@/assets/iconos/cancelar";
import { Autocomplete } from "@mui/material";

const updateProductSchema = Yup.object().shape({
  status: Yup.string().required("El status es requerido"),
  type_prod: Yup.string().required("El tipo de producto es necesario"),
  name_cat: Yup.string().required("El nombre es necesario"),
  descrip: Yup.string().required("La descripción es necesaria"),
  periodo_caducidad: Yup.string().when("type_prod", {
    is: (type) => type === "Producto perecedero",
    then: Yup.string()
      .required("El periodo de caducidad es requerido para productos perecederos")
      .notOneOf(["NA"], 'El periodo de caducidad no puede ser "NA" para productos perecederos'),
    otherwise: Yup.string().nullable(),
  }),
});

export default function CategoriaProductosVista({ onClose, isEditing = true }) {
  const { App, token, configCollections } = useApp();
  const { actCategoria, updListaCat, saveCategoriaBatch } = useProducto();
  const { enqueueSnackbar } = useSnackbar();
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState(null);

  const handleEditar = useCallback((producto) => {
    setSelectedProducto(producto);
    setOpenDialog(true);

    setInputValueCaducidad(producto.periodo_caducidad || "");
    setInputValueTipo(producto.type_prod || "");
  }, []);

  const columns = useMemo(
    () => [
      { name: "name_cat", label: "Nombre" },
      { name: "status", label: "Estatus" },
      { name: "editar", label: "Editar", icon: ActualizarIcon, handler: { fn: handleEditar } },
    ],
    [],
  );

  const columnsDetalle = [
    { name: "descrip", label: "Descripción" },
    { name: "type_prod", label: "Tipo del producto" },
    { name: "periodo_caducidad", label: "Caducidad" },
  ];

  const estado = [
    { code: "Inactivo", label: "Inactivo" },
    { code: "Activo", label: "Activo" },
  ];
  const caducidad = [
    { idp: 0, code: "N/A", label: "N/A" },
    { idp: 1, code: "dias", label: "3 días" },
    { idp: 2, code: "dias", label: "5 días" },
    { idp: 3, code: "dias", label: "9 días" },
    { idp: 4, code: "semanas", label: "2 semanas" },
    { idp: 5, code: "meses", label: "1 mes" },
    { idp: 6, code: "meses", label: "2 meses" },
    { idp: 7, code: "meses", label: "3 meses" },
    { idp: 8, code: "meses", label: "5 meses" },
    { idp: 9, code: "meses", label: "6 meses" },
    { idp: 10, code: "meses", label: "12 meses" },
  ];
  const [inputValueCaducidad, setInputValueCaducidad] = useState("");

  const tipoProd = [
    { idp: 1, label: "Producto perecedero" },
    { idp: 2, label: "Producto no perecedero" },
    { idp: 3, label: "Servicio" },
  ];
  const [inputValueTipoProducto, setInputValueTipo] = useState("");

  const handleIChangeTipo = (event, newInputValue) => {
    if (event) {
      setInputValueTipo(newInputValue);

      if (newInputValue !== "Producto perecedero") {
        setInputValueCaducidad("");
        formik.setFieldValue("periodo_caducidad", "");
      }
    }
  };

  const handleIChangeCaducidad = (event, newInputValue) => {
    event ? setInputValueCaducidad(newInputValue) : "";
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: selectedProducto || {
      id_cat_prod: "",
      status: "",
      name_cat: "",
      descrip: "",
      type_prod: "",
      periodo_caducidad: "",
    },
    validationSchema: updateProductSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const idbot = App?.idbot || 0;
        let producto = {
          idbot: idbot,
          ...values,
          periodo_caducidad: inputValueCaducidad,
          type_prod: inputValueTipoProducto,
        };
        let id_cat = producto.id_cat_prod;
        actCategoria(token, id_cat, producto);
        enqueueSnackbar("La categoría fue actualizada correctamente", { variant: "success" });
        resetForm();
        setOpenDialog(false);
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error al actualizar la categoría: " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { errors, touched, handleSubmit, getFieldProps } = formik;

  const handleCloseDialog = useCallback(() => {
    setOpenDialog(false);
    formik.resetForm();
  }, [formik]);

  const { categorias_prod } = configCollections;
  const { title, collectionName, filters: initialFilters, pageSize } = categorias_prod;

  const callBackExcelFile = useCallback((excel) => {
    console.log("Importar excel", excel);
    saveCategoriaBatch(token, excel).then((resultado) => {
      if (resultado) {
        enqueueSnackbar("Categorías importadas correctamente", { variant: "success" });
        // updListaCat(resultado);
      } else {
        enqueueSnackbar("Error al importar categorías", { variant: "error" });
      }
    });
  }, []);

  const excelColumns = [
    { required: true, key: "name_cat", label: "Nombre", exampleValue: "ej_categoria", width: 20 },
    {
      required: true,
      key: "status",
      label: "Estatus",
      options: ["Activo", "Inactivo"],
      exampleValue: "Activo",
      width: 15,
    },
    // { required: true, key: "descrip", label: "Descripción", exampleValue: "ej_descripcion", width: 35 },
    {
      required: true,
      key: "type_prod",
      label: "Tipo de Producto",
      options: tipoProd.map((option) => option.label),
      exampleValue: tipoProd[0]?.label,
      width: 20,
    },
    {
      required: true,
      key: "periodo_caducidad",
      label: "Caducidad",
      options: caducidad.map((option) => option.label),
      exampleValue: caducidad[0]?.label,
      width: 15,
    },
    // {
    //   required: true, key: "price_unit", label: "Precio Compra", exampleValue: 8, width: 15, parentKey: 'parentKey',      // clave del padre
    //   linkedOptions: {             // mapa padre → opciones hijo
    //     'padre1': ['hijo1', 'hijo2'],
    //     'padre2': ['hijo3', 'hijo4']
    //   }
    // },
  ];

  return (
    <Box>
      <ResponsiveDataGrid
        title={title}
        collectionName={collectionName}
        columns={columns}
        excelColumns={excelColumns}
        columnsDetalle={columnsDetalle}
        pageSize={pageSize}
        initialFilters={initialFilters}
        updateContext={updListaCat}
        callBackExcel={callBackExcelFile}
      />
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogContent>
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Grid item xs={12} md={8}>
                <Card sx={{ p: 3 }}>
                  <Stack spacing={3}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="h4" component="h2" gutterBottom>
                        Actualizar Categoría
                      </Typography>
                    </Box>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 3, sm: 2 }}>
                      {/* Campo Nombre de la Categoría */}
                      <TextField
                        fullWidth
                        label="Nombre categoría"
                        {...getFieldProps("name_cat")}
                        error={Boolean(touched.name_cat && errors.name_cat)}
                        helperText={touched.name_cat && errors.name_cat}
                        margin="normal"
                      />

                      {/* Campo Estado de la Categoría */}
                      <TextField
                        select
                        fullWidth
                        label="Estado de la Categoría"
                        {...getFieldProps("status")}
                        SelectProps={{ native: true }}
                        error={Boolean(touched.status && errors.status)}
                        helperText={touched.status && errors.status}
                        margin="normal"
                      >
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                      </TextField>

                      {/* Campo ID Categoría
                      <TextField
                        fullWidth
                        label="ID Categoría"
                        type="number"
                        disabled
                        {...getFieldProps('id_cat_prod')}
                        margin="normal"
                      /> */}
                    </Stack>

                    {/* Campo Descripción */}
                    <TextField
                      fullWidth
                      label="Descripción de la Categoría"
                      multiline
                      rows={4}
                      {...getFieldProps("descrip")}
                      error={Boolean(touched.descrip && errors.descrip)}
                      helperText={touched.descrip && errors.descrip}
                      margin="normal"
                    />

                    {/* Campo Tipo del Producto */}
                    {inputValueTipoProducto === "Producto perecedero" && (
                      <Autocomplete
                        id="periodo_caducidad"
                        inputValue={inputValueCaducidad}
                        onInputChange={handleIChangeCaducidad}
                        options={caducidad}
                        getOptionLabel={(option) => option?.label || ""}
                        onChange={(event, newValue) => {
                          formik.setFieldValue("periodo_caducidad", newValue ? newValue.label : "");
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Periodo de caducidad"
                            {...getFieldProps("periodo_caducidad")}
                            error={Boolean(touched.periodo_caducidad && errors.periodo_caducidad)}
                            helperText={touched.periodo_caducidad && errors.periodo_caducidad}
                          />
                        )}
                        freeSolo
                        fullWidth
                      />
                    )}

                    {/* Botón Actualizar Información */}
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 6 }}>
                      {isEditing && (
                        <IconButton onClick={handleCloseDialog}>
                          <CancelarIcon width="48" height="48" />
                        </IconButton>
                      )}
                      <IconButton type="submit" disabled={formik.isSubmitting}>
                        <GuardarIcon width="48" height="48" />
                      </IconButton>
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            </Form>
          </FormikProvider>
        </DialogContent>
        <DialogActions></DialogActions>
      </Dialog>
    </Box>
  );
}
