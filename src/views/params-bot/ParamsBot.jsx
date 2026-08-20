import { useEffect, useState } from "react";
import PageContainer from "@/components/container/PageContainer";
import Param from "./params/Param";
import { PATH_AUTH } from "@/routes/Paths";
import { RequireAuth } from "react-auth-kit";
import RegistrarAsesor from "@/components/app/asesor/RegistrarAsesor";
import ListaAsesor from "@/components/app/asesor/ListaAsesor";
import { ParamsBotProvider, useParamsBot } from "@/contexts/ParamsBotContext";
import {
  Container,
  Box,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  MenuItem,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

export default function ConfigBot() {
  return (
    <RequireAuth loginPath={PATH_AUTH.login.path.nav}>
      <ParamsBotProvider>
        <ConfigWithTabs />
      </ParamsBotProvider>
    </RequireAuth>
  );
}

const ConfigWithTabs = () => {
  const [currentTab, setCurrentTab] = useState("configuracion");

  const handleChangeTab = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const CONFIG_TABS = [
    {
      value: "configuracion",
      label: "Configurar Respuestas del Bot",
      component: <ConfigBotContent />,
    },
    {
      value: "Registrar",
      label: "Registrar Asesor",
      component: <RegistrarAsesor />,
    },
    {
      value: "Lista",
      label: "Lista Asesores",
      component: <ListaAsesor />,
    },
  ];

  return (
    <PageContainer
      title="Gestión del Bot"
      description="Administra la configuración y comportamiento de tu chat-bot"
    >
      <Container>
        <Stack key="config-tabs" spacing={2}>
          <Tabs
            value={currentTab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
          >
            {CONFIG_TABS.map((tab) => (
              <Tab disableRipple key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>

          {CONFIG_TABS.map((tab) => {
            const isMatched = tab.value === currentTab;
            return isMatched && <Box key={tab.value}>{tab.component}</Box>;
          })}
        </Stack>
      </Container>
    </PageContainer>
  );
};

const ConfigBotContent = () => {
  const { getConfigParams, listaParams, token } = useParamsBot();
  const [filteredParams, setFilteredParams] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("todos");

  const status_prm = ["todos", "activo", "inactivo"];

  useEffect(() => {
    if (token) {
      getConfigParams();
    }
  }, [token]);

  useEffect(() => {
    // Aplicar filtros
    let filtered = listaParams;

    // Filtrar por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(
        (param) => param.name?.toLowerCase().includes(searchTerm.toLowerCase()),
        // || param.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    // Filtrar por estado
    if (selectedStatus !== "todos") {
      filtered = filtered.filter((param) => (param.status || "Sin categoría") === selectedStatus);
    }

    setFilteredParams(filtered);
  }, [listaParams, searchTerm, selectedStatus]);

  return (
    <Box>
      {/* Barra de filtros */}
      <Box
        sx={{
          mb: 3,
          p: { xs: 2, md: 2.5 },
          bgcolor: "background.paper",
          borderRadius: 2,
          border: (theme) => `1px solid ${theme.palette.divider}`,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
          <TextField
            label="Buscar respuesta"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre..."
            sx={{ flex: 1, minWidth: 220 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            select
            label="Estado"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            sx={{ minWidth: 220 }}
          >
            {status_prm.map((status) => (
              <MenuItem key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="body2" color="text.secondary">
            {filteredParams.length} de {listaParams.length} mostrados
          </Typography>
        </Box>
      </Box>

      {/* Lista de filtrada */}
      {filteredParams.length > 0 ? (
        filteredParams.map(({ item, name, description, status }, index) => (
          <Param
            item={item}
            name={name}
            description={description}
            indexParam={index}
            key={`${index}-config-param-name-${name.toLowerCase().trim().replace(/\s+/g, "-")}`}
            status={status}
          />
        ))
      ) : (
        <Box
          sx={{
            textAlign: "center",
            p: 4,
            bgcolor: "background.paper",
            borderRadius: 2,
            border: (theme) => `1px dashed ${theme.palette.divider}`,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No se encontraron parámetros que coincidan con los filtros aplicados.
          </Typography>
        </Box>
      )}
    </Box>
  );
};
