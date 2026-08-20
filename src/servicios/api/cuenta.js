import { getPersona, updatePersona } from "./persona";

// Consumir servicio para persona desde agenda
const getPerson = async ({ token, phone }) => {
  try {
    const resultado = await getPersona({ token, phone });
    console.log("Resultado de la API:", resultado); // Verifica el resultado

    return resultado;
  } catch (err) {
    if (err.response) {
      const { response } = err;
      const { status, data } = response;
      console.log(status, data);
      return {};
    }
    console.log(err);
    return {};
  }
};

// API para actualizar la persona
const actualizarPersona = async (token, persona) => {
  try {
    const resultado = await updatePersona(token, persona);
    return resultado;
  } catch (error) {
    if (error.response) {
      const { response } = error;
      const { status, data } = response;
      console.log(status, data);
      return null;
    }
    console.log(error);
    return null;
  }
};

export { getPerson, actualizarPersona };
