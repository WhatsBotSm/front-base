import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  Stack,
  useMediaQuery,
  Typography,
} from "@mui/material";
import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuthUser, useIsAuthenticated, useSignOut } from "react-auth-kit";
import { SnackbarProvider } from "notistack";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProviderComponent, useTheme as useAppTheme } from "@/contexts/ThemeContext.jsx";
import { AppProvider, useApp } from "@/contexts/AppContext.jsx";
import { FirebaseProvider } from "@/contexts/FirebaseContext.jsx";
import { FirestoreProvider } from "@/contexts/FirestoreContext.jsx";
import { DomainProviders } from "@/contexts/DomainProviders.jsx";
import { NotificationProvider } from "@/contexts/notification/NotificationContext.jsx";
import NotificationPopup from "@/components/notification/NotificationPopup.jsx";
import BlankLayout from "@/layouts/blank/BlankLayout.jsx";
import Login from "@/views/authentication/Login.jsx";
import VerifyOTP from "@/views/authentication/otpVerificacion.jsx";
import AdminBotsPage from "@/views/admin/AdminBotsPage.jsx";
import { clearPendingAuthSession } from "@/views/authentication/auth/pendingAuthSession.js";
import "./App.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60 * 1000,
    },
  },
});

const navItems = [
  {
    label: "Dashboard",
    to: "/panel/dashboard",
    icon: <DashboardOutlinedIcon fontSize="small" />,
  },
  {
    label: "Modulo general",
    to: "/panel/modulo-general",
    icon: <AppsOutlinedIcon fontSize="small" />,
  },
  {
    label: "Admin bots",
    to: "/panel/admin",
    icon: <SmartToyOutlinedIcon fontSize="small" />,
  },
];

const MetricCard = ({ icon, label, value, note }) => (
  <Card className="glass-card template-card" elevation={0}>
    <CardContent>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
        <Box className="metric-icon">{icon}</Box>
        <Chip label={note} size="small" className="metric-chip" />
      </Stack>
      <Typography variant="h4" sx={{ mt: 2 }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        {label}
      </Typography>
    </CardContent>
  </Card>
);

const SidebarContent = ({ authState, onNavigate, onLogout }) => {
  const displayName =
    authState?.configbot?.namebot ||
    authState?.namebot ||
    authState?.username ||
    authState?.phone ||
    "Sesion activa";
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

  return (
    <>
      <Box className="template-brand">
        <Box className="brand-mark">WB</Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1 }}>
            Plantilla base
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Autenticacion con api-auth
          </Typography>
        </Box>
      </Box>

      <Stack spacing={1} sx={{ mt: 3 }}>
        {navItems.map((item) => (
          <Box
            key={item.to}
            component={NavLink}
            to={item.to}
            className={({ isActive }) => `sidebar-link${isActive ? " sidebar-link-active" : ""}`}
            onClick={onNavigate}
          >
            <Box className="sidebar-link-icon">{item.icon}</Box>
            <span>{item.label}</span>
          </Box>
        ))}
      </Stack>

      <Box sx={{ mt: "auto", pt: 3 }}>
        <Card className="template-card template-sidebar-card" elevation={0}>
          <CardContent>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box className="user-avatar">{initials || "AA"}</Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                  {displayName}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {authState?.role || "Administrador"}
                </Typography>
              </Box>
            </Stack>
            <Divider sx={{ my: 2 }} />
            <Button fullWidth variant="outlined" startIcon={<LogoutIcon />} onClick={onLogout}>
              Salir
            </Button>
          </CardContent>
        </Card>
      </Box>
    </>
  );
};

