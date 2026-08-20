import * as Yup from "yup";
import { useSnackbar } from "notistack";
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { Form, FormikProvider, useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext.jsx";
import { changePass } from "@/servicios/api/login.js";
import {
  Button,
  Box,
  Grid,
  Card,
  Stack,
  TextField,
  Typography,
  CssBaseline,
  InputAdornment,
  IconButton,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

export default function AccountChangePass() {
  const [shown, setShown] = React.useState(false);
  const { App, token } = useApp();

  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const handleChangeInput = (e) => {
    let name = e.target.name;
    let value = e.target.value;
    if (name === "password") {
      setPassword(value);
    }
  };

  const switchShown = () => setShown(!shown);

  const UpdateuserSchema = Yup.object().shape({
    password: Yup.string().required("Escriba su nueva contraseña"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      password: "",
    },
    validationSchema: UpdateuserSchema,
    onSubmit: async (values, { setErrors, setSubmitting, resetForm }) => {
      try {
        const phone = App?.configbot.phone;
        values = { ...values, phone: phone };
        await changePass(values, token);
        enqueueSnackbar("Gracias,Se actualizo su información.", { variant: "success" });
        resetForm();
      } catch (error) {
        setErrors({ submit: error.message });
        enqueueSnackbar("Error : " + error.message, { variant: "error" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setFieldValue } =
    formik;

  return (
    <>
      <CssBaseline />
      <Box sx={{ width: "100%" }}>
        <FormikProvider value={formik}>
          <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={5}>
              <Grid item xs={8} md={8}>
                <Card sx={{ p: 3 }}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography variant="h4" component="h2" gutterBottom>
                      Cambiar contraseña
                    </Typography>
                  </Box>
                  <Stack spacing={4}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 4, sm: 2 }}>
                      <TextField
                        id="password"
                        name="password"
                        type={shown ? "text" : "password"}
                        variant="outlined"
                        fullWidth
                        onChange={handleChangeInput}
                        value={password}
                        {...getFieldProps("password")}
                        required
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                onClick={switchShown}
                                edge="end"
                              >
                                {shown ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        error={Boolean(touched.password && errors.password)}
                        helperText={touched.password && errors.password}
                      />
                    </Stack>
                    <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
                      <Button type="submit" variant="contained" loading={isSubmitting ? 1 : 0}>
                        Actualizar Contraseña
                      </Button>
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Form>
        </FormikProvider>
      </Box>
    </>
  );
}
