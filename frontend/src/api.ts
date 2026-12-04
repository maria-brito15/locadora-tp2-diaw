// Funções usadas pelas telas para conversar com a API do servidor.
async function call<T>(
  method: string,
  url: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(`/api${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // Algumas respostas podem não conter JSON, por isso o parse tem um fallback.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.erro ?? `Erro ${response.status}`);
  }

  return data as T;
}

// Métodos HTTP disponíveis para os componentes do frontend.
export const api = {
  get: <T>(url: string) => call<T>("GET", url),
  post: <T>(url: string, body?: unknown) => call<T>("POST", url, body ?? {}),
  put: <T>(url: string, body: unknown) => call<T>("PUT", url, body),
  del: <T>(url: string) => call<T>("DELETE", url),
};

// Converte erros desconhecidos em uma mensagem que pode aparecer na tela.
export const mensagem = (erro: unknown) =>
  erro instanceof Error ? erro.message : "Erro inesperado";
