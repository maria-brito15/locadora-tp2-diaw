import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { useAuth } from "../auth";
import { Erro } from "../components/Campo";
import { Pedido } from "../types";

export default function Pedidos() {
  const { usuarioLogado } = useAuth();
  const usuarioEhCliente = usuarioLogado?.perfil === "cliente";
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtroDeStatus, setFiltroDeStatus] = useState("");
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  const carregarPedidos = useCallback(
    () =>
      api
        .get<Pedido[]>(
          `/pedidos${filtroDeStatus ? `?status=${encodeURIComponent(filtroDeStatus)}` : ""}`,
        )
        .then(setPedidos)
        .catch((erroCapturado) =>
          setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
        ),
    [filtroDeStatus],
  );

  useEffect(() => {
    carregarPedidos();
  }, [carregarPedidos]);

  // chama a ação, com confirmação opcional
  const executarAcaoDoPedido = async (
    caminhoDaAcao: string,
    mensagemDeConfirmacao?: string,
  ) => {
    if (mensagemDeConfirmacao && !confirm(mensagemDeConfirmacao)) return;
    try {
      await api.post(caminhoDaAcao);
      setMensagemDeErro(null);
      await carregarPedidos();
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Pedidos de aluguel</h2>
      {usuarioEhCliente ? (
        <p>
          <Link to="/pedidos/novo">+ Novo pedido</Link>
        </p>
      ) : (
        <p>
          Filtrar:{" "}
          <button className="link" onClick={() => setFiltroDeStatus("")}>
            Todos
          </button>{" "}
          |{" "}
          <button
            className="link"
            onClick={() => setFiltroDeStatus("Em análise")}
          >
            Em análise
          </button>
        </p>
      )}
      <Erro mensagemDeErro={mensagemDeErro} />
      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Automóvel</th>
              <th>Período</th>
              <th>Criado em</th>
              <th>Status</th>
              <th>Avaliações / crédito</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((pedido) => (
              <tr key={pedido._id}>
                <td>{pedido.clienteNome}</td>
                <td>{pedido.carro}</td>
                <td>
                  {pedido.inicio} → {pedido.fim}
                </td>
                <td>{pedido.criadoEm.slice(0, 10)}</td>
                <td>
                  <b className="badge" data-status={pedido.status}>
                    {pedido.status}
                  </b>
                </td>
                <td>
                  {pedido.avaliacoes.map((avaliacao) => (
                    <div key={avaliacao._id}>
                      {avaliacao.agenteNome} — {avaliacao.parecer} (
                      {avaliacao.data.slice(0, 10)}): {avaliacao.observacao}
                    </div>
                  ))}
                  {pedido.contrato && (
                    <div>
                      Crédito: R$ {pedido.contrato.valor} em{" "}
                      {pedido.contrato.prazo} meses ({pedido.contrato.situacao})
                    </div>
                  )}
                </td>
                <td className="acoes">
                  {usuarioEhCliente ? (
                    <>
                      {pedido.status === "Em análise" && (
                        <Link to={`/pedidos/${pedido._id}/editar`}>Editar</Link>
                      )}
                      {["Em análise", "Aprovado"].includes(pedido.status) && (
                        <button
                          className="perigo"
                          onClick={() =>
                            executarAcaoDoPedido(
                              `/pedidos/${pedido._id}/cancelar`,
                              "Cancelar pedido?",
                            )
                          }
                        >
                          Cancelar
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      {pedido.status === "Em análise" && (
                        <Link to={`/pedidos/${pedido._id}/avaliar`}>
                          Avaliar
                        </Link>
                      )}
                      {pedido.status === "Aprovado" && (
                        <button
                          onClick={() =>
                            executarAcaoDoPedido(
                              `/pedidos/${pedido._id}/executar`,
                            )
                          }
                        >
                          Iniciar contrato
                        </button>
                      )}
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
