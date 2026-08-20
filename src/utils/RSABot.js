const toHex = (text) =>
  Array.from(new TextEncoder().encode(text))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
const fromHex = (hex) =>
  new TextDecoder().decode(new Uint8Array(hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16))));
const toBase64 = (text) => btoa(text);
const fromBase64 = (base64) => atob(base64);

const _token = globalThis._token || {
  comprobarToken: () => {
    throw new Error("Token helper no disponible.");
  },
};
const ENCODE_RSA = globalThis.ENCODE_RSA || "utf8";
const desencriptaLlave =
  globalThis.desencriptaLlave ||
  (() => {
    throw new Error("desencriptaLlave no disponible.");
  });
const firmarDatos =
  globalThis.firmarDatos ||
  (() => {
    throw new Error("firmarDatos no disponible.");
  });

export const ofuscaText = (text) => toBase64(toHex(text));
export const aclaraText = (text) => fromHex(fromBase64(text));

export const obtenerLLaves = (token, password) => {
  try {
    if (!token || !password) throw new Error("No esposible obtener las llaves.");
    const [jwt, epoch] = token.split("epoch");
    if (!epoch) throw new Error("EL token no es correcto.");

    let { config } = _token.comprobarToken(jwt, `${password}.${epoch}`);
    if (!config?.content) throw new Error("No fue posible validar el contenido del token.");

    return { keysRSA: JSON.parse(Buffer.from(config.content, ENCODE_RSA).toString()), epoch };
  } catch (error) {
    console.error("Error al obtener llaves:", error);
    throw new Error("No se obtener generar las llaves.");
  }
};

export const descifrarLLaveApp = (keyApp, otp, epoch, password, isPublic) => {
  try {
    const keyConfig = { isPublic, key: keyApp, epoch, password, otp };
    return desencriptaLlave(keyConfig);
  } catch (error) {
    console.error("Error al generar llaves:", error);
    throw new Error("No se pudieron generar las llaves.");
  }
};

export const firmarBody = (body, privateKey, password) => {
  try {
    const cadenaOriginal = generarCadena({ ...body });
    return firmarDatos(cadenaOriginal, privateKey, password);
  } catch (error) {
    console.error("Error al generar llaves:", error);
    throw new Error("No se pudieron generar las llaves.");
  }
};

const generarCadena = (payload) => {
  const payloadAplanado = aplanarObjeto(payload);
  return Object.values(payloadAplanado)
    .map((valor) => valor.toString().trim())
    .join("|");
};

function aplanarObjeto(obj, prefijo = "") {
  return Object.entries(obj).reduce((acumulado, [clave, valor]) => {
    const nuevaClave = prefijo ? `${prefijo}.${clave}` : clave;
    if (valor && typeof valor === "object") {
      if (Array.isArray(valor)) {
        valor.forEach((elemento, indice) => {
          const claveElemento = `${nuevaClave}[${indice}]`;
          if (elemento && typeof elemento === "object") {
            Object.assign(acumulado, aplanarObjeto(elemento, claveElemento));
          } else {
            acumulado[claveElemento] = elemento;
          }
        });
      } else {
        Object.assign(acumulado, aplanarObjeto(valor, nuevaClave));
      }
    } else {
      acumulado[nuevaClave] = valor;
    }
    return acumulado;
  }, {});
}
