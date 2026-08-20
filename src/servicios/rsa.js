async function verificarFirma(mensaje, firmaBase64, publicKeyPem) {
  const enc = new TextEncoder();
  const keyBuffer = await window.crypto.subtle.importKey(
    "spki",
    pemToArrayBuffer(publicKeyPem),
    {
      name: "RSA-PSS",
      hash: "SHA-512",
    },
    false,
    ["verify"],
  );

  const firmaBuffer = Uint8Array.from(atob(firmaBase64), (c) => c.charCodeAt(0));
  const isValid = await window.crypto.subtle.verify(
    {
      name: "RSA-PSS",
      saltLength: 64, // igual a tu salt usado
    },
    keyBuffer,
    firmaBuffer,
    enc.encode(mensaje),
  );

  return isValid;
}

function pemToArrayBuffer(pem) {
  const b64Lines = pem.replace(/-----.*?-----/g, "").replace(/\s/g, "");
  const b64 = atob(b64Lines);
  const bytes = new Uint8Array(b64.length);
  for (let i = 0; i < b64.length; i++) {
    bytes[i] = b64.charCodeAt(i);
  }
  return bytes.buffer;
}
