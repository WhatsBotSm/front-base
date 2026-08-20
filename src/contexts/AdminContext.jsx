import React, { createContext, useState, useMemo, useCallback } from "react";
import {
  createUser,
  updateUser,
  deleteUser,
  upPerfil,
  delPerfil,
  createPerfil,
  createModulo,
  getallModulo,
  updateModulo,
  deleteWeb,
  createDetalleModulo,
  getallDetalleModulos,
  updateDetalleModulo,
  deleteDetalleModulo,
  createPermiso,
  getallPermisos,
  updatePermiso,
  deletePermiso,
} from "@/servicios/api/admin";
import { getCollection } from "@/servicios/firebase/firestore.js";

export const AdminContext = createContext();

export const AdminProvider = (props) => {
  const [listaUsuarios, setListaUsuarios] = useState(new Map());
  const [listaPerfiles, setListaPerfiles] = useState([]);
  const [listaModulos, setListaModulos] = useState([]);
  const [listaDetalleModulos, setListaDetalleModulos] = useState([]);
  const [listaPermisos, setListaPermisos] = useState([]);

  const [currentUsers, setCurrentUsers] = useState(null);
  const [currentPerfil, setCurrentPerfil] = useState(null);
  const [currentModulo, setCurrentModulo] = useState(null);
  const [currentDetalleModulo, setCurrentDetalleModulo] = useState(null);
  const [currentPermiso, setCurrentPermiso] = useState(null);

  // ----------------------------------------------------------------//

  const getAllUser = useCallback(async (collectionName, condition) => {
    try {
      if (!collectionName) return;
      const resultado = await getCollection(collectionName, condition);
      if (Array.isArray(resultado)) {
        const listaUsuariosMap = new Map();
        let items = Array.from(listaUsuarios.values());
        [...items, ...resultado].forEach((user) => {
          listaUsuariosMap.set(user.userbot, user);
        });
        setListaUsuarios(listaUsuariosMap);
      }
    } catch (error) {
      console.error("Error fetching getAllUser", error);
      throw error;
    }
  }, []);

  const createAdminUser = useCallback(
    async (token, body) => {
      try {
        const resultado = await createUser(token, body);
        return resultado;
      } catch (error) {
        console.error("Error al crear el usuario:", error);
        throw new Error("Error al crear el usuario");
      }
    },
    [getAllUser],
  );

  const updtUser = useCallback(
    async (token, body) => {
      try {
        const resultado = await updateUser(token, body);
        // setCurrentUsers(resultado);
        // await getAllUser(token, body.datos.idbot);
        return resultado;
      } catch (error) {
        console.error("Error al actualizar el administrador:", error);
        throw new Error("Error al actualizar el administrador");
      }
    },
    [getAllUser],
  );

  const deleteAdminUser = useCallback(
    async (token, userbot_id) => {
      try {
        const resultado = await deleteUser(token, userbot_id);
        await getAllUser(token, userbot_id);
        return resultado;
      } catch (error) {
        console.error("Error al eliminar el administrador:", error);
        throw new Error("Error al eliminar el administrador");
      }
    },
    [getAllUser],
  );

  // ----------------------------------------------------------------//

  const getAllPerfiles = useCallback(async (collectionName, condition) => {
    try {
      if (!collectionName) return;
      const resultado = await getCollection(collectionName, condition);
      if (Array.isArray(resultado)) {
        const llistaPerfilesMap = new Map();
        let items = Array.from(listaPerfiles.values());
        [...items, ...resultado].forEach((perfil) => {
          llistaPerfilesMap.set(perfil.perfil_acess_id, perfil);
        });
        setListaPerfiles(llistaPerfilesMap);
      }
    } catch (error) {
      console.error("Error fetching getAllUser", error);
      throw error;
    }
  }, []);

  const createPerfilAcces = useCallback(
    async (token, body) => {
      try {
        const resultado = await createPerfil(token, body);
        return resultado;
      } catch (error) {
        console.error("Error al crear el perfil de acceso:", error);
        throw new Error("Error al crear el perfil de acceso");
      }
    },
    [getAllPerfiles],
  );

  const updatePerfil = useCallback(
    async (token, perfil_acess_id, body) => {
      try {
        const resultado = await upPerfil(token, perfil_acess_id, body);
        setCurrentPerfil(resultado);
        await getAllPerfiles(token);
        return resultado;
      } catch (error) {
        console.error("Error al actualizar el perfil de acceso:", error);
        throw new Error("Error al actualizar el perfil de acceso");
      }
    },
    [getAllPerfiles],
  );

  const deletePerfilAcces = useCallback(
    async (token, perfil_acess_id) => {
      try {
        const resultado = await delPerfil(token, perfil_acess_id);
        await getAllPerfiles(token);
        return resultado;
      } catch (error) {
        console.error("Error al eliminar el perfil de acceso:", error);
        throw new Error("Error al eliminar el perfil de acceso");
      }
    },
    [getAllPerfiles],
  );

  // ----------------------------------------------------------------//

  const getAllWeb = useCallback(async (token, perfil_bot_id) => {
    try {
      const resultado = await getallModulo(token, perfil_bot_id);
      setListaModulos(resultado);
    } catch (error) {
      console.error("Error al obtener webpaths:", error);
      setListaModulos([]);
      throw new Error("Error al obtener webpaths");
    }
  }, []);

  const createWeb = useCallback(
    async (token, body) => {
      try {
        const resultado = await createModulo(token, body);
        return resultado;
      } catch (error) {
        console.error("Error al crear el webpath:", error);
        throw new Error("Error al crear el webpath");
      }
    },
    [getAllWeb],
  );

  const upModulo = useCallback(
    async (token, perfil_modulo_id, body) => {
      try {
        const resultado = await updateModulo(token, perfil_modulo_id, body);
        setCurrentModulo(resultado);
        return resultado;
      } catch (error) {
        console.error("Error al actualizar el webpath:", error);
        throw new Error("Error al actualizar el webpath");
      }
    },
    [getAllWeb],
  );

  const deleteModulo = useCallback(async (token, webpath) => {
    try {
      const resultado = await deleteWeb(token, webpath);
      return resultado;
    } catch (error) {
      console.error("Error al eliminar la ruta:", error);
      throw new Error("Error al eliminar la ruta: ");
    }
  }, []);

  // ----------------------------------------------------------------//

  const getDetalleModulos = useCallback(async (token, perfil_modulo_id) => {
    try {
      const resultado = await getallDetalleModulos(token, perfil_modulo_id);
      setListaDetalleModulos(resultado);
    } catch (error) {
      console.error("Error al obtener rutas:", error);
      setListaDetalleModulos([]);
      throw new Error("Error al obtener rutas");
    }
  }, []);

  const createDetalleModulos = useCallback(
    async (token, body) => {
      try {
        const resultado = await createDetalleModulo(token, body);
        return resultado;
      } catch (error) {
        console.error("Error al crear la ruta:", error);
        throw new Error("Error al crear la ruta");
      }
    },
    [getDetalleModulos],
  );

  const updtDetalleModulo = useCallback(async (token, detalle_perfil_id, body) => {
    let perfil_id = detalle_perfil_id;
    try {
      const resultado = await updateDetalleModulo(token, perfil_id, body);
      setCurrentDetalleModulo(resultado);
      return resultado;
    } catch (error) {
      console.error("Error al actualizar la ruta:", error);
      throw new Error("Error al actualizar la ruta");
    }
  }, []);

  const delDetalleModulo = useCallback(async (token, detalle_perfil_id) => {
    try {
      const resultado = await deleteDetalleModulo(token, detalle_perfil_id);

      return resultado;
    } catch (error) {
      console.error("Error al eliminar la ruta:", error);
      throw new Error("Error al eliminar la ruta: ");
    }
  }, []);

  // ----------------------------------------------------------------//

  const getPermisos = useCallback(async (token, userbot_id) => {
    try {
      const resultado = await getallPermisos(token, userbot_id);
      setListaPermisos(resultado);
    } catch (error) {
      console.error("Error al obtener permisos:", error);
      setListaPermisos([]);
      throw new Error("Error al obtener permisos");
    }
  }, []);

  const createPermisos = useCallback(
    async (token, body) => {
      try {
        const resultado = await createPermiso(token, body);
        return resultado;
      } catch (error) {
        console.error("Error al crear permiso:", error);
        throw new Error("Error al crear permiso");
      }
    },
    [getPermisos],
  );

  const updtPermisos = useCallback(
    async (token, acceso_id, body) => {
      try {
        const resultado = await updatePermiso(token, acceso_id, body);
        setCurrentPermiso(resultado);
        await getPermisos(token, body.datos.userbot_id);
        return resultado;
      } catch (error) {
        console.error("Error al actualizar el permiso:", error);
        throw new Error("Error al actualizar el permiso");
      }
    },
    [getPermisos],
  );

  const delPermisos = useCallback(
    async (token, acceso_id, userbot_id) => {
      try {
        const resultado = await deletePermiso(token, acceso_id);
        await getPermisos(token, userbot_id);
        return resultado;
      } catch (error) {
        console.error("Error al eliminar permiso:", error);
        throw new Error("Error al eliminar permiso: ");
      }
    },
    [getPermisos],
  );

  // ----------------------------------------------------------------//

  const value = useMemo(
    () => ({
      listaUsuarios,
      setListaUsuarios,
      listaPerfiles,
      setListaPerfiles,
      listaModulos,
      setListaModulos,
      listaDetalleModulos,
      setListaDetalleModulos,
      listaPermisos,
      setListaPermisos,
      currentUsers,
      setCurrentUsers,
      currentPerfil,
      setCurrentPerfil,
      currentModulo,
      setCurrentModulo,
      currentDetalleModulo,
      setCurrentDetalleModulo,
      currentPermiso,
      setCurrentPermiso,
      getAllUser,
      createAdminUser,
      updtUser,
      deleteAdminUser,
      getAllPerfiles,
      createPerfilAcces,
      updatePerfil,
      deletePerfilAcces,
      getAllWeb,
      createWeb,
      upModulo,
      deleteModulo,
      getDetalleModulos,
      createDetalleModulos,
      updtDetalleModulo,
      delDetalleModulo,
      getPermisos,
      createPermisos,
      updtPermisos,
      delPermisos,
    }),
    [
      listaUsuarios,
      setListaUsuarios,
      listaPerfiles,
      setListaPerfiles,
      listaModulos,
      setListaModulos,
      listaDetalleModulos,
      setListaDetalleModulos,
      listaPermisos,
      setListaPermisos,
      currentUsers,
      setCurrentUsers,
      currentPerfil,
      setCurrentPerfil,
      currentModulo,
      setCurrentModulo,
      currentDetalleModulo,
      setCurrentDetalleModulo,
      currentPermiso,
      setCurrentPermiso,
      getAllUser,
      createAdminUser,
      updtUser,
      deleteAdminUser,
      getAllPerfiles,
      createPerfilAcces,
      updatePerfil,
      deletePerfilAcces,
      getAllWeb,
      createWeb,
      upModulo,
      deleteModulo,
      getDetalleModulos,
      createDetalleModulos,
      updtDetalleModulo,
      delDetalleModulo,
      getPermisos,
      createPermisos,
      updtPermisos,
      delPermisos,
    ],
  );

  return <AdminContext.Provider value={value} {...props} />;
};

export const useAdmin = () => {
  const context = React.useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin debe estar dentro del proveedor AdminContext");
  }
  return context;
};
