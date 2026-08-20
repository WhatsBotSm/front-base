import { createTheme } from "@mui/material/styles";
import { alpha } from "@mui/material/styles";
import typography from "./Typography";
import { shadows } from "./Shadows";
import { lightPalette, darkPalette, radius, brand } from "./tokens";

const shared = (palette) => ({
  direction: "ltr",
  palette,
  typography,
  shadows,
  shape: { borderRadius: radius.md },
  transitions: {
    duration: { shortest: 120, shorter: 160, short: 200, standard: 240, complex: 320 },
    easing: {
      easeInOut: "cubic-bezier(0.2, 0.7, 0.2, 1)",
      easeOut: "cubic-bezier(0.0, 0, 0.2, 1)",
      easeIn: "cubic-bezier(0.4, 0, 1, 1)",
      sharp: "cubic-bezier(0.4, 0, 0.6, 1)",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: palette.background.default,
          backgroundImage:
            palette.mode === "dark"
              ? `radial-gradient(circle at top left, ${alpha("#38C697", 0.14)}, transparent 34%), radial-gradient(circle at top right, ${alpha("#FFFFFF", 0.04)}, transparent 30%), linear-gradient(180deg, ${alpha("#141414", 0.98)}, ${alpha("#1C1C1C", 0.96)})`
              : `radial-gradient(circle at top left, ${alpha("#38C697", 0.08)}, transparent 34%), radial-gradient(circle at top right, ${alpha("#1F2C27", 0.05)}, transparent 28%), linear-gradient(180deg, ${alpha("#FFFFFF", 0.98)}, ${alpha("#F9FAF9", 0.96)})`,
          backgroundAttachment: "fixed",
          color: palette.text.primary,
          "*::-webkit-scrollbar": { width: 10, height: 10 },
          "*::-webkit-scrollbar-thumb": {
            background: palette.divider,
            borderRadius: 10,
          },
          "*::-webkit-scrollbar-thumb:hover": { background: palette.grey[400] },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: alpha(palette.background.paper, palette.mode === "dark" ? 0.82 : 0.9),
          backgroundImage: "none",
          border: `1px solid ${alpha(palette.divider, palette.mode === "dark" ? 0.75 : 0.65)}`,
          borderRadius: radius.md,
          backdropFilter: "blur(16px) saturate(1.1)",
          WebkitBackdropFilter: "blur(16px) saturate(1.1)",
        },
        elevation9: { boxShadow: shadows[9] },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: alpha(palette.background.paper, palette.mode === "dark" ? 0.84 : 0.88),
          borderRadius: radius.md,
          border: `1px solid ${alpha(palette.divider, palette.mode === "dark" ? 0.6 : 0.68)}`,
          boxShadow: shadows[1],
          transition: "box-shadow .2s, border-color .2s, background-color .2s",
          backdropFilter: "blur(14px) saturate(1.08)",
          WebkitBackdropFilter: "blur(14px) saturate(1.08)",
          "&:hover": {
            boxShadow: shadows[2],
            borderColor: alpha(palette.primary.main, 0.22),
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 18, "&:last-child": { paddingBottom: 18 } } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true, variant: "contained", size: "medium" },
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          paddingInline: 14,
          paddingBlock: 8,
          fontWeight: 600,
          letterSpacing: "0.01em",
          boxShadow: "none",
          "&:hover": { boxShadow: shadows[1] },
        },
        containedPrimary: {
          boxShadow: `0 4px 10px -6px ${brand.main}66`,
          "&:hover": { backgroundColor: brand.hover },
        },
        outlined: {
          borderColor: palette.divider,
          "&:hover": { borderColor: palette.primary.main, background: palette.action.hover },
        },
        text: { "&:hover": { background: palette.action.hover } },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          "&:hover": { background: palette.action.hover },
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined", size: "small", fullWidth: true },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          backgroundColor: palette.mode === "dark" ? palette.background.paper : "transparent",
          transition: "box-shadow .18s, border-color .18s, background .18s",
          "& fieldset": { borderColor: palette.divider },
          "&:hover fieldset": { borderColor: palette.grey[300] },
          "&.Mui-focused": {
            backgroundColor: palette.background.paper,
            boxShadow: `0 0 0 1px ${palette.primary.main}`,
          },
          "&.Mui-focused fieldset": {
            borderColor: `${palette.primary.main} !important`,
            borderWidth: "1px !important",
          },
        },
        input: { padding: "9px 12px" },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: palette.text.secondary, "&.Mui-focused": { color: palette.primary.main } },
      },
    },
    MuiSelect: {
      styleOverrides: { outlined: { padding: "10px 12px" } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.8125rem",
          minHeight: 40,
          borderRadius: radius.pill,
          padding: "8px 14px",
          color: palette.text.secondary,
          "&.Mui-selected": {
            color: palette.primary.main,
            background: palette.action.selected,
          },
          "&:hover": { color: palette.primary.main, background: palette.action.hover },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 40 },
        indicator: { display: "none" },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: radius.pill, fontWeight: 600, fontSize: "0.75rem", height: 24 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: palette.grey[600],
          color: "#fff",
          borderRadius: radius.xs,
          fontSize: "0.72rem",
          padding: "6px 8px",
        },
        arrow: { color: palette.grey[600] },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: palette.divider } } },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${palette.divider}`,
          fontSize: "0.875rem",
          padding: "14px 16px",
        },
        head: {
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          fontSize: "0.6875rem",
          fontWeight: 700,
          color: palette.text.secondary,
          background: palette.background.elevated,
          borderBottom: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: { root: { "&:hover": { background: palette.action.hover } } },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          border: "none",
          borderRight: `1px solid ${alpha(palette.divider, palette.mode === "dark" ? 0.6 : 0.7)}`,
          backgroundColor: alpha(palette.background.paper, palette.mode === "dark" ? 0.9 : 0.84),
          backgroundImage: "none",
          backdropFilter: "blur(18px) saturate(1.12)",
          WebkitBackdropFilter: "blur(18px) saturate(1.12)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: alpha(palette.background.default, 0.75),
          boxShadow: "none",
          backdropFilter: "saturate(1.2) blur(14px)",
          WebkitBackdropFilter: "saturate(1.2) blur(14px)",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          marginBottom: 2,
          padding: "8px 10px",
          "&:hover": { background: palette.action.hover, color: palette.primary.main },
          "&.Mui-selected": {
            background: palette.action.selected,
            color: palette.primary.main,
            "&:hover": { background: palette.action.selected },
          },
        },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          background: "transparent",
          color: palette.text.disabled,
          fontSize: "0.6875rem",
          fontWeight: 700,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          lineHeight: "26px",
          padding: "14px 14px 6px",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: radius.md,
          border: `1px solid ${alpha(palette.divider, palette.mode === "dark" ? 0.7 : 0.65)}`,
          boxShadow: shadows[4],
          marginTop: 6,
          backgroundColor: alpha(palette.background.paper, palette.mode === "dark" ? 0.88 : 0.94),
          backdropFilter: "blur(14px) saturate(1.08)",
          WebkitBackdropFilter: "blur(14px) saturate(1.08)",
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { borderRadius: radius.xs, margin: "2px 6px", fontSize: "0.875rem" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: radius.lg,
          boxShadow: shadows[5],
          backgroundColor: alpha(palette.background.paper, palette.mode === "dark" ? 0.9 : 0.96),
          backdropFilter: "blur(18px) saturate(1.08)",
          WebkitBackdropFilter: "blur(18px) saturate(1.08)",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: radius.sm, border: `1px solid ${palette.divider}` },
        standardInfo: { background: palette.info.light, color: palette.info.dark },
        standardSuccess: { background: palette.success.light, color: palette.success.dark },
        standardError: { background: palette.error.light, color: palette.error.dark },
        standardWarning: { background: palette.warning.light, color: palette.warning.dark },
      },
    },
    MuiSkeleton: { styleOverrides: { root: { borderRadius: radius.xs } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: radius.pill, height: 6 } } },
  },
});

export const whatsBotSmTheme = createTheme(shared(lightPalette));
export const darkElegantTheme = createTheme(shared(darkPalette));
