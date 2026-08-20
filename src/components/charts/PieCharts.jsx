import Theme from "@/contexts/ThemeContext";
import Chart from "react-apexcharts";

const PieChart = ({ series = [], options = [], type }) => {
  const { darkMode } = Theme();
  const chartKey = Date.now();

  const optionsPie = {
    // colors: ["#1A3636", "#40534C", "#677D6A", "#D6BD98", "#F2E9E4", "#F2E9E4", "#F2E9E4"],
    colors: ["#092635", "#1B4242", "#5C8374", "#9EC8B9", "#F4F9F4", "#F4F9F4", "#F4F9F4"],
    chart: {
      background: "transparent",
      toolbar: { show: true },
      animations: {
        enabled: true,
        speed: 800,
      },
    },
    legend: { position: "bottom" },
    tooltip: { fillSeriesColor: false },
    stroke: { width: 0 },
    theme: {
      mode: darkMode ? "dark" : "light",
      // monochrome: {
      //   enabled: true,
      //   shadeTo: darkMode ? 'light' : 'dark',
      //   shadeIntensity: .9,
      //   color: theme.palette.primary.main,
      // },
    },
    labels: options,
    plotOptions: {
      pie: {
        donut: { size: "60%" },
      },
    },
  };

  if (
    !Array.isArray(series) ||
    !Array.isArray(options) ||
    series.length === 0 ||
    options.length === 0 ||
    series.length !== options.length ||
    series.some((val) => typeof val !== "number") ||
    series.some((val) => val < 0) ||
    series.reduce((acc, val) => acc + val, 0) === 0
  ) {
    return null;
  }

  return (
    <Chart
      key={chartKey}
      options={optionsPie}
      series={series}
      type={type || "donut"}
      height="400px"
    />
  );
};

export default PieChart;
