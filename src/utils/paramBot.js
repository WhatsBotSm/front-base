export const splitMessage = (cadena) => {
  const regexP = /(.*?)(\*%s\*)(.*)/;
  let resultado = cadena.match(regexP);
  if (resultado) {
    let partes = [resultado[1].trim(), resultado[2].trim(), resultado[3].trim()];
    return partes.filter((p) => p !== "");
  }
  return [cadena];
};

export const replaceString = (str, keys) => {
  let i = 0;
  return str.replace(/%s/g, () => keys[i++]);
};

export const getKWFlowByCadena = (cadena) => {
  let obj = {};
  cadena?.split("|")?.map((item) => {
    let rs = item.split(":");
    obj[rs[0]] = rs[1]?.split(",") || [];
  });
  return Object.keys(obj).length ? obj : null;
};

export const getStrKWFlowByObj = (obj) => {
  let arr = [];
  for (let k in obj) arr.push(`${k}:${obj[k].join(",")}`);
  return arr.join("|");
};

export const reorder = (list, startIndex, endIndex) => {
  const result = [...list];
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};
