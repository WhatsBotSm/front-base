import React from "react";
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";

const FilterSelect = ({ label, field, value, options, onChange }) => (
  <FormControl variant="outlined" sx={{ minWidth: 150 }}>
    <InputLabel id={`${label}-label`}>{label}</InputLabel>
    <Select labelId={`${label}-label`} value={value} onChange={onChange} label={label}>
      {options.map((option, i) => (
        <MenuItem key={i} value={option[field] ? option[field] : option}>
          {option[field] ? option[field] : option}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
);

export default FilterSelect;