const RequireAuth = ({ children }) => {
  const isAuthenticated = useIsAuthenticated();
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

const TemplateLayout = () => {
  const auth = useAuthUser();
  const authState = typeof auth === "function" ? auth() : auth;
  const location = useLocation();
  const navigate = useNavigate();
  const signOut = useSignOut();
  const { clearSessionState } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width:1199px)");

  const handleLogout = async () => {
    clearPendingAuthSession();
    await clearSessionState();
    signOut();
    navigate("/auth/login", { replace: true });
  };

  return (
    <Box className="template-shell">
      {isMobile ? (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
        >
          <Box sx={{ width: 288, p: 2.5, height: "100%" }}>
            <Box className="template-sidebar" sx={{ height: "100%", display: "flex" }}>
              <SidebarContent
                authState={authState}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </Box>
          </Box>
        </Drawer>
      ) : (
        <Box className="template-sidebar">
          <SidebarContent
            authState={authState}
            onNavigate={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
        </Box>
      )}

      <Box className="template-content">
        <Box className="template-topbar">
          <Stack direction="row" spacing={1.5} alignItems="center">
            {isMobile && (
              <IconButton className="topbar-menu" onClick={() => setMobileOpen(true)}>
                <MenuIcon />
              </IconButton>
            )}
        <Box>
          <Typography variant="h6" sx={{ lineHeight: 1.1 }}>
            {location.pathname.includes("admin")
              ? "Admin multi-bot"
              : location.pathname.includes("modulo-general")
                ? "Modulo general"
                : "Dashboard"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {location.pathname.includes("admin")
              ? "Control central para N bots y despliegue operativo"
              : "Base reusable con autenticacion original por api-auth"}
          </Typography>
        </Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Chip icon={<SecurityOutlinedIcon />} label="Sesion activa" className="status-chip" />
            <Chip
              icon={<MarkEmailReadOutlinedIcon />}
              label={authState?.username || authState?.configbot?.namebot || "Usuario"}
              className="email-chip"
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
            >
              Salir
            </Button>
          </Stack>
        </Box>
        <Box className="template-main">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

const DashboardPage = () => (
  <Stack spacing={3.5}>
    <Box className="hero-panel glass-card">
      <Stack spacing={2}>
        <Chip icon={<RocketLaunchOutlinedIcon />} label="Base de arranque" className="hero-chip" />
        <Typography variant="h3" sx={{ maxWidth: 820 }}>
          Un front reutilizable que puedes clonar, conectar y poner en linea rapido.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760 }}>
          La plantilla conserva autenticacion real con `api-auth`, un dashboard de referencia y un
          modulo general para aterrizar cualquier proceso de negocio.
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip icon={<SecurityOutlinedIcon />} label="Auth original" />
          <Chip icon={<DashboardOutlinedIcon />} label="Dashboard" />
          <Chip icon={<AppsOutlinedIcon />} label="Modulo general" />
        </Stack>
      </Stack>
    </Box>

    <Box className="metrics-grid">
      <MetricCard
        icon={<SecurityOutlinedIcon />}
        label="Autenticacion base"
        value="api-auth"
        note="Listo"
      />
      <MetricCard
        icon={<DashboardOutlinedIcon />}
        label="Pantallas iniciales"
        value="3 vistas"
        note="Simple"
      />
      <MetricCard
        icon={<StorefrontOutlinedIcon />}
        label="Enfoque de negocio"
        value="Generico"
        note="Flexible"
      />
    </Box>

    <Box className="dashboard-grid">
      <Card className="glass-card template-card" elevation={0}>
        <CardContent>
          <Typography variant="h6">Flujo sugerido</Typography>
          <Stack spacing={1.5} sx={{ mt: 2 }}>
            <Box className="step-row">
              <Box className="step-badge">01</Box>
              <Box>
                <Typography variant="subtitle2">Autenticacion</Typography>
                <Typography variant="body2" color="text.secondary">
                  Conecta el login y OTP originales con tu backend.
                </Typography>
              </Box>
            </Box>
            <Box className="step-row">
              <Box className="step-badge">02</Box>
              <Box>
                <Typography variant="subtitle2">Dashboard</Typography>
                <Typography variant="body2" color="text.secondary">
                  Usa las cards y resumenes como primer tablero operativo.
                </Typography>
              </Box>
            </Box>
            <Box className="step-row">
              <Box className="step-badge">03</Box>
              <Box>
                <Typography variant="subtitle2">Modulo general</Typography>
                <Typography variant="body2" color="text.secondary">
                  Sustituye el formulario por el primer modulo real de la solucion.
                </Typography>
              </Box>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card className="glass-card template-card" elevation={0}>
        <CardContent>
          <Typography variant="h6">Lo que queda listo para operar</Typography>
          <Stack spacing={1.25} sx={{ mt: 2 }}>
            <Box className="check-row">
              <CheckCircleOutlineOutlinedIcon fontSize="small" />
              <Typography variant="body2">Rutas protegidas con auth-kit</Typography>
            </Box>
            <Box className="check-row">
              <CheckCircleOutlineOutlinedIcon fontSize="small" />
              <Typography variant="body2">Layout responsivo con sidebar y topbar</Typography>
            </Box>
            <Box className="check-row">
              <CheckCircleOutlineOutlinedIcon fontSize="small" />
              <Typography variant="body2">Base visual lista para branding por cliente</Typography>
            </Box>
            <Box className="check-row">
              <CheckCircleOutlineOutlinedIcon fontSize="small" />
              <Typography variant="body2">Punto de entrada unico para despliegue rapido</Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  </Stack>
);

const GeneralModulePage = () => {
  const formState = {
    projectName: "Nuevo proyecto",
    owner: "Equipo de producto",
    apiBase: "https://api.tu-dominio.com",
    status: "Configuracion inicial",
  };

  return (
    <Box className="module-grid">
      <Card className="glass-card template-card" elevation={0}>
        <CardContent>
          <Typography variant="h5">Modulo general</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Usa este modulo como punto de partida para la entidad principal del negocio.
          </Typography>

          <Stack spacing={2} component="form" sx={{ mt: 3 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Este espacio queda listo para enlazar tu primer CRUD o formulario real.
              </Typography>
            </Box>
            <Card className="module-config-card" elevation={0}>
              <Stack spacing={2}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Configuracion base
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formState.projectName} | {formState.owner} | {formState.apiBase} |{" "}
                  {formState.status}
                </Typography>
                <Button variant="contained" size="large">
                  Guardar configuracion
                </Button>
              </Stack>
            </Card>
          </Stack>
        </CardContent>
      </Card>

      <Stack spacing={2.5}>
        <Card className="glass-card template-card" elevation={0}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Vista rapida
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Box className="deploy-row">
                <Typography variant="body2">Proyecto</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {formState.projectName}
                </Typography>
              </Box>
              <Box className="deploy-row">
                <Typography variant="body2">Responsable</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {formState.owner}
                </Typography>
              </Box>
              <Box className="deploy-row">
                <Typography variant="body2">API</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
                  {formState.apiBase}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card className="glass-card template-card" elevation={0}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Checklist del modulo
            </Typography>
            <Stack spacing={1.25} sx={{ mt: 2 }}>
              <Box className="check-row">
                <CheckCircleOutlineOutlinedIcon fontSize="small" />
                <Typography variant="body2">Crear entidades y endpoints reales</Typography>
              </Box>
              <Box className="check-row">
                <CheckCircleOutlineOutlinedIcon fontSize="small" />
                <Typography variant="body2">Conectar formularios y tablas</Typography>
              </Box>
              <Box className="check-row">
                <CheckCircleOutlineOutlinedIcon fontSize="small" />
                <Typography variant="body2">Activar validaciones y permisos</Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
};

const RootRedirect = () => {
  const isAuthenticated = useIsAuthenticated();
  return <Navigate to={isAuthenticated() ? "/panel" : "/auth/login"} replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />
    <Route path="/auth" element={<BlankLayout />}>
      <Route index element={<Navigate to="/auth/login" replace />} />
      <Route path="login" element={<Login />} />
      <Route path="verify" element={<VerifyOTP />} />
      <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Route>
    <Route
      path="/panel"
      element={
        <RequireAuth>
          <TemplateLayout />
        </RequireAuth>
      }
    >
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="modulo-general" element={<GeneralModulePage />} />
      <Route path="admin" element={<AdminBotsPage />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const AppProviders = ({ children }) => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <FirebaseProvider>
        <FirestoreProvider>
          <SnackbarProvider maxSnack={3}>
            <NotificationProvider>{children}</NotificationProvider>
          </SnackbarProvider>
        </FirestoreProvider>
      </FirebaseProvider>
    </AppProvider>
  </QueryClientProvider>
);

const AppThemeShell = ({ children }) => {
  const { theme } = useAppTheme();

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MuiThemeProvider>
  );
};

function App() {
  return (
    <ThemeProviderComponent>
      <AppThemeShell>
        <AppProviders>
          <DomainProviders>
            <AppRoutes />
            <NotificationPopup />
          </DomainProviders>
        </AppProviders>
      </AppThemeShell>
    </ThemeProviderComponent>
  );
}

export default App;
