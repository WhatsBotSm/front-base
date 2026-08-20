import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
import Theme from "@/contexts/ThemeContext";
import Chart from "react-apexcharts";

const Grafico = ({ options = [], series = [] }) => {
  const theme = useTheme();
  const { darkMode } = Theme();
  const chartKey = Date.now();
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const total = series.reduce((acc, val) => acc + val, 0);
    const porcentajes = series.map((valor) => ((valor / total) * 100).toFixed(2));
    setChartData(porcentajes);
  }, [series, darkMode]);

  const optionsradialchart = {
    // colors: ["#1A3636", "#40534C", "#677D6A", "#D6BD98", "#F2E9E4", "#F2E9E4", "#F2E9E4"],
    colors: ["#092635", "#1B4242", "#5C8374", "#9EC8B9", "#F4F9F4", "#F4F9F4", "#F4F9F4"],

    chart: {
      background: "transparent",
      animations: {
        enabled: true,
        speed: 800,
      },
      toolbar: {
        show: true,
      },
      foreColor: theme.palette.text.primary,
    },
    plotOptions: {
      radialBar: {
        dataLabels: {
          show: true,
          name: {
            fontSize: "20px",
          },
          value: {
            fontSize: "14px",
          },
          total: {
            show: true,
            label: "Total",
            formatter: () => {
              const total = series.reduce((acc, val) => acc + (Number(val) || 0), 0);
              return (total / 4).toFixed(2);
            },
          },
        },
        hollow: {
          size: "30%",
          background: "transparent",
        },
        track: {
          background: darkMode ? "#88888810" : "#88888820",
          margin: 1,
        },
      },
    },
    theme: {
      mode: darkMode ? "dark" : "light",
      // monochrome: {
      //   enabled: true,
      //   shadeTo: darkMode ? 'light' : 'dark',
      //   shadeIntensity: 0.7,
      //   color: theme.palette.primary.main,
      // },
    },
    labels: options,
    tooltip: {
      fillSeriesColor: false,
      enabled: true,
      y: {
        formatter: (value, { seriesIndex }) => series[seriesIndex],
      },
    },
  };

  if (
    !Array.isArray(series) ||
    !Array.isArray(options) ||
    series.length === 0 ||
    options.length === 0 ||
    chartData.length === 0
  ) {
    return null;
  }

  return (
    <div className="chart-container">
      <Chart
        key={chartKey}
        options={optionsradialchart}
        series={chartData}
        type="radialBar"
        height="400px"
      />
    </div>
  );
};

export default Grafico;
