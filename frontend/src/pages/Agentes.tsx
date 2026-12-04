import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { Erro } from "../components/Campo";
import { Agente } from "../types";

export default function Agentes() {
  const [agentes, setAgentes] = useState<Agente[]>([]);
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  const carregarAgentes = useCallback(
    () =>
      api
        .get<Agente[]>("/agentes")
        .then(setAgentes)
        .catch((erroCapturado) =>
          setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
        ),
    [],
  );

  useEffect(() => {
    carregarAgentes();
  }, [carregarAgentes]);

  const excluirAgente = async (idDoAgente: string) => {
    if (!confirm("Excluir?")) return;
    try {
      await api.del(`/agentes/${idDoAgente}`);
      setMensagemDeErro(null);
      await carregarAgentes();
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Agentes</h2>
      <p>
        <Link to="/agentes/novo">+ Novo agente</Link>
      </p>
      <Erro mensagemDeErro={mensagemDeErro} />
      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CNPJ</th>
              <th>Endereço</th>
              <th>Tipo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {agentes.map((agente) => (
              <tr key={agente._id}>
                <td>{agente.nome}</td>
                <td>{agente.cnpj}</td>
                <td>{agente.endereco}</td>
                <td>{agente.tipo}</td>
                <td className="acoes">
                  <Link to={`/agentes/${agente._id}/editar`}>Editar</Link>
                  <button
                    className="perigo"
                    onClick={() => excluirAgente(agente._id)}
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
