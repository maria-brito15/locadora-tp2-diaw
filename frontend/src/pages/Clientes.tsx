import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { useAuth } from "../auth";
import { Erro } from "../components/Campo";
import { Cliente } from "../types";

export default function Clientes() {
  const { usuarioLogado, recarregarUsuarioLogado } = useAuth();
  const navegarPara = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Cliente[]>("/clientes")
      .then(setClientes)
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );
  }, []);

  // o cliente só exclui a própria conta
  const excluirContaDoCliente = async (idDoCliente: string) => {
    if (!confirm("Excluir sua conta e pedidos?")) return;
    try {
      await api.del(`/clientes/${idDoCliente}`);
      await recarregarUsuarioLogado();
      navegarPara("/login");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Clientes</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <div className="tabela">
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CPF</th>
              <th>RG</th>
              <th>Endereço</th>
              <th>Profissão</th>
              <th>Vínculos / rendimentos</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cliente) => (
              <tr key={cliente._id}>
                <td>{cliente.nome}</td>
                <td>{cliente.cpf}</td>
                <td>{cliente.rg}</td>
                <td>{cliente.endereco}</td>
                <td>{cliente.profissao}</td>
                <td>
                  {cliente.empregos
                    .map(
                      (emprego) =>
                        `${emprego.entidade} (R$ ${emprego.rendimento})`,
                    )
                    .join("; ")}
                </td>
                <td className="acoes">
                  {usuarioLogado?.refId === cliente._id && (
                    <>
                      <Link to={`/clientes/${cliente._id}/editar`}>Editar</Link>
                      <button
                        className="perigo"
                        onClick={() => excluirContaDoCliente(cliente._id)}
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
