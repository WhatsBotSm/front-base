import { useTheme } from "@mui/material/styles";
import Theme from "@/contexts/ThemeContext";
import Chart from "react-apexcharts";

const PolarAreaChart = ({ series, options }) => {
  const theme = useTheme();
  const { darkMode } = Theme();

  const formatLabels = (options) => {
    return options.map((label) => `Día ${label}`);
  };

  const optionsPolarArea = {
    colors: ["#1A3636", "#40534C", "#677D6A", "#D6BD98", "#F2E9E4", "#F2E9E4", "#F2E9E4"],
    // colors: ['#092635', '#1B4242', '#5C8374', '#9EC8B9', '#F4F9F4', '#F4F9F4', '#F4F9F4'],
    chart: {
      background: "#fffffff00",
    },
    labels: formatLabels(options || []),
    fill: {
      opacity: 1,
    },
    yaxis: {
      show: false,
    },
    legend: {
      position: "bottom",
      labels: {
        colors: theme.palette.text.secondary,
      },
    },
    plotOptions: {
      polarArea: {
        rings: {
          strokeWidth: 0,
        },
        spokes: {
          strokeWidth: 0,
        },
      },
    },
    tooltip: {
      fillSeriesColor: false,
    },
    theme: {
      mode: darkMode ? "dark" : "light",
      // monochrome: {
      //   enabled: true,
      //   shadeTo: darkMode ? 'light' : 'dark',
      //   shadeIntensity: .5,
      //   color: theme.palette.primary.main,
      // },
    },
  };

  return <Chart options={optionsPolarArea} series={series} type="polarArea" height="400px" />;
};

export default PolarAreaChart;
