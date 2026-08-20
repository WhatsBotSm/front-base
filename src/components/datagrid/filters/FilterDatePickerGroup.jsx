import React, { useState, useEffect } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { Box } from "@mui/material";
import CustomButtons from "./CustomButtons";

const FilterDatePickerGroup = ({
  label,
  initialValue,
  onFilterChange,
  field,
  minDate,
  maxDate,
}) => {
  const [date, setDate] = useState(dayjs(initialValue || null));

  useEffect(() => {
    setDate(dayjs(initialValue || null));
  }, [initialValue]);

  const handleDateChange = (newDate) => {
    setDate(newDate);
    onFilterChange(field, newDate ? newDate.format("YYYY-MM-DD") : "");
  };

  const clearDate = () => {
    setDate(null);
    onFilterChange(field, "");
  };

  // Convertir minDate y maxDate a objetos dayjs si son strings válidos
  const minDateObj = minDate ? (dayjs(minDate).isValid() ? dayjs(minDate) : null) : null;
  const maxDateObj = maxDate ? (dayjs(maxDate).isValid() ? dayjs(maxDate) : null) : null;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <DatePicker
        label={label}
        value={date}
        timezone="UTC"
        onChange={handleDateChange}
        minDate={minDateObj}
        maxDate={maxDateObj}
        slotProps={{
          textField: {
            error: false,
          },
          popper: {
            onClose: () => {},
          },
        }}
        slots={{
          layout: (props) => (
            <Box sx={{ position: "relative" }}>
              {props.children}
              <CustomButtons onClear={clearDate} onClose={() => props.onClose()} />
            </Box>
          ),
        }}
        format="DD/MM/YYYY"
      />
    </LocalizationProvider>
  );
};

export default FilterDatePickerGroup;
