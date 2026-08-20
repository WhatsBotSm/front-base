import React from "react";
import { TextField } from "@mui/material";

const FilterTextField = ({ label, value, onChange }) => (
  <TextField label={label} variant="outlined" value={value} onChange={onChange} />
);

export default FilterTextField;
