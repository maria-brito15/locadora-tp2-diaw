// devolve o texto sem espaços nas pontas; outros tipos viram vazio
export const textoSemEspacos = (valorRecebido: unknown) =>
  typeof valorRecebido === "string" ? valorRecebido.trim() : "";

// remove tudo que não for número
export const apenasDigitos = (textoOriginal: string) =>
  textoOriginal.replace(/\D/g, "");

// checagem básica de formato
export const emailTemFormatoValido = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
