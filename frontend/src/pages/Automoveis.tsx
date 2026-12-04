import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { useAuth } from "../auth";
import { Erro } from "../components/Campo";
import { Automovel } from "../types";

export default function Automoveis() {
  const { usuarioLogado } = useAuth();
  const usuarioEhAgente = usuarioLogado?.perfil === "agente";
  const [automoveis, setAutomoveis] = useState<Automovel[]>([]);
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  const carregarAutomoveis = useCallback(
    () =>
      api
        .get<Automovel[]>("/automoveis")
        .then(setAutomoveis)
        .catch((erroCapturado) =>
          setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
        ),
    [],
  );

  useEffect(() => {
    carregarAutomoveis();
  }, [carregarAutomoveis]);

  const excluirAutomovel = async (idDoAutomovel: string) => {
    if (!confirm("Excluir?")) return;
    try {
      await api.del(`/automoveis/${idDoAutomovel}`);
      await carregarAutomoveis();
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Automóveis</h2>
      {usuarioEhAgente && (
        <p>
          <Link to="/automoveis/novo">+ Novo automóvel</Link>
        </p>
      )}
      <Erro mensagemDeErro={mensagemDeErro} />
      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Ano</th>
              <th>Placa</th>
              <th>Matrícula</th>
              <th>Proprietário</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {automoveis.map((automovel) => (
              <tr key={automovel._id}>
                <td>{automovel.marca}</td>
                <td>{automovel.modelo}</td>
                <td>{automovel.ano}</td>
                <td>{automovel.placa}</td>
                <td>{automovel.matricula}</td>
                <td>{automovel.proprietarioNome}</td>
                <td className="acoes">
                  {usuarioEhAgente && (
                    <>
                      <Link to={`/automoveis/${automovel._id}/editar`}>
                        Editar
                      </Link>
                      <button
                        className="perigo"
                        onClick={() => excluirAutomovel(automovel._id)}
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
