import * as Yup from "yup";
import { useSnackbar } from "notistack";
import { useCallback } from "react";
import React, { useState, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useColaborador } from "@/contexts/ColaboradorContext.jsx";
import { useApp } from "@/contexts/AppContext.jsx";
import ExcelFileHandler from "@/components/datagrid/input/ExcelFileHandler.jsx";
import useFirestore from "@/hooks/firestore.jsx";
import Autocomplete from "@mui/material/Autocomplete";
import CountryPhoneInput from "../../forms/theme-elements/CountryPhoneInput.jsx";
import {
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  IconButton,
  CssBaseline,
  Divider,
} from "@mui/material";
import GuardarIcon from "@/assets/iconos/guardar.jsx";

export default function InsertarColab({ onClose }) {
  const { saveColaborador } = useColaborador();
  const { App, token, configCollections } = useApp();
  const { saveColaboradorBatch } = useColaborador();
  const { enqueueSnackbar } = useSnackbar();

  const [userLista, setUserLista] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("521");
  const [inputValue, setInputValue] = useState("");
  const [selectedOption, setSelectedOption] = useState(null);
  const [usePerfilExistente, setUsePerfilExistente] = useState(false);

  const { perfil_access } = configCollections || {};
  const collectionCatUsers = useMemo(
    () => ({
      ...perfil_access,
      updateContext: setUserLista,
    }),
    [perfil_access],
  );

  const { rowsMap: usuarios } = useFirestore(collectionCatUsers);

  const lista = useMemo(() => {
    return Array.from(usuarios.values()).map((user) => ({
      label: user.name_perfil,
      value: user.perfil_acess_id,
    }));
  }, [usuarios]);

  const handleCountryChange = (e) => {
    setSelectedCountry(e.target.value);
  };
  const handleChangePhone = (e) => {
    let temp_phone = e.target.value;
    setFieldValue("tel_personal", temp_phone);
  };

  const excelColumns = useMemo(() => {
    return [
      { required: true, key: "nombres", label: "nombres", exampleValue: "Juan Jose", width: 25 },
      { required: true, key: "ap_paterno", label: "ap_paterno", exampleValue: "García", width: 20 },
      { required: true, key: "ap_materno", label: "ap_materno", exampleValue: "Lopez", width: 20 },
      {
        required: true,
        key: "tel_personal",
        label: "tel_personal",
        exampleValue: "5512115522",
        width: 20,
      },
      {
        required: false,
        key: "tel_emergencias",
        label: "tel_emergencias",
        exampleValue: "5598767711",
        width: 20,
      },
      { required: false, key: "calle", label: "calle", exampleValue: "Av Reforma", width: 25 },
      { required: false, key: "numero", label: "numero", exampleValue: "123", width: 10 },
      { required: false, key: "colonia", label: "colonia", exampleValue: "Centro", width: 20 },
      { required: false, key: "municipio", label: "municipio", exampleValue: "CDMX", width: 20 },
      {
        required: false,
        key: "estado",
        label: "estado",
        exampleValue: "Ciudad de Mexico",
        width: 20,
      },
      { required: false, key: "país", label: "país", exampleValue: "Mexico", width: 20 },
      { required: false, key: "cod_postal", label: "cod_postal", exampleValue: "06000", width: 15 },
      { required: false, key: "rfc", label: "rfc", exampleValue: "JUANJO80001", width: 20 },
      {
        required: false,
        key: "num_seg_social",
        label: "num_seg_social",
        exampleValue: "1211678901",
        width: 25,
      },
      {
        required: false,
        key: "curp",
        label: "curp",
        exampleValue: "JUANJO800101HDFABC01",
        width: 25,
      },
      {
        required: true,
        key: "régimen",
        label: "régimen",
        exampleValue: "Sueldos y Salarios",
        options: [
          "Sueldos y Salarios",
          "Asimilados a Salarios",
          "RESICO PF",
          "Actividad Empresarial",
          "RIF",
        ],
        width: 35,
      },
      { required: false, key: "tip_sangre", label: "tip_sangre", exampleValue: "O+", width: 15 },
      {
        required: true,
        key: "perfil_acess_id",
        label: "Perfil de Acceso",
        exampleValue: "AccesoCompleto",
        options: lista.map((l) => l.label), // <-- AQUÍ SE ACTIVA LA FLECHITA
        width: 25,
      },
    ];
  }, [lista]);

  const callBackExcelFile = useCallback(
    (excel) => {
      const mapPerfiles = {};
      lista.forEach((p) => {
        mapPerfiles[p.label] = p.value;
      });

      const excelSerializado = excel
        .map((fila) => {
          const tel13 = `521${String(fila.tel_personal || "").replace(/\D/g, "")}`;
          const idPerfil = mapPerfiles[fila.perfil_acess_id] || 1; // Mapeo de Texto a ID

          const campos = [
            fila.nombres || "",
            fila.ap_paterno || "",
            fila.ap_materno || "",
            tel13,
            fila.tel_emergencias || "",
            fila.calle || "",
            fila.numero || "",
            fila.colonia || "",
            fila.municipio || "",
            fila.estado || "",
            fila.país || "",
            fila.cod_postal || "",
            fila.rfc || "",
            fila.num_seg_social || "",
            fila.curp || "",
            fila.régimen || "",
            fila.tip_sangre || "",
            idPerfil, // v[17] - Enviamos el ID al backend
          ];

          return campos.join("|");
        })
        .join("||");

      saveColaboradorBatch(token, { colaboradores: excelSerializado }).then((res) => {
        if (res) enqueueSnackbar("Colaboradores importados", { variant: "success" });
      });
    },
    [token, lista, saveColaboradorBatch, enqueueSnackbar],
  );

  const InsertColabSchema = Yup.object().shape({
    nombres: Yup.string().required("El nombre es obligatorio"),
    ap_paterno: Yup.string().required("Apellido paterno obligatorio"),
    ap_materno: Yup.string().required("Apellido materno obligatorio"),
    tel_personal: Yup.string().required("Teléfono Personal obligatorio"),
    curp: Yup.string().required("CURP obligatorio"),
    rfc: Yup.string().required("RFC obligatorio"),
    régimen: Yup.string().required("Régimen obligatorio"),
    calle: Yup.string().required("Calle obligatoria"),
    numero: Yup.string().required("Número obligatoria"),
    colonia: Yup.string().required("Colonia obligatoria"),
    municipio: Yup.string().required("Municipio obligatorio"),
    estado: Yup.string().required("Estado obligatorio"),
    país: Yup.string().required("País obligatorio"),
    cod_postal: Yup.string().required("Codigo Postal obligatorio"),
    num_seg_social: Yup.string().required("Número de  seguro social obligatorio"),
    tip_sangre: Yup.string().required("Tipo de sangre obligatorio"),
    tel_emergencias: Yup.string().required("Telefono de Emergencias obligatorio"),
  });

  const formik = useFormik({
    initialValues: {
      nombres: "",
      ap_paterno: "",
      ap_materno: "",
      tel_personal: "",
      tel_emergencias: "",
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
      perfil_acess_id: "",
    },
    validationSchema: InsertColabSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      console.log("SUBMIT EJECUTADO", values);

      try {
        const phoneNumber = values.tel_personal.replace(/\D/g, "");
        const full13Digits = `${selectedCountry}${phoneNumber}`;
        const newAdmin = {
          idbot: App?.idbot || 110,
          userbot: full13Digits,
          created_by: App?.username || "Sistema",
          modified_by: App?.username || "Sistema",
        };

        const payload = {
          ...values,
          tel_personal: full13Digits,
          id_bot: App?.idbot || 110,
          status_colab: "Activo",
          perfilSelec: values.perfil_acess_id,
          datos: newAdmin,
        };
        console.log("Payload final que sale al Back:", payload);
        await saveColaborador(token, payload);
        enqueueSnackbar("Colaborador registrado correctamente", {
          variant: "success",
        });
        setUsePerfilExistente(false);
        setInputValue("");
        setSelectedOption(null);
        resetForm();
        onClose && onClose();
      } catch (error) {
        console.error("Error al guardar:", error);
        enqueueSnackbar("Error al guardar colaborador", { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });
  const { setFieldValue, handleSubmit, getFieldProps, touched, errors, values, isSubmitting } =
    formik;

  return (
    <>
      <CssBaseline />
      <FormikProvider value={formik}>
        <Form noValidate onSubmit={handleSubmit}>
          <Card sx={{ p: 4, maxWidth: 1150, mx: "auto", borderRadius: 3 }}>
            <Stack spacing={3}>
              <Typography variant="h4" textAlign="center" fontWeight="bold">
                Ingresar Colaborador
              </Typography>
              <Box>
                <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                  Datos personales
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Nombres"
                      {...getFieldProps("nombres")}
                      error={touched.nombres && Boolean(errors.nombres)}
                      helperText={touched.nombres && errors.nombres}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Apellido paterno"
                      {...getFieldProps("ap_paterno")}
                      error={touched.ap_paterno && Boolean(errors.ap_paterno)}
                      helperText={touched.ap_paterno && errors.ap_paterno}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*Apellido materno"
                      {...getFieldProps("ap_materno")}
                      error={touched.ap_materno && Boolean(errors.ap_materno)}
                      helperText={touched.ap_materno && errors.ap_materno}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*CURP"
                      {...getFieldProps("curp")}
                      error={touched.curp && Boolean(errors.curp)}
                      helperText={touched.curp && errors.curp}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*RFC"
                      {...getFieldProps("rfc")}
                      error={touched.rfc && Boolean(errors.rfc)}
                      helperText={touched.rfc && errors.rfc}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="*Tipo de sangre"
                      {...getFieldProps("tip_sangre")}
                      error={touched.tip_sangre && Boolean(errors.tip_sangre)}
                      helperText={touched.tip_sangre && errors.tip_sangre}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      select
                      fullWidth
                      label="*Régimen"
                      {...getFieldProps("régimen")}
                      error={touched.régimen && Boolean(errors.régimen)}
                      helperText={touched.régimen && errors.régimen}
                      SelectProps={{
                        native: true,
                      }}
                    >
                      <option value=""></option>
                      <option value="Sueldos y Salarios">
                        Sueldos y Salarios e Ingresos Asimilados a Salarios
                      </option>
                      <option value="Asimilados a Salarios">Asimilados a Salarios</option>
                      <option value="RESICO PF">
                        Régimen Simplificado de Confianza (RESICO) – Personas Físicas
                      </option>
                      <option value="Actividad Empresarial">
                        Actividad Empresarial y Profesional
                      </option>
                      <option value="RIF">Régimen de Incorporación Fiscal (RIF)</option>
                      <option value="Régimen General PM">
                        Régimen General de Ley de Personas Morales
                      </option>
                      <option value="RESICO PM">
                        Régimen Simplificado de Confianza (RESICO) – Personas Morales
                      </option>
                      <option value="Sin Fines de Lucro">
                        Personas Morales con Fines No Lucrativos
                      </option>
                    </TextField>
                  </Grid>
                </Grid>
              </Box>
              <Grid container spacing={1}>
                <Grid item xs={6} md={8}>
                  <Box>
                    <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                      Datos de contacto
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Grid container spacing={1}>
                      <Grid item xs={12} md={8}>
                        <CountryPhoneInput
                          selectedCountry={selectedCountry}
                          onCountryChange={handleCountryChange}
                          phone={values.tel_personal}
                          onPhoneChange={handleChangePhone}
                          error={Boolean(touched.tel_personal && errors.tel_personal)}
                          helperText={touched.tel_personal && errors.tel_personal}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="*Tel. Emergencias"
                          {...getFieldProps("tel_emergencias")}
                          error={Boolean(touched.tel_emergencias && errors.tel_emergencias)}
                          helperText={touched.tel_emergencias && errors.tel_emergencias}
                        />
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
                <Grid item xs={6} md={4}>
                  <Box
                    sx={{ height: "100%", borderLeft: { md: "1px solid #e0e0e0" }, pl: { md: 4 } }}
                  >
                    <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                      Permisos
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Stack spacing={2}>
                      <Autocomplete
                        id="autocomplete-perfil"
                        fullWidth
                        options={lista}
                        getOptionLabel={(option) => option.label || ""}
                        value={selectedOption}
                        onChange={(event, value) => {
                          setSelectedOption(value);
                          setFieldValue("perfil_acess_id", value ? value.value : "");
                        }}
                        inputValue={inputValue}
                        onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="*Seleccionar perfil"
                            error={Boolean(touched.perfil_acess_id && errors.perfil_acess_id)}
                            helperText={touched.perfil_acess_id && errors.perfil_acess_id}
                          />
                        )}
                      />
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
              <Box>
                <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                  Domicilio
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} md={5}>
                    <TextField
                      fullWidth
                      label="*Calle"
                      {...getFieldProps("calle")}
                      error={touched.calle && Boolean(errors.calle)}
                      helperText={touched.calle && errors.calle}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="*Número"
                      {...getFieldProps("numero")}
                      error={touched.numero && Boolean(errors.numero)}
                      helperText={touched.numero && errors.numero}
                    />
                  </Grid>
                  <Grid item xs={12} md={5}>
                    <TextField
                      fullWidth
                      label="*Colonia"
                      {...getFieldProps("colonia")}
                      error={touched.colonia && Boolean(errors.colonia)}
                      helperText={touched.colonia && errors.colonia}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*Municipio"
                      {...getFieldProps("municipio")}
                      error={touched.municipio && Boolean(errors.municipio)}
                      helperText={touched.municipio && errors.municipio}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*Estado"
                      {...getFieldProps("estado")}
                      error={touched.estado && Boolean(errors.estado)}
                      helperText={touched.estado && errors.estado}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*País"
                      {...getFieldProps("país")}
                      error={touched.país && Boolean(errors.país)}
                      helperText={touched.país && errors.país}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="*Código postal"
                      {...getFieldProps("cod_postal")}
                      error={touched.cod_postal && Boolean(errors.cod_postal)}
                      helperText={touched.cod_postal && errors.cod_postal}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="*NSS"
                      {...getFieldProps("num_seg_social")}
                      error={touched.num_seg_social && Boolean(errors.num_seg_social)}
                      helperText={touched.num_seg_social && errors.num_seg_social}
                    />
                  </Grid>
                </Grid>
              </Box>
              <Box
                sx={{
                  mt: 2,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                <IconButton type="submit" disabled={formik.isSubmitting}>
                  <GuardarIcon width="40" height="40" />
                </IconButton>
                <ExcelFileHandler
                  columns={excelColumns}
                  onError={() => {}}
                  maxFileSize={5 * 1020 * 1020}
                  allowedExtensions={[".xlsx", ".xls"]}
                  templateFileName={`Plantilla_Colaboradores.xlsx`}
                  sheetName={`_CatProductos`}
                  onDataLoaded={(file) => callBackExcelFile(file)}
                />
              </Box>
            </Stack>
          </Card>
        </Form>
      </FormikProvider>
    </>
  );
}
