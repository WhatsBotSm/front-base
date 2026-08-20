import axios from "./apiClient";
const baseAPI = "/admindash";

const RUTAS = {
  //**************************************************************************************** */

  adduser: "/usuario/nuevo", // Ruta para añadir un nuevo usuario
  alluser: "/usuarios", // Ruta para obtener todos los usuarios por idbot
  usersbybot: "/usuarios_bot",
  updateuser: "/usuario", // Ruta para actualizar usuario administrativo
  deleteuser: "/usuario", // Ruta para eliminar usuario administrativo

  //**************************************************************************************** */

  addperfil: "/acceso/perfil/nuevo", // Ruta para añadir un nuevo perfil de acceso
  selperfiles: "/acceso/perfil", // Ruta para seleccionar perfiles por idbot
  editperfiles: "/acceso/perfil", // Ruta para seleccionar perfiles por idbot
  deleteperfil: "/acceso/perfil", // Ruta para eliminar perfiles por perfil_Access_id

  //-----------------------------------------------------------------------------------------------//

  addModulo: "/rel/perfil/nuevo", // Ruta para añadir un nuevo webpath
  selectModulo: "/rel/perfil", // Ruta para seleccionar webpath por usuario
  editModulo: "/rel/perfil/edit", // Ruta para editar Modulo
  deleteModulo: "/rel/perfil", // Ruta para eliminar Modulo

  //**************************************************************************************** */

  addDetalleModulo: "/detalle_perfil", // Ruta para Agregar una nueva ruta
  selectDetalleModulo: "/detalle_perfil", // Ruta para obtener todas las rutas de un webpath
  editDetalleModulo: "/detalle_perfil", // Ruta para editar una ruta
  deleteDetalleModulo: "/detalle_perfil", // Ruta para eliminar una ruta

  //**************************************************************************************** */

  addPermiso: "/rel_access_userbot/permisos", // Ruta para Agregar un nuevo permiso
  editPermiso: "/rel_access_userbot", // Ruta para Editar un  permiso
  deletePermiso: "/rel_access_userbot", // Ruta para Eliminar un  permiso

  //**************************************************************************************** */
};

