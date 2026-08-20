import React, { useState, useMemo } from "react";
import {
  Box,
  Checkbox,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useApp } from "@/contexts/AppContext.jsx";
import useFirestore from "@/hooks/firestore.jsx";
const DetallePermisos = ({ perfil_access_id, routeView }) => {
  const [expanded, setExpanded] = useState({});
  const { App, configCollections, resolveCollectionPath } = useApp();
  const { acces_userbot } = configCollections || {};

  const dynamicRefPermisos = useMemo(() => {
    return resolveCollectionPath(acces_userbot?.collectionName, {
      perfil: perfil_access_id,
      routeView,
    });
  }, [acces_userbot?.collectionName, perfil_access_id, routeView, resolveCollectionPath]);
  const collectionPermisos = useMemo(
    () => ({
      ...acces_userbot,
      collectionName: dynamicRefPermisos,
      filters: [],
      realTime: false,
    }),
    [acces_userbot, dynamicRefPermisos, configCollections],
  );
  const {
    rowsMap: permisosView,
    isLoading,
    fetchRows,
    lastVisible,
    error,
  } = useFirestore(collectionPermisos);
  // if (isLoading) return <Typography>Loading...</Typography>;
  // if (error) return <Typography>Error: {error.message}</Typography>;
  // if (!permisosView || permisosView.size === 0) {
  //   return null;
  // }
  const submodsulos = {};
  const permisos = Array.from(permisosView.values());
  permisos.map((permiso) => {
    const modulo = permiso.route.replace("#/", "").split("/")[0];
    submodsulos[modulo] = submodsulos[modulo] || [];
    submodsulos[modulo].push(permiso);
  });

  const permisosFake = ["permiso1", "permiso2", "permiso3"];

  const defaultChecked = {
    permiso1: { Consultar: true, Agregar: false, Actualizar: true },
    permiso2: { Consultar: false, Agregar: true, Actualizar: true },
    permiso3: { Consultar: true, Agregar: true, Actualizar: false },
  };

  return (
    <TableRow>
      <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
        <Collapse in={expanded[routeView]} timeout="auto" unmountOnExit>
          <Box sx={{ margin: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Permisos para módulo: {routeView}
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Permiso</TableCell>
                  <TableCell align="center">Consultar</TableCell>
                  <TableCell align="center">Agregar</TableCell>
                  <TableCell align="center">Actualizar</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.keys(submodsulos).map((permiso) => (
                  <TableRow key={permiso}>
                    <TableCell>{permiso}</TableCell>
                    {["Consultar", "Agregar", "Actualizar"].map((accion) => (
                      <TableCell align="center" key={accion}>
                        <Checkbox defaultChecked={defaultChecked[permiso]?.[accion] || false} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Collapse>
      </TableCell>
    </TableRow>
  );
};

export default DetallePermisos;
