import React, { useState, useEffect } from "react";
import { Grid, Box, Card, CardContent, Stack, Typography, Chip } from "@mui/material";
import { useTheme } from "@/contexts/ThemeContext";
// components
import PageContainer from "@/components/container/PageContainer";
import Logo from "@/layouts/full/shared/logo/Logo";
import AuthOtp from "./auth/AuthOtp";
import { IconShieldLock, IconClock, IconBolt } from "@tabler/icons";

const VerifyOTP = () => {
  const [animateLogo, setAnimateLogo] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    setAnimateLogo(true);
    const timer = setTimeout(() => {
      setAnimateLogo(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <PageContainer title="Verifica OTP" description="Verificación segura de acceso">
      <Box className="elite-auth-page">
        <Box className="login-ambient login-ambient-a" />
        <Box className="login-ambient login-ambient-b" />

        <Grid container spacing={3} className="elite-auth-layout">
          <Grid item xs={12} lg={6}>
            <Card className="elite-auth-panel glass-card" elevation={0}>
              <CardContent>
                <Stack spacing={3}>
                  <Box>
                    <Chip
                      className="auth-pill"
                      label="Verificación reforzada"
                    />
                    <Typography variant="h2" sx={{ mt: 2, maxWidth: 620 }}>
                      Confirma el acceso con una experiencia visual de nivel ejecutivo.
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1.5, maxWidth: 660 }}>
                      El OTP sigue funcionando con el flujo original. Solo cambiamos la forma de
                      presentarlo para que la validación se sienta crítica, sólida y confiable.
                    </Typography>
                  </Box>

                  <Box className="elite-auth-glow" />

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
                        animation: animateLogo ? "logoAnimation 1.5s ease-out" : "none",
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

                  <AuthOtp
                    title="Ingresa el código"
                    subtext="La confirmación final protege la sesión antes de abrir el panel."
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={6}>
            <Box className="elite-auth-rail">
              <Box>
                <Typography variant="overline" className="elite-auth-kicker">
                  Seguridad de sesión
                </Typography>
                <Typography variant="h3" sx={{ mt: 1 }}>
                  Un segundo factor con presencia premium y lectura inmediata.
                </Typography>
              </Box>

              <Card className="elite-auth-visual-card" elevation={0}>
                <CardContent>
                  <Stack spacing={2}>
                    <Box className="fintech-signal">
                      <Box className="fintech-signal-dot" />
                      <Typography variant="body2" color="text.primary">
                        Cada código valida identidad, sesión y acceso al panel.
                      </Typography>
                    </Box>

                    <Box className="fintech-stat-grid">
                      <Box className="fintech-stat">
                        <Typography variant="body2" color="text.secondary">
                          Capa
                        </Typography>
                        <strong>OTP</strong>
                      </Box>
                      <Box className="fintech-stat">
                        <Typography variant="body2" color="text.secondary">
                          Tiempo
                        </Typography>
                        <strong>60s</strong>
                      </Box>
                      <Box className="fintech-stat">
                        <Typography variant="body2" color="text.secondary">
                          Sesión
                        </Typography>
                        <strong>Activa</strong>
                      </Box>
                    </Box>

                    <Box className="elite-auth-note">
                      <Typography variant="body2" color="text.secondary">
                        Diseñado para que el usuario perciba un entorno de validación serio, moderno
                        y en línea con soluciones financieras de alto estándar.
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              <Card className="elite-auth-visual-card" elevation={0}>
                <CardContent>
                  <Stack spacing={1.5}>
                    <Chip
                      icon={<IconShieldLock size={16} />}
                      label="Canal verificado"
                      className="elite-chip"
                    />
                    <Chip
                      icon={<IconClock size={16} />}
                      label="Validación inmediata"
                      className="elite-chip"
                    />
                    <Chip
                      icon={<IconBolt size={16} />}
                      label="Interfaz elegante"
                      className="elite-chip"
                    />
                  </Stack>
                </CardContent>
              </Card>

              <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                El acceso se mantiene igual por dentro, pero la experiencia se percibe más
                sofisticada, más confiable y más preparada para una presentación ejecutiva.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};

export default VerifyOTP;
