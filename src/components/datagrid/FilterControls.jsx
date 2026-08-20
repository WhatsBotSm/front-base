import React, { useMemo, useState } from "react";
import { Box, Button, Collapse, Paper, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { IconAdjustmentsHorizontal, IconX } from "@tabler/icons";
import FilterTextField from "./filters/FilterTextField";
import FilterSelect from "./filters/FilterSelect";
import FilterDatePicker from "./filters/FilterDatePicker";
import FilterDatePickerGroup from "./filters/FilterDatePickerGroup";
import dayjs from "dayjs";

const FilterControls = ({
  filters,
  onFilterChange,
  onResetFilters,
  customFilters = null,
  children,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [mobileOpen, setMobileOpen] = useState(false);
  let mapFilters = new Map();
  filters.forEach((filter) => {
    mapFilters.set(filter.field, filter);
  });
  let arrFilters = Array.from(mapFilters.values());
  const activeFiltersCount = useMemo(
    () =>
      arrFilters.filter(
        (filter) => filter.value !== "" && filter.value !== null && filter.value !== undefined,
      ).length,
    [arrFilters],
  );

  const filterFields = (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          sm: "repeat(auto-fit, minmax(220px, 1fr))",
        },
        gap: 1.25,
        flex: 1,
      }}
    >
      {customFilters}
      {arrFilters.map((filter, index) => {
        switch (filter.type) {
          case "text":
            return (
              <FilterTextField
                key={`${filter.field}-${index}`}
                label={filter.label}
                value={filter.value}
                onChange={(e) => onFilterChange(filter.field, e.target.value)}
              />
            );
          case "select":
            return (
              <FilterSelect
                key={`${filter.field}-${index}`}
                field={filter.field}
                label={filter.label}
                value={filter.value}
                options={filter.options}
                onChange={(e) => onFilterChange(filter.field, e.target.value)}
              />
            );
          case "date":
            return (
              <FilterDatePicker
                key={`${filter.field}-${index}`}
                label={filter.label}
                value={filter.value ? dayjs(filter.value) : null}
                onChange={(date) =>
                  onFilterChange(filter.field, date ? date.format("YYYY-MM-DD") : "")
                }
                onClear={() => onFilterChange(filter.field, "")}
              />
            );
          case "date-group":
            return (
              <FilterDatePickerGroup
                key={`${filter.field}-${index}`}
                label={filter.label}
                initialValue={filter.value}
                onFilterChange={onFilterChange}
                field={filter.field}
                minDate={
                  filter.field === "fecha_fin" ? mapFilters.get("fecha_inicio").value : undefined
                }
                maxDate={
                  filter.field === "fecha_inicio" ? mapFilters.get("fecha_fin").value : undefined
                }
              />
            );
          default:
            return null;
        }
      })}
    </Box>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 2,
        p: { xs: 1.25, sm: 1.5 },
        border: (theme) => `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
      }}
    >
      {isMobile ? (
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant={mobileOpen || activeFiltersCount > 0 ? "contained" : "outlined"}
              color="primary"
              startIcon={<IconAdjustmentsHorizontal size={18} />}
              onClick={() => setMobileOpen((current) => !current)}
              sx={{ flex: 1, justifyContent: "space-between" }}
            >
              {activeFiltersCount > 0 ? `Filtros (${activeFiltersCount})` : "Filtros"}
            </Button>
            {arrFilters.length > 0 && (
              <Button
                variant="text"
                color="inherit"
                onClick={onResetFilters}
                startIcon={<IconX size={16} />}
              >
                Limpiar
              </Button>
            )}
          </Stack>

          {children ? (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1,
                "& > *": { width: "100%" },
              }}
            >
              {children}
            </Box>
          ) : null}

          <Collapse in={mobileOpen} timeout="auto" unmountOnExit>
            <Stack spacing={1.25}>
              <Typography variant="caption" color="text.secondary">
                Ajusta tus filtros y el grid se actualiza al momento.
              </Typography>
              {filterFields}
            </Stack>
          </Collapse>
        </Stack>
      ) : (
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ xs: "stretch", md: "center" }}
        >
          {filterFields}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            sx={{
              alignSelf: { xs: "stretch", md: "center" },
              width: { xs: "100%", md: "auto" },
              "& > *": {
                width: { xs: "100%", sm: "auto" },
              },
            }}
          >
            {arrFilters.length > 0 && (
              <Button variant="outlined" onClick={onResetFilters} fullWidth>
                Limpiar
              </Button>
            )}
            {children}
          </Stack>
        </Stack>
      )}
    </Paper>
  );
};

export default FilterControls;
