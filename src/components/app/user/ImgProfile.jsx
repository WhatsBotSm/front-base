import * as Yup from "yup";
import { useSnackbar } from "notistack";
import {} from "react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useConfiguraBot } from "@/contexts/ConfigBotContext.jsx";

import { Card, Typography, FormHelperText } from "@mui/material";
import { styled } from "@mui/material/styles";

import { UploadAvatar } from "../../upload/index.jsx";
import { fData } from "@/utils/formatNumber.js";
//--------

export default function ImgProfile({ errors, touched, values, handleDrop }) {
  // const { bot } = useConfiguraBot();

  const [photoURL, setPhotoURL] = useState("");
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (preview) {
      console.log(preview);
    }
  }, [preview]);

  return (
    <Card sx={{ py: 8, px: 3, textAlign: "center" }}>
      <UploadAvatar
        accept="image/*"
        file={values?.photoURL}
        maxSize={3145728}
        onDrop={handleDrop(setPreview, setPhotoURL)}
        error={Boolean(touched?.photoURL && errors?.photoURL)}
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
            formatos: *.jpeg, *.jpg, *.png, *.gif
            <br /> máximo {fData(3145728)}
          </Typography>
        }
      />

      <FormHelperText error sx={{ px: 2, textAlign: "center" }}>
        {touched?.photoURL && errors?.photoURL}
      </FormHelperText>
    </Card>
  );
}
