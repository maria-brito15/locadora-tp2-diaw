import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, mensagem } from "../api";
import { useAuth } from "../auth";
import { Erro } from "../components/Campo";
import { ContratoCredito } from "../types";

export default function Contratos() {
  const { user } = useAuth();
  const [contratos, setContratos] = useState<ContratoCredito[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(
    () =>
      api
        .get<ContratoCredito[]>("/contratos")
        .then(setContratos)
        .catch((e) => setErro(mensagem(e))),
    [],
  );

  useEffect(() => {
    carregar();
  }, [carregar]);

  const excluir = async (id: string) => {
    if (!confirm("Excluir contrato?")) return;
    try {
      await api.del(`/contratos/${id}`);
      setErro(null);
      await carregar();
    } catch (e) {
      setErro(mensagem(e));
    }
  };

  return (
    <>
      <h2>Contratos de crédito</h2>
      {user?.tipoAgente === "banco" && (
        <p>
          <Link to="/contratos/novo">+ Novo contrato</Link>
        </p>
      )}
      <Erro texto={erro} />
      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Automóvel</th>
              <th>Pedido</th>
              <th>Banco</th>
              <th>Valor</th>
              <th>Prazo</th>
              <th>Situação</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {contratos.map((c) => (
              <tr key={c._id}>
                <td>{c.clienteNome}</td>
                <td>{c.carro}</td>
                <td>{c.status}</td>
                <td>{c.bancoNome}</td>
                <td>R$ {c.valor}</td>
                <td>{c.prazo} meses</td>
                <td>{c.situacao}</td>
                <td className="acoes">
                  {c.bancoId === user?.refId && (
                    <>
                      <Link to={`/contratos/${c._id}/editar`}>Editar</Link>
                      <button className="perigo" onClick={() => excluir(c._id)}>
                        Excluir
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
