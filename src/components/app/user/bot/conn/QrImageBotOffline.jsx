// import * as Yup from 'yup';
// import { useSnackbar } from 'notistack';
import React, { useEffect, useState } from "react";
// import { Form, FormikProvider, useFormik } from 'formik';
// import { useNavigate } from 'react-router-dom';
import { useConfiguraBot } from "@/contexts/ConfigBotContext.jsx";
import { useApp } from "@/contexts/AppContext";

import { Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

import QrImage from "../../../../download/QrImage.jsx";
//--------

const RootStyle = styled("div")(({ theme }) => ({
  width: 290,
  height: 290,
}));

const LabelStyle = styled(Typography)(({ theme }) => ({
  ...theme.typography.subtitle2,
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(1),
}));

export default function QrImageBotOffline({ callback, counter, message, sx }) {
  let epQr = "/status.bot";
  const { App, token } = useApp();

  const [errors, setErrors] = useState(false);
  const { bot, counterQr, photoQrBot, getImageQr } = useConfiguraBot();

  useEffect(() => {
    if (bot) {
      let url = `${bot.host_bot}${epQr}?time=${counter}`;
      getImageQr(url);
    }
  }, [bot]);
  return (
    <>
      {message ? (
        <Typography
          variant="h6"
          sx={{
            textAlign: "center",
            color: "text.secondary",
            marginBottom: 2,
          }}
        >
          {message}
        </Typography>
      ) : (
        <QrImage
          accept="image/*"
          file={photoQrBot}
          maxSize={3145728}
          error={errors}
          caption={
            <Typography
              variant="caption"
              sx={{
                mt: 2,
                mx: "auto",
                display: "block",
                textAlign: "center",
                color: "text.secondary",
              }}
            >
              Escanea este código desde WhatsApp &gt; Dispositivos vinculados
            </Typography>
          }
        />
      )}
    </>
  );
}
