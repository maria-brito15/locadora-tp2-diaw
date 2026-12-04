import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { useAuth } from "../auth";
import { Campo, Erro, Formulario } from "../components/Campo";
import { Pedido } from "../types";

export default function Avaliar() {
  const { id: idDoPedido } = useParams();
  const { usuarioLogado } = useAuth();
  const navegarPara = useNavigate();
  const [pedidoAvaliado, setPedidoAvaliado] = useState<Pedido | null>(null);
  const [dadosDoFormulario, setDadosDoFormulario] = useState({
    parecer: "aprovado",
    observacao: "",
    valor: "",
    prazo: "",
    situacao: "Concedido",
  });
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Pedido>(`/pedidos/${idDoPedido}`)
      .then((pedidoCarregado) => {
        if (pedidoCarregado.status !== "Em análise") {
          setMensagemDeErro("Só pedidos em análise podem ser avaliados");
        }
        setPedidoAvaliado(pedidoCarregado);
      })
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );
  }, [idDoPedido]);

  const enviarFormulario = async () => {
    try {
      await api.post(`/pedidos/${idDoPedido}/avaliar`, dadosDoFormulario);
      navegarPara("/pedidos");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Avaliação financeira</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      {pedidoAvaliado && (
        <p>
          <b>Cliente:</b> {pedidoAvaliado.clienteNome} · <b>Automóvel:</b>{" "}
          {pedidoAvaliado.carro} · <b>Período:</b> {pedidoAvaliado.inicio} a{" "}
          {pedidoAvaliado.fim}
        </p>
      )}
      <Formulario aoEnviar={enviarFormulario}>
        <label>
          Parecer
          <select
            value={dadosDoFormulario.parecer}
            onChange={(evento) =>
              setDadosDoFormulario({
                ...dadosDoFormulario,
                parecer: evento.target.value,
              })
            }
          >
            <option value="aprovado">Aprovado</option>
            <option value="reprovado">Reprovado</option>
          </select>
        </label>
        <label>
          Observação / justificativa
          <textarea
            rows={3}
            value={dadosDoFormulario.observacao}
            onChange={(evento) =>
              setDadosDoFormulario({
                ...dadosDoFormulario,
                observacao: evento.target.value,
              })
            }
            required
          />
        </label>
        {/* só banco pode conceder crédito */}
        {usuarioLogado?.tipoAgente === "banco" && (
          <>
            <h4>Contrato de crédito (opcional, apenas se aprovado)</h4>
            <Campo
              rotulo="Valor financiado (R$)"
              type="number"
              step="0.01"
              min="0"
              value={dadosDoFormulario.valor}
              onChange={(evento) =>
                setDadosDoFormulario({
                  ...dadosDoFormulario,
                  valor: evento.target.value,
                })
              }
            />
            <Campo
              rotulo="Prazo (meses)"
              type="number"
              min="1"
              value={dadosDoFormulario.prazo}
              onChange={(evento) =>
                setDadosDoFormulario({
                  ...dadosDoFormulario,
                  prazo: evento.target.value,
                })
              }
            />
            <Campo
              rotulo="Situação do crédito"
              value={dadosDoFormulario.situacao}
              onChange={(evento) =>
                setDadosDoFormulario({
                  ...dadosDoFormulario,
                  situacao: evento.target.value,
                })
              }
            />
          </>
        )}
        <button>Registrar avaliação</button>
      </Formulario>
    </>
  );
}
