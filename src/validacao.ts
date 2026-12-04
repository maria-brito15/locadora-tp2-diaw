/** Funções pequenas usadas para validar e padronizar dados recebidos pela API. */

// Retorna uma string sem espaços nas pontas. Valores que não são texto viram vazio.
export const texto = (valor: unknown) =>
  typeof valor === "string" ? valor.trim() : "";

// Remove pontos, traços, barras e qualquer outro caractere que não seja número.
export const soDigitos = (valor: string) => valor.replace(/\D/g, "");

// Verificação básica de formato. A confirmação final do e-mail depende do usuário.
export const emailValido = (valor: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
