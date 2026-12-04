import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Layout() {
  const { usuarioLogado, fazerLogout } = useAuth();
  const navegarPara = useNavigate();

  const sairDaConta = async () => {
    await fazerLogout();
    navegarPara("/login");
  };

  return (
    <>
      <header className="topo">
        <div className="topo-in">
          <span className="marca">Locadora</span>
          <nav>
            {usuarioLogado ? (
              <>
                <Link to="/pedidos">Pedidos</Link>
                <Link to="/automoveis">Automóveis</Link>
                <Link to="/clientes">Clientes</Link>
                <Link to="/contratos">Contratos</Link>
                {usuarioLogado.perfil === "agente" && (
                  <Link to="/agentes">Agentes</Link>
                )}
                <button className="link" onClick={sairDaConta}>
                  Sair ({usuarioLogado.nome} · {usuarioLogado.perfil})
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Entrar</Link>
                <Link to="/registro">Cadastrar-se (cliente)</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
