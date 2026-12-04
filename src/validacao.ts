export const textoSemEspacos = (valorRecebido: unknown) =>
  typeof valorRecebido === "string" ? valorRecebido.trim() : "";

export const apenasDigitos = (textoOriginal: string) =>
  textoOriginal.replace(/\D/g, "");

export const emailTemFormatoValido = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
