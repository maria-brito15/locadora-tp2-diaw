import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { useAuth } from "../auth";
import { Erro } from "../components/Campo";
import { ContratoCredito } from "../types";

export default function Contratos() {
  const { usuarioLogado } = useAuth();
  const [contratos, setContratos] = useState<ContratoCredito[]>([]);
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  const carregarContratos = useCallback(
    () =>
      api
        .get<ContratoCredito[]>("/contratos")
        .then(setContratos)
        .catch((erroCapturado) =>
          setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
        ),
    [],
  );

  useEffect(() => {
    carregarContratos();
  }, [carregarContratos]);

  const excluirContrato = async (idDoContrato: string) => {
    if (!confirm("Excluir contrato?")) return;
    try {
      await api.del(`/contratos/${idDoContrato}`);
      setMensagemDeErro(null);
      await carregarContratos();
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Contratos de crédito</h2>
      {usuarioLogado?.tipoAgente === "banco" && (
        <p>
          <Link to="/contratos/novo">+ Novo contrato</Link>
        </p>
      )}
      <Erro mensagemDeErro={mensagemDeErro} />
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
            {contratos.map((contrato) => (
              <tr key={contrato._id}>
                <td>{contrato.clienteNome}</td>
                <td>{contrato.carro}</td>
                <td>{contrato.status}</td>
                <td>{contrato.bancoNome}</td>
                <td>R$ {contrato.valor}</td>
                <td>{contrato.prazo} meses</td>
                <td>{contrato.situacao}</td>
                <td className="acoes">
                  {contrato.bancoId === usuarioLogado?.refId && (
                    <>
                      <Link to={`/contratos/${contrato._id}/editar`}>
                        Editar
                      </Link>
                      <button
                        className="perigo"
                        onClick={() => excluirContrato(contrato._id)}
                      >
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
