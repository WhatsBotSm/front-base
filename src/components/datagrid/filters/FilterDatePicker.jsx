import React from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { Box } from "@mui/material";
import CustomButtons from "./CustomButtons";

const FilterDatePicker = ({ label, value, onChange, onClear }) => (
  <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
    <DatePicker
      label={label}
      value={value}
      timezone="UTC"
      onChange={onChange}
      slotProps={{
        textField: {
          error: false,
        },
        // day: {
        //     sx: {
        //         ":not(.Mui-selected)": {
        //             backgroundColor: "#fff",
        //             borderColor: "#37a380"
        //         },
        //         "&.MuiPickersDay-root.Mui-selected": {
        //             color: "#fff",
        //             backgroundColor: "#38C697"
        //         },
        //         ":hover": {
        //             color: "#000",
        //             backgroundColor: "#aae3d1",
        //         }
        //     }
        // },
        popper: {
          onClose: () => {},
        },
      }}
      slots={{
        layout: (props) => (
          <Box sx={{ position: "relative" }}>
            {props.children}
            <CustomButtons onClear={onClear} onClose={() => props.onClose()} />
          </Box>
        ),
      }}
      inputFormat="DD/MM/YYYY"
    />
  </LocalizationProvider>
);

export default FilterDatePicker;
