import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  Stack,
  FormGroup,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { login } from "@/servicios/api/login";
import { useSignIn, useAuthUser } from "react-auth-kit";

import CustomTextField from "@/components/forms/theme-elements/CustomTextField";

const AuthCalendar = ({ title, subtitle, subtext }) => {
  return (
    <>
      {title ? (
        <Typography fontWeight="700" variant="h2" mb={1}>
          {title}
        </Typography>
      ) : null}

      {subtext}
      <Box>
        <Button
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          component={Link}
          // onClick={loginAdminChat}
          // disabled={!flagNext}
        >
          Button
        </Button>
      </Box>
      {subtitle}
    </>
  );
};

export default AuthCalendar;
