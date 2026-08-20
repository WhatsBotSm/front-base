import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Grid,
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  Chip,
  Divider,
  Switch,
} from "@mui/material";
import { useTheme } from "@/contexts/ThemeContext";

// components
import PageContainer from "@/components/container/PageContainer";
import Logo from "@/layouts/full/shared/logo/Logo";
import AuthLogin from "./auth/AuthLogin";
import { IconShieldLock, IconBolt, IconFingerprint } from "@tabler/icons";

const Login2 = () => {
  const [animateLogo, setAnimateLogo] = useState(true);
  const { theme, darkMode, toggleDarkMode } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimateLogo(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <PageContainer title="Login" description="Acceso premium con autenticación original">
      <Box className="elite-auth-page">
        <Box className="login-ambient login-ambient-a" />
        <Box className="login-ambient login-ambient-b" />

        <Grid container spacing={3} className="elite-auth-layout">
          <Grid item xs={12} lg={7}>
            <Card className="elite-auth-panel glass-card" elevation={0}>
              <CardContent>
                <Stack spacing={3}>
                  <Box>
                    <Chip
                      className="auth-pill"
                      label="Seguridad financiera"
                    />
                    <Typography variant="h2" sx={{ mt: 2, maxWidth: 640 }}>
                      Acceso seguro con una experiencia visual de nivel enterprise.
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1.5, maxWidth: 660 }}>
                      Conservamos la autenticación original con `api-auth`, pero la envolvemos en
                      una interfaz más elegante, contundente y lista para presentar a clientes
                      exigentes.
                    </Typography>
                  </Box>

                  <Box className="elite-auth-glow" />

                  <Box className="elite-auth-form-shell">
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        mb: 3,
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <Box
                        sx={{
                          animation: animateLogo ? "logoAnimation 1.6s ease-out" : "none",
                          "@keyframes logoAnimation": {
                            "0%": { transform: "scale(0.82)", opacity: 0 },
                            "50%": { transform: "scale(1.08)", opacity: 1 },
                            "100%": { transform: "scale(1)", opacity: 1 },
                          },
                        }}
                      >
                        <Logo sx={{ width: "100%", height: "auto" }} />
                      </Box>
                    </Box>

                    <AuthLogin
                      title="Ingresa a la plataforma"
                      subtext={
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          Un flujo de acceso rápido, seguro y listo para conectar con tu backend.
                        </Typography>
                      }
                      subtitle={
                        <Stack direction="row" spacing={1} justifyContent="center" mt={3}>
                          <Typography
                            color={theme.palette.text.secondary}
                            variant="h6"
                            fontWeight="500"
                          >
                            ¿No tienes un Chat Bot?
                          </Typography>
                          <Typography
                            component={Link}
                            to="https://whatsbotsm.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            fontWeight="700"
                            sx={{ textDecoration: "none", color: theme.palette.primary.main }}
                          >
                            Contrata aquí
                          </Typography>
                        </Stack>
                      }
                    />
                  </Box>

                  <Divider className="elite-auth-divider" sx={{ my: 0.5 }} />

                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip
                      icon={<IconShieldLock size={16} />}
                      label="Sesión protegida"
                      className="elite-chip"
                    />
                    <Chip
                      icon={<IconFingerprint size={16} />}
                      label="OTP original"
                      className="elite-chip"
                    />
                    <Chip
                      icon={<IconBolt size={16} />}
                      label="Listo para desplegar"
                      className="elite-chip"
                    />
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={5}>
            <Box className="elite-auth-rail">
              <Box>
                <Typography variant="overline" className="elite-auth-kicker">
                  Plataforma financiera
                </Typography>
                <Typography variant="h3" sx={{ mt: 1 }}>
                  Una capa visual sobria, luminosa y de alta confianza.
                </Typography>
              </Box>

              <Card className="elite-auth-visual-card" elevation={0}>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Capas del acceso
                  </Typography>
                  <Box className="fintech-stat-grid" sx={{ mt: 2 }}>
                    <Box className="fintech-stat">
                      <Typography variant="body2" color="text.secondary">
                        Autenticación
                      </Typography>
                      <strong>api-auth</strong>
                    </Box>
                    <Box className="fintech-stat">
                      <Typography variant="body2" color="text.secondary">
                        Verificación
                      </Typography>
                      <strong>OTP segura</strong>
                    </Box>
                    <Box className="fintech-stat">
                      <Typography variant="body2" color="text.secondary">
                        Panel
                      </Typography>
                      <strong>Enterprise</strong>
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              <Card className="elite-auth-visual-card" elevation={0}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Box className="fintech-signal">
                      <Box className="fintech-signal-dot" />
                      <Typography variant="body2" color="text.primary">
                        Interfaz construida para percibirse premium desde el primer vistazo.
                      </Typography>
                    </Box>
                    <Box className="elite-auth-note">
                      <Typography variant="body2" color="text.secondary">
                        Los fondos, brillos y superficies están pensados para presentar la
                        aplicación como una solución financiera moderna, no como una app genérica.
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label="Negocio"
                  className="elite-chip"
                />
                <Chip
                  label="Operación"
                  className="elite-chip"
                />
                <Chip
                  label="Escalable"
                  className="elite-chip"
                />
              </Stack>

              <Typography variant="body2" color="text.secondary">
                Todo el acceso sigue enlazado al login original. Solo cambiamos la presencia visual
                para que la experiencia se sienta de alto valor.
              </Typography>
            </Box>

            <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 2 }}>
              <Typography variant="h6" sx={{ color: theme.palette.text.primary }}>
                Modo oscuro
              </Typography>
              <Switch
                checked={darkMode}
                onChange={toggleDarkMode}
                inputProps={{ "aria-label": "switch to dark mode" }}
              />
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};

export default Login2;
