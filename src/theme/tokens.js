export const brand = {
  main: "#18D0A2",
  hover: "#11B48C",
  dark: "#0A7A63",
  darker: "#071A22",
  softLight: "rgba(24,208,162,0.16)",
  softerLight: "rgba(24,208,162,0.08)",
  softDark: "rgba(24,208,162,0.24)",
  softerDark: "rgba(24,208,162,0.12)",
};

export const semantic = {
  success: "#18D0A2",
  warning: "#F5C76F",
  error: "#FF7E6B",
  info: "#7EA7C7",
};

export const radius = {
  xs: 6,
  sm: 8,
  md: 10,
  lg: 12,
  pill: 999,
};

export const spacing = 8;

export const font = {
  family: '"Inter", "Manrope", system-ui, sans-serif',
  mono: '"IBM Plex Mono", "JetBrains Mono", monospace',
};

export const lightPalette = {
  mode: "light",
  primary: { main: brand.main, light: brand.softLight, dark: brand.dark, contrastText: "#06111A" },
  secondary: { main: "#E7EBEF", light: "#F7F9FA", dark: "#A6B0B8", contrastText: "#0B1320" },
  success: { main: semantic.success, light: "#E6FBF4", dark: "#0A7A63", contrastText: "#06111A" },
  info: { main: "#4F79A5", light: "#EDF5FC", dark: "#27486B", contrastText: "#06111A" },
  error: { main: semantic.error, light: "#FFF0EC", dark: "#D95649", contrastText: "#06111A" },
  warning: { main: semantic.warning, light: "#FFF7E8", dark: "#C9932D", contrastText: "#06111A" },
  itemsg: { main: "#E7EBEF", light: "#F7F9FA", dark: "#A6B0B8", contrastText: "#0B1320" },
  grey: {
    100: "#FAFBFC",
    200: "#EEF2F6",
    300: "#D7E0E8",
    400: "#B8C4CF",
    500: "#8792A1",
    600: "#0B1320",
  },
  background: { default: "#F3F6F8", paper: "#FFFFFF", elevated: "#F8FAFC" },
  text: { primary: "#0B1320", secondary: "#5F6B78", disabled: "#90A0AE" },
  divider: "#DDE4EA",
  action: {
    hover: "rgba(11,19,32,0.05)",
    selected: "rgba(24,208,162,0.10)",
    disabledBackground: "rgba(11,19,32,0.12)",
  },
};

export const darkPalette = {
  mode: "dark",
  primary: {
    main: "#18D0A2",
    light: "rgba(24,208,162,0.08)",
    dark: "#0A7A63",
    contrastText: "#051017",
  },
  secondary: { main: "#132235", light: "#1A2E43", dark: "#0A1420", contrastText: "#EAF3FF" },
  success: {
    main: "#18D0A2",
    light: "rgba(24,208,162,0.08)",
    dark: "#0A7A63",
    contrastText: "#051017",
  },
  info: {
    main: "#7EA7C7",
    light: "rgba(126,167,199,0.08)",
    dark: "#35546F",
    contrastText: "#EAF3FF",
  },
  error: {
    main: "#FF7E6B",
    light: "rgba(255,126,107,0.08)",
    dark: "#B64F41",
    contrastText: "#051017",
  },
  warning: {
    main: "#F5C76F",
    light: "rgba(245,199,111,0.08)",
    dark: "#B48630",
    contrastText: "#051017",
  },
  grey: {
    100: "#08111B",
    200: "#0B1622",
    300: "#112131",
    400: "#163145",
    500: "#8DA3B8",
    600: "#EDF5FF",
  },
  background: { default: "#07111D", paper: "#0D1724", elevated: "#102031" },
  text: { primary: "#EAF3FF", secondary: "#9DB0C6", disabled: "#6D8095" },
  divider: "#163145",
  action: {
    hover: "rgba(255,255,255,0.05)",
    selected: "rgba(24,208,162,0.14)",
    disabledBackground: "rgba(255,255,255,0.08)",
  },
};

export default { brand, semantic, radius, spacing, font, lightPalette, darkPalette };
