import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { Navigate } from "react-router-dom";
import { api } from "./api";
import { Perfil, User } from "./types";

interface AuthCtx {
  user: User | null;
  carregando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
  recarregar: () => Promise<void>;
}

// O contexto começa vazio e recebe os dados quando o AuthProvider é carregado.
const Ctx = createContext<AuthCtx | null>(null);

export function useAuth() {
  const contexto = useContext(Ctx);

  if (!contexto) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }

  return contexto;
}

// Mantém os dados do usuário disponíveis para todas as páginas.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Consulta a sessão atual. Isso permite manter o login ao atualizar a página.
  const recarregar = async () => {
    const resposta = await api.get<{ user: User | null }>("/me");

    setUser(resposta.user);
  };

  useEffect(() => {
    recarregar()
      .catch(() => setUser(null))
      .finally(() => setCarregando(false));
  }, []);

  const entrar = async (email: string, senha: string) => {
    const resposta = await api.post<{ user: User }>("/login", { email, senha });

    setUser(resposta.user);
  };

  const sair = async () => {
    await api.post("/logout");
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, carregando, entrar, sair, recarregar }}>
      {children}
    </Ctx.Provider>
  );
}

// Impede que páginas sejam abertas sem login ou com um perfil diferente.
export function Protegida({
  perfil,
  children,
}: {
  perfil?: Perfil;
  children: ReactNode;
}) {
  const { user, carregando } = useAuth();

  if (carregando) return <p>Carregando...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (perfil && user.perfil !== perfil) {
    return <Navigate to="/pedidos" replace />;
  }

  return <>{children}</>;
}