// Función para crear un nuevo usuario
const createUser = async (token, body) => {
  try {
    const url = `${baseAPI}${RUTAS.adduser}`;
    const { data } = await axios.post(url, body, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return null;
  }
};

// Función para obtener todos los usuarios
const getusers = async (token) => {
  try {
    const url = `${baseAPI}${RUTAS.usersbybot}`;
    const { data } = await axios.get(url, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || []; // Devuelve 'resultado' o una lista vacía si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(err);
    return [];
  }
};

// Función para actualizar un usuario
const updateUser = async (token, body) => {
  try {
    const url = `${baseAPI}${RUTAS.updateuser}/${body.userbot_id}`;
    const response = await axios.put(url, { datos: body }, token);
    const { status, data } = response;
    return data?.resultado ? data : null; // Devuelve 'resultado' o null si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para eliminar un usuario
const deleteUser = async (token, userbot_id) => {
  try {
    const url = `${baseAPI}${RUTAS.deleteuser}/${userbot_id}`;
    const { data } = await axios.delete(url, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// -------------------------------------------------- // --------------------------------

// Función para crear un perfil de acceso
const createPerfil = async (token, body) => {
  try {
    const url = `${baseAPI}${RUTAS.addperfil}`;
    const { data } = await axios.post(url, body, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para obtener todos los perfiles
const getallperfiles = async (token) => {
  try {
    const url = `${baseAPI}${RUTAS.selperfiles}`;
    const { data } = await axios.get(url, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || []; // Devuelve 'resultado' o una lista vacía si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(err);
    return [];
  }
};

// Función para editar un perfil de acceso
const upPerfil = async (token, perfil_acess_id, body) => {
  try {
    const url = `${baseAPI}${RUTAS.editperfiles}/${perfil_acess_id}`;
    const { data } = await axios.put(url, body, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || null; // Devuelve 'resultado' o null si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para eliminar un perfil de acceso
const delPerfil = async (token, perfil_acess_id) => {
  try {
    const url = `${baseAPI}${RUTAS.deleteperfil}/${perfil_acess_id}`;
    const { data } = await axios.delete(url, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// -------------------------------------------------- // --------------------------------

// Función para crear un webpath
const createModulo = async (token, body) => {
  try {
    const url = `${baseAPI}${RUTAS.addModulo}`;
    const { data } = await axios.post(url, body, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return null;
  }
};
// Función para obtener todos los webpaths
const getallModulo = async (token, perfil_bot_id) => {
  try {
    const url = `${baseAPI}${RUTAS.selectModulo}/${perfil_bot_id}`;
    const { data } = await axios.get(url, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || []; // Devuelve 'resultado' o una lista vacía si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(err);
    return [];
  }
};
// Función para obtener editar un webpath
const updateModulo = async (token, perfil_modulo_id, body) => {
  try {
    const url = `${baseAPI}${RUTAS.editModulo}/${perfil_modulo_id}`;
    const { data } = await axios.put(url, body, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data; // Devuelve 'resultado' o null si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

const deleteWeb = async (token, perfil_modulo_id) => {
  try {
    const url = `${baseAPI}${RUTAS.deleteModulo}/${perfil_modulo_id}`;
    const { data } = await axios.delete(url, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// -------------------------------------------------- // --------------------------------

const createDetalleModulo = async (token, body) => {
  try {
    const url = `${baseAPI}${RUTAS.addDetalleModulo}`;
    const { data } = await axios.post(url, body, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para obtener todos las rutas
const getallDetalleModulos = async (token, perfil_modulo_id) => {
  try {
    const url = `${baseAPI}${RUTAS.selectDetalleModulo}/${perfil_modulo_id}`;
    const { data } = await axios.get(url, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || []; // Devuelve 'resultado' o una lista vacía si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(err);
    return [];
  }
};

// Función para actualizar las rutas
const updateDetalleModulo = async (token, detalle_perfil_id, body) => {
  try {
    const url = `${baseAPI}${RUTAS.editDetalleModulo}/${detalle_perfil_id}`;
    const { data } = await axios.put(url, body, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || null; // Devuelve 'resultado' o null si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para eliminar  rutas
const deleteDetalleModulo = async (token, detalle_perfil_id) => {
  try {
    const url = `${baseAPI}${RUTAS.deleteDetalleModulo}/${detalle_perfil_id}`;
    const { data } = await axios.delete(url, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// -------------------------------------------------- // --------------------------------

const createPermiso = async (token, body) => {
  try {
    const url = `${baseAPI}${RUTAS.addPermiso}`;
    const { data } = await axios.post(url, body, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para obtener todos los permisos
const getallPermisos = async (token, userbot_id) => {
  try {
    const url = `${baseAPI}${RUTAS.selectDetalleModulo}/${userbot_id}`;
    const { data } = await axios.get(url, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || []; // Devuelve 'resultado' o una lista vacía si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return [];
    }
    console.log(err);
    return [];
  }
};

// Función para actualizar un permiso
const updatePermiso = async (token, userbot_id, perfil_id, detalle_perfil_id, body) => {
  try {
    const url = `${baseAPI}${RUTAS.editPermiso}/${userbot_id}/${perfil_id}/${detalle_perfil_id}`;
    const { data } = await axios.put(url, body, token);
    // Suponiendo que la respuesta tiene una estructura como { resultado: ... }
    return data.resultado || null; // Devuelve 'resultado' o null si no existe
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

// Función para eliminar un permiso
const deletePermiso = async (token, userbot_id, perfil_id, detalle_perfil_id, body) => {
  try {
    const url = `${baseAPI}${RUTAS.deletePermiso}/${userbot_id}/${perfil_id}/${detalle_perfil_id}`;
    const { data } = await axios.delete(url, token);
    return data; // Devuelve 'data' directamente
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return err;
    }
    console.log(err);
    return err;
  }
};

//Exportamos todos nuestros servicios
export {
  createUser,
  getusers,
  updateUser,
  deleteUser,
  createPerfil,
  getallperfiles,
  upPerfil,
  delPerfil,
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
};
