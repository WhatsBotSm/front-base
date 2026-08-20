import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import CloudDoneOutlinedIcon from "@mui/icons-material/CloudDoneOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PauseCircleOutlineOutlinedIcon from "@mui/icons-material/PauseCircleOutlineOutlined";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { Helmet } from "react-helmet";

const CHANNELS = ["WhatsApp", "Web", "Telegram", "Instagram"];
const ENVIRONMENTS = ["Produccion", "Staging", "Sandbox"];

const seedBots = [
  {
    id: "bot-01",
    name: "Cobros Elite",
    tenant: "Fintech Norte",
    channel: "WhatsApp",
    environment: "Produccion",
    version: "v2.4.1",
    owner: "Operaciones",
    queue: 12,
    uptime: 99.98,
    active: true,
    status: "Operativo",
    lastSync: "Hace 4 min",
    webhook: "Conectado",
  },
  {
    id: "bot-02",
    name: "Onboarding Pro",
    tenant: "Banco Origen",
    channel: "Web",
    environment: "Staging",
    version: "v2.3.7",
    owner: "Growth",
    queue: 5,
    uptime: 99.61,
    active: true,
    status: "Observacion",
    lastSync: "Hace 18 min",
    webhook: "Conectado",
  },
  {
    id: "bot-03",
    name: "Mesa Segura",
    tenant: "Crédito Prime",
    channel: "Telegram",
    environment: "Produccion",
    version: "v2.4.0",
    owner: "Soporte",
    queue: 0,
    uptime: 98.75,
    active: false,
    status: "Pausado",
    lastSync: "Hace 1 h",
    webhook: "Pendiente",
  },
];

const blankBot = {
  name: "",
  tenant: "",
  channel: CHANNELS[0],
  environment: ENVIRONMENTS[0],
  version: "v1.0.0",
  owner: "",
  queue: 0,
  uptime: 99.5,
  active: true,
};

const statusMeta = {
  Operativo: { tone: "ok", label: "Operativo" },
  Observacion: { tone: "warn", label: "Observacion" },
  Pausado: { tone: "err", label: "Pausado" },
};

const formatNumber = (value) => new Intl.NumberFormat("es-MX").format(value);
const formatUptime = (value) => `${value.toFixed(2)}%`;
const botInitials = (name) =>
  name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);

const statusChipClass = (status) => `admin-pill ${statusMeta[status]?.tone || "warn"}`;

