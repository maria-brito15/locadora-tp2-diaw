import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { Navigate } from "react-router-dom";
import { api } from "./api";
import { Perfil, UsuarioLogado } from "./types";

interface ContextoDeAutenticacao {
  usuarioLogado: UsuarioLogado | null;
  carregandoSessao: boolean;
  fazerLogin: (email: string, senha: string) => Promise<void>;
  fazerLogout: () => Promise<void>;
  recarregarUsuarioLogado: () => Promise<void>;
}

const ContextoAutenticacao = createContext<ContextoDeAutenticacao | null>(null);

export function useAuth() {
  const contextoAtual = useContext(ContextoAutenticacao);

  if (!contextoAtual) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }

  return contextoAtual;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuarioLogado, setUsuarioLogado] = useState<UsuarioLogado | null>(
    null,
  );
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  const recarregarUsuarioLogado = async () => {
    const respostaDaSessao = await api.get<{ user: UsuarioLogado | null }>(
      "/me",
    );

    setUsuarioLogado(respostaDaSessao.user);
  };

  // descobre se já existe sessão ao abrir o app
  useEffect(() => {
    recarregarUsuarioLogado()
      .catch(() => setUsuarioLogado(null))
      .finally(() => setCarregandoSessao(false));
  }, []);

  const fazerLogin = async (email: string, senha: string) => {
    const respostaDoLogin = await api.post<{ user: UsuarioLogado }>("/login", {
      email,
      senha,
    });

    setUsuarioLogado(respostaDoLogin.user);
  };

  const fazerLogout = async () => {
    await api.post("/logout");
    setUsuarioLogado(null);
  };

  return (
    <ContextoAutenticacao.Provider
      value={{
        usuarioLogado,
        carregandoSessao,
        fazerLogin,
        fazerLogout,
        recarregarUsuarioLogado,
      }}
    >
      {children}
    </ContextoAutenticacao.Provider>
  );
}

// manda para o login ou para pedidos se faltar sessão ou perfil
export function RotaProtegida({
  perfilExigido,
  children,
}: {
  perfilExigido?: Perfil;
  children: ReactNode;
}) {
  const { usuarioLogado, carregandoSessao } = useAuth();

  if (carregandoSessao) return <p>Carregando...</p>;
  if (!usuarioLogado) return <Navigate to="/login" replace />;
  if (perfilExigido && usuarioLogado.perfil !== perfilExigido) {
    return <Navigate to="/pedidos" replace />;
  }

  return <>{children}</>;
}
