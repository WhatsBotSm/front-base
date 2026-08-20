import React from "react";
import { useTheme } from "@mui/material/styles";
import Theme from "@/contexts/ThemeContext";
import Chart from "react-apexcharts";

const LineChart = ({ series, options }) => {
  const theme = useTheme();
  const { darkMode } = Theme();

  // Generar el rango de horas a partir de las categorías
  const generateTimeRange = (hours) => {
    return hours.map((hour) => `${hour} hrs`);
  };

  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.dark;

  const optionsLineChart = {
    chart: {
      background: "#fffffff00",
      zoom: {
        enabled: false,
      },
      toolbar: {
        show: true,
      },
    },
    stroke: {
      curve: "smooth",
      width: 5,
    },
    colors: [primaryColor, secondaryColor],
    markers: {
      hover: {
        size: 6,
      },
    },
    xaxis: {
      categories: generateTimeRange(options),
      labels: {
        style: {
          colors: theme.palette.text.secondary,
          fontSize: "12px",
        },
      },
    },
    yaxis: {
      tickAmount: 4,
      labels: {
        style: {
          colors: theme.palette.text.secondary,
          fontSize: "12px",
        },
      },
    },
    theme: {
      mode: darkMode ? "dark" : "light",
    },
  };

  return <Chart options={optionsLineChart} series={series} type="line" height="400px" />;
};

export default LineChart;
