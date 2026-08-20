import React, { useEffect, useState } from "react";
import { isString } from "lodash";
import PropTypes from "prop-types";
// import { Icon } from '@iconify/react';
import { useDropzone } from "react-dropzone";
// import roundAddAPhoto from '@iconify/icons-ic/round-add-a-photo';
// material
import { Box, Typography, Paper } from "@mui/material";
import { styled } from "@mui/material/styles";
// utils
import { fData } from "@/utils/formatNumber.js";

// ----------------------------------------------------------------------

const RootStyle = styled("div")(({ theme }) => ({
  width: 350,
  height: 350,
  position: "relative",
  borderRadius: "50%",
  padding: theme.spacing(1),
  border: `1px dashed ${theme.palette.grey[500_32]}`,
}));

// ----------------------------------------------------------------------

// UploadAvatar.propTypes = {
//   error: PropTypes.bool,
//   file: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
//   caption: PropTypes.node,
//   sx: PropTypes.object
// };

export default function QrImage({ error, file, caption, sx, ...other }) {
  const image = Boolean(file?.preview);
  const isUrl = Boolean(file?.url);
  let mess = image ? "ok" : isUrl ? "" : "Estamos preparando todo...";
  return (
    <>
      {image ? (
        <Box
          width={3 / 4}
          component="img"
          alt="photoQrBot"
          src={isString(file) ? file : file?.preview}
          sx={{ zIndex: 1, objectFit: "cover" }}
        />
      ) : (
        <>{mess}</>
      )}
    </>
  );
}