const AdminMetric = ({ icon, label, value, note }) => (
  <Card className="glass-card template-card bot-admin-card" elevation={0}>
    <CardContent>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
        <Box className="metric-icon">{icon}</Box>
        <Chip size="small" label={note} className="metric-chip" />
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

const AdminBotsPage = () => {
  const [bots, setBots] = useState(seedBots);
  const [createForm, setCreateForm] = useState(blankBot);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draftBot, setDraftBot] = useState(null);

  const selectedBotCount = bots.length;
  const activeBots = bots.filter((bot) => bot.active).length;
  const pausedBots = bots.filter((bot) => !bot.active).length;
  const connectedBots = bots.filter((bot) => bot.webhook === "Conectado").length;
  const averageUptime = bots.reduce((acc, bot) => acc + bot.uptime, 0) / bots.length;
  const totalQueue = bots.reduce((acc, bot) => acc + bot.queue, 0);
  const healthScore = Math.round((averageUptime + activeBots * 0.5 + connectedBots * 0.5) / 2);

  const selectedStatus = useMemo(
    () => bots.find((bot) => bot.id === draftBot?.id)?.status || draftBot?.status || "Operativo",
    [bots, draftBot],
  );

  const openEditor = (bot) => {
    setDraftBot(bot);
    setDialogOpen(true);
  };

  const closeEditor = () => {
    setDialogOpen(false);
    setDraftBot(null);
  };

  const updateBot = (id, patch) => {
    setBots((current) => current.map((bot) => (bot.id === id ? { ...bot, ...patch } : bot)));
  };

  const toggleBot = (id) => {
    setBots((current) =>
      current.map((bot) => {
        if (bot.id !== id) return bot;
        const active = !bot.active;
        return {
          ...bot,
          active,
          status: active ? "Operativo" : "Pausado",
          webhook: active ? "Conectado" : "Pendiente",
          lastSync: active ? "Hace 1 min" : bot.lastSync,
        };
      }),
    );
  };

  const syncBot = (id) => {
    const now = new Date();
    const stamp = now.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });

    updateBot(id, {
      lastSync: `Hoy ${stamp}`,
      webhook: "Conectado",
      status: "Operativo",
      active: true,
    });
  };

  const handleCreateBot = (event) => {
    event.preventDefault();
    const nextIndex = bots.length + 1;
    const id = `bot-${String(nextIndex).padStart(2, "0")}`;

    const newBot = {
      id,
      name: createForm.name.trim() || `Bot ${nextIndex}`,
      tenant: createForm.tenant.trim() || "Nuevo tenant",
      channel: createForm.channel,
      environment: createForm.environment,
      version: createForm.version.trim() || "v1.0.0",
      owner: createForm.owner.trim() || "Operaciones",
      queue: Number(createForm.queue) || 0,
      uptime: Number(createForm.uptime) || 99.5,
      active: createForm.active,
      status: createForm.active ? "Operativo" : "Pausado",
      lastSync: "Hace un momento",
      webhook: createForm.active ? "Conectado" : "Pendiente",
    };

    setBots((current) => [newBot, ...current]);
    setCreateForm(blankBot);
  };

  const handleSaveEditor = () => {
    if (!draftBot) return;

    setBots((current) =>
      current.map((bot) =>
        bot.id === draftBot.id
          ? {
              ...bot,
              ...draftBot,
              status: draftBot.active ? "Operativo" : "Pausado",
              webhook: draftBot.active ? "Conectado" : "Pendiente",
            }
          : bot,
      ),
    );
    closeEditor();
  };

  return (
    <Box className="bot-admin-page">
      <Helmet>
        <title>Admin multi-bot</title>
        <meta
          name="description"
          content="Consola maestra para controlar N bots, estados, colas, despliegues y sincronizacion."
        />
      </Helmet>

      <Card className="glass-card template-card bot-admin-hero" elevation={0}>
        <CardContent>
          <Grid container spacing={3} alignItems="stretch">
            <Grid item xs={12} xl={8}>
              <Stack spacing={2.25}>
                <Chip
                  icon={<SmartToyOutlinedIcon />}
                  label="Control maestro multi-bot"
                  className="hero-chip"
                />
                <Typography variant="h3" sx={{ maxWidth: 800 }}>
                  Administra N bots desde una sola consola, con una lectura clara de estado,
                  colas, salud y despliegue.
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 780 }}>
                  Esta vista conserva el enfoque premium de la plantilla y te deja un punto de
                  entrada inmediato para operar múltiples bots, conectarlos a nuevos clientes y
                  escalar sin rearmar la base del front.
                </Typography>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip icon={<VerifiedUserOutlinedIcon />} label="Auth original api-auth" />
                  <Chip icon={<SpeedOutlinedIcon />} label="Operacion en tiempo real" />
                  <Chip icon={<CloudDoneOutlinedIcon />} label="Ready for deployment" />
                </Stack>
              </Stack>
            </Grid>

            <Grid item xs={12} xl={4}>
              <Box className="bot-admin-summary">
                <Box className="bot-admin-signal">
                  <Box className="fintech-signal-dot" />
                  <Typography variant="body2" sx={{ color: "#dffdf5" }}>
                    {selectedBotCount} bots definidos, {activeBots} activos y {pausedBots} en pausa.
                  </Typography>
                </Box>

                <Stack spacing={1.5} sx={{ mt: 2 }}>
                  <Box className="bot-admin-mini">
                    <Typography variant="caption" color="text.secondary">
                      Flujo
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      Control ejecutivo
                    </Typography>
                  </Box>
                  <Box className="bot-admin-mini">
                    <Typography variant="caption" color="text.secondary">
                      Enlace
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      api-auth + panel premium
                    </Typography>
                  </Box>
                  <Box className="bot-admin-mini">
                    <Typography variant="caption" color="text.secondary">
                      Estado general
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      {healthScore}% de salud operativa
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box className="bot-admin-metrics">
        <AdminMetric
          icon={<SmartToyOutlinedIcon />}
          label="Bots registrados"
          value={formatNumber(selectedBotCount)}
          note="Multi-tenant"
        />
        <AdminMetric
          icon={<PlayArrowOutlinedIcon />}
          label="Bots activos"
          value={formatNumber(activeBots)}
          note="En linea"
        />
        <AdminMetric
          icon={<AutorenewRoundedIcon />}
          label="Cola total"
          value={formatNumber(totalQueue)}
          note="Procesando"
        />
        <AdminMetric
          icon={<CloudDoneOutlinedIcon />}
          label="Disponibilidad media"
          value={formatUptime(averageUptime)}
          note="SLA"
        />
      </Box>

      <Box className="bot-admin-grid">
        <Card className="glass-card template-card bot-admin-card" elevation={0}>
          <CardContent>
            <Typography variant="h6">Alta rápida de bot</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              Crea un nuevo bot en segundos y deja lista su estructura básica para conectar API,
              webhooks y estado operativo.
            </Typography>

            <Box component="form" onSubmit={handleCreateBot} className="bot-admin-form">
              <Box className="bot-admin-form-grid" sx={{ mt: 3 }}>
                <TextField
                  label="Nombre del bot"
                  value={createForm.name}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, name: event.target.value }))
                  }
                  fullWidth
                />
                <TextField
                  label="Tenant / Cliente"
                  value={createForm.tenant}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, tenant: event.target.value }))
                  }
                  fullWidth
                />
                <TextField
                  select
                  label="Canal"
                  value={createForm.channel}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, channel: event.target.value }))
                  }
                  fullWidth
                >
                  {CHANNELS.map((channel) => (
                    <MenuItem key={channel} value={channel}>
                      {channel}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  label="Entorno"
                  value={createForm.environment}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, environment: event.target.value }))
                  }
                  fullWidth
                >
                  {ENVIRONMENTS.map((environment) => (
                    <MenuItem key={environment} value={environment}>
                      {environment}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Version"
                  value={createForm.version}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, version: event.target.value }))
                  }
                  fullWidth
                />
                <TextField
                  label="Owner"
                  value={createForm.owner}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, owner: event.target.value }))
                  }
                  fullWidth
                />
                <TextField
                  type="number"
                  label="Cola"
                  value={createForm.queue}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, queue: event.target.value }))
                  }
                  fullWidth
                />
                <TextField
                  type="number"
                  label="Uptime %"
                  inputProps={{ step: "0.01", min: 0, max: 100 }}
                  value={createForm.uptime}
                  onChange={(event) =>
                    setCreateForm((current) => ({ ...current, uptime: event.target.value }))
                  }
                  fullWidth
                />
              </Box>

              <Box className="bot-admin-actions" sx={{ mt: 2.5 }}>
                <Stack direction="row" alignItems="center" spacing={1.25}>
                  <Switch
                    checked={createForm.active}
                    onChange={(event) =>
                      setCreateForm((current) => ({ ...current, active: event.target.checked }))
                    }
                  />
                  <Typography variant="body2" color="text.secondary">
                    Bot activo al crear
                  </Typography>
                </Stack>
                <Button type="submit" variant="contained" startIcon={<AddRoundedIcon />}>
                  Crear bot
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={() => setCreateForm(blankBot)}
                >
                  Limpiar
                </Button>
              </Box>
            </Box>

            <Divider sx={{ my: 2.5, borderColor: "rgba(141, 163, 184, 0.14)" }} />

            <Stack spacing={1.4}>
              <Box className="bot-admin-check">
                <VerifiedUserOutlinedIcon fontSize="small" />
                <Typography variant="body2">Autenticacion preservada con api-auth.</Typography>
              </Box>
              <Box className="bot-admin-check">
                <CloudDoneOutlinedIcon fontSize="small" />
                <Typography variant="body2">Listo para conectar webhooks y despliegue.</Typography>
              </Box>
              <Box className="bot-admin-check">
                <SpeedOutlinedIcon fontSize="small" />
                <Typography variant="body2">Escala de 1 a N bots sin cambiar la base.</Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card className="glass-card template-card bot-admin-card" elevation={0}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
              <Box>
                <Typography variant="h6">Flota de bots</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Estado, canal, uptime y acciones rapidas para operar la flota.
                </Typography>
              </Box>
              <Chip label={`${connectedBots} conectados`} className="status-chip" />
            </Stack>

            <Box sx={{ mt: 2 }}>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, Math.max(0, healthScore))}
                sx={{
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: "rgba(141, 163, 184, 0.18)",
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #18d0a2 0%, #7ea7c7 100%)",
                  },
                }}
              />
            </Box>

            <TableContainer className="bot-admin-table-wrap" sx={{ mt: 2.5 }}>
              <Table className="bot-admin-table" size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Bot</TableCell>
                    <TableCell>Tenant</TableCell>
                    <TableCell>Canal</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell align="right">Uptime</TableCell>
                    <TableCell align="right">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bots.map((bot) => {
                    const initials = botInitials(bot.name);
                    return (
                      <TableRow key={bot.id} hover>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box className="user-avatar" sx={{ width: 40, height: 40 }}>
                              {initials || "BT"}
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {bot.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {bot.environment} | {bot.version}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {bot.tenant}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Owner: {bot.owner}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.6}>
                            <Chip size="small" label={bot.channel} className="status-chip" />
                            <Typography variant="caption" color="text.secondary">
                              Webhook {bot.webhook}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            className={statusChipClass(bot.status)}
                            label={statusMeta[bot.status]?.label || bot.status}
                          />
                          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>
                            {bot.lastSync}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                            {formatUptime(bot.uptime)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Cola {formatNumber(bot.queue)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <IconButton size="small" onClick={() => syncBot(bot.id)}>
                              <AutorenewRoundedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => openEditor(bot)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => toggleBot(bot.id)}>
                              {bot.active ? (
                                <PauseCircleOutlineOutlinedIcon fontSize="small" />
                              ) : (
                                <PlayArrowOutlinedIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <Box className="bot-admin-empty" sx={{ mt: 2.5 }}>
              Controla N bots desde esta misma pantalla: alta, pausa, reactivacion, sincronizacion
              y edicion ejecutiva en segundos.
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Box className="bot-admin-grid" sx={{ mt: 2 }}>
        <Card className="glass-card template-card bot-admin-card" elevation={0}>
          <CardContent>
            <Typography variant="h6">Ciclo de despliegue</Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Box className="step-row">
                <Box className="step-badge">01</Box>
                <Box>
                  <Typography variant="subtitle2">Define el bot</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completa nombre, tenant, canal y entorno.
                  </Typography>
                </Box>
              </Box>
              <Box className="step-row">
                <Box className="step-badge">02</Box>
                <Box>
                  <Typography variant="subtitle2">Sincroniza acceso</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Conecta webhooks, valida salud y revisa colas.
                  </Typography>
                </Box>
              </Box>
              <Box className="step-row">
                <Box className="step-badge">03</Box>
                <Box>
                  <Typography variant="subtitle2">Publica y escala</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Duplica la configuración para N bots sin rehacer el front.
                  </Typography>
                </Box>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card className="glass-card template-card bot-admin-card" elevation={0}>
          <CardContent>
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="h6">Checklist operativo</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Estado y acciones recomendadas para mantener la flota lista.
                </Typography>
              </Box>
              <WarningAmberRoundedIcon sx={{ color: "#f5c76f" }} />
            </Stack>

            <Stack spacing={1.35} sx={{ mt: 2 }}>
              <Box className="bot-admin-check">
                <VerifiedUserOutlinedIcon fontSize="small" />
                <Typography variant="body2">Mantener api-auth como autenticacion original.</Typography>
              </Box>
              <Box className="bot-admin-check">
                <CloudDoneOutlinedIcon fontSize="small" />
                <Typography variant="body2">Alinear canales y webhooks por tenant.</Typography>
              </Box>
              <Box className="bot-admin-check">
                <SmartToyOutlinedIcon fontSize="small" />
                <Typography variant="body2">Clonar la configuracion base para nuevos bots.</Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Dialog
        open={dialogOpen}
        onClose={closeEditor}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 5,
            background: "linear-gradient(180deg, rgba(13, 23, 36, 0.98), rgba(13, 23, 36, 0.92))",
            border: "1px solid rgba(141, 163, 184, 0.14)",
            boxShadow: "0 30px 80px rgba(0, 0, 0, 0.45)",
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box className="metric-icon">
              <EditOutlinedIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Edicion ejecutiva
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {draftBot?.name} | Estado {selectedStatus}
              </Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <DialogContent>
          {draftBot && (
            <Box className="bot-admin-form-grid" sx={{ mt: 1.5 }}>
              <TextField
                label="Nombre del bot"
                value={draftBot.name}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, name: event.target.value }))
                }
                fullWidth
              />
              <TextField
                label="Tenant"
                value={draftBot.tenant}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, tenant: event.target.value }))
                }
                fullWidth
              />
              <TextField
                select
                label="Canal"
                value={draftBot.channel}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, channel: event.target.value }))
                }
                fullWidth
              >
                {CHANNELS.map((channel) => (
                  <MenuItem key={channel} value={channel}>
                    {channel}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Entorno"
                value={draftBot.environment}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, environment: event.target.value }))
                }
                fullWidth
              >
                {ENVIRONMENTS.map((environment) => (
                  <MenuItem key={environment} value={environment}>
                    {environment}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Owner"
                value={draftBot.owner}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, owner: event.target.value }))
                }
                fullWidth
              />
              <TextField
                label="Version"
                value={draftBot.version}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, version: event.target.value }))
                }
                fullWidth
              />
              <TextField
                type="number"
                label="Cola"
                value={draftBot.queue}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, queue: Number(event.target.value) }))
                }
                fullWidth
              />
              <TextField
                type="number"
                label="Uptime %"
                inputProps={{ step: "0.01", min: 0, max: 100 }}
                value={draftBot.uptime}
                onChange={(event) =>
                  setDraftBot((current) => ({ ...current, uptime: Number(event.target.value) }))
                }
                fullWidth
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mr: "auto" }}>
            <Switch
              checked={Boolean(draftBot?.active)}
              onChange={(event) =>
                setDraftBot((current) => ({ ...current, active: event.target.checked }))
              }
            />
            <Typography variant="body2" color="text.secondary">
              Bot activo
            </Typography>
          </Stack>
          <Button variant="outlined" onClick={closeEditor}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleSaveEditor}>
            Guardar cambios
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminBotsPage;
