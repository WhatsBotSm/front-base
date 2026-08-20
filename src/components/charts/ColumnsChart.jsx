import Theme from "@/contexts/ThemeContext";
import Chart from "react-apexcharts";

const Grafico = ({ options, series, horizontal, distributed }) => {
  const { darkMode } = Theme();
  const primary = "#09b97e";
  const secondary = "#14543c";

  const optionscolumnchart = {
    chart: {
      background: "#fffffff00",
      toolbar: {
        show: true,
      },
    },
    colors: [primary, secondary],
    plotOptions: {
      bar: {
        horizontal: horizontal || false,
        barHeight: "80%",
        columnWidth: "70%",
        borderRadius: [20],
        borderRadiusApplication: "end",
        borderRadiusWhenStacked: "all",
        distributed: distributed || false,
      },
    },
    stroke: {
      show: false,
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "14px",
        fontWeight: "normal",
      },
    },
    legend: {
      show: false,
    },
    grid: {
      borderColor: "rgba(0,0,0,0.1)",
      strokeDashArray: 0,
      xaxis: {
        lines: {
          show: false,
        },
      },
    },
    yaxis: {
      tickAmount: 6,
    },
    xaxis: {
      categories: options,
      axisBorder: {
        show: true,
      },
    },
    theme: {
      mode: darkMode ? "dark" : "light",
    },
  };

  const seriescolumnchart = [
    {
      name: "Interacciones",
      data: series,
    },
  ];

  return (
    <Chart options={optionscolumnchart} series={seriescolumnchart} type="bar" height="400px" />
  );
};

export default Grafico;
