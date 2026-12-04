import { Navigate, Route, Routes } from "react-router-dom";
import { RotaProtegida, useAuth } from "./auth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ClienteForm from "./pages/ClienteForm";
import Clientes from "./pages/Clientes";
import Agentes from "./pages/Agentes";
import AgenteForm from "./pages/AgenteForm";
import Automoveis from "./pages/Automoveis";
import AutomovelForm from "./pages/AutomovelForm";
import Pedidos from "./pages/Pedidos";
import PedidoForm from "./pages/PedidoForm";
import Avaliar from "./pages/Avaliar";
import Contratos from "./pages/Contratos";
import ContratoForm from "./pages/ContratoForm";

// decide entre pedidos e login
function RedirecionamentoInicial() {
  const { usuarioLogado, carregandoSessao } = useAuth();

  if (carregandoSessao) return <p>Carregando...</p>;

  return <Navigate to={usuarioLogado ? "/pedidos" : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<RedirecionamentoInicial />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<ClienteForm />} />
        <Route
          path="/pedidos"
          element={
            <RotaProtegida>
              <Pedidos />
            </RotaProtegida>
          }
        />
        <Route
          path="/pedidos/novo"
          element={
            <RotaProtegida perfilExigido="cliente">
              <PedidoForm />
            </RotaProtegida>
          }
        />
        <Route
          path="/pedidos/:id/editar"
          element={
            <RotaProtegida perfilExigido="cliente">
              <PedidoForm />
            </RotaProtegida>
          }
        />
        <Route
          path="/pedidos/:id/avaliar"
          element={
            <RotaProtegida perfilExigido="agente">
              <Avaliar />
            </RotaProtegida>
          }
        />

        <Route
          path="/automoveis"
          element={
            <RotaProtegida>
              <Automoveis />
            </RotaProtegida>
          }
        />
        <Route
          path="/automoveis/novo"
          element={
            <RotaProtegida perfilExigido="agente">
              <AutomovelForm />
            </RotaProtegida>
          }
        />
        <Route
          path="/automoveis/:id/editar"
          element={
            <RotaProtegida perfilExigido="agente">
              <AutomovelForm />
            </RotaProtegida>
          }
        />

        <Route
          path="/clientes"
          element={
            <RotaProtegida>
              <Clientes />
            </RotaProtegida>
          }
        />
        <Route
          path="/clientes/:id/editar"
          element={
            <RotaProtegida perfilExigido="cliente">
              <ClienteForm />
            </RotaProtegida>
          }
        />

        <Route
          path="/agentes"
          element={
            <RotaProtegida perfilExigido="agente">
              <Agentes />
            </RotaProtegida>
          }
        />
        <Route
          path="/agentes/novo"
          element={
            <RotaProtegida perfilExigido="agente">
              <AgenteForm />
            </RotaProtegida>
          }
        />
        <Route
          path="/agentes/:id/editar"
          element={
            <RotaProtegida perfilExigido="agente">
              <AgenteForm />
            </RotaProtegida>
          }
        />

        <Route
          path="/contratos"
          element={
            <RotaProtegida>
              <Contratos />
            </RotaProtegida>
          }
        />
        <Route
          path="/contratos/novo"
          element={
            <RotaProtegida perfilExigido="agente">
              <ContratoForm />
            </RotaProtegida>
          }
        />
        <Route
          path="/contratos/:id/editar"
          element={
            <RotaProtegida perfilExigido="agente">
              <ContratoForm />
            </RotaProtegida>
          }
        />

        <Route path="*" element={<RedirecionamentoInicial />} />
      </Route>
    </Routes>
  );
}
