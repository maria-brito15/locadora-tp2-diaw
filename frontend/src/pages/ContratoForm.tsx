import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { Campo, Erro, Formulario } from "../components/Campo";
import { ContratoCredito, Pedido } from "../types";

export default function ContratoForm() {
  const { id: idDoContrato } = useParams();
  const navegarPara = useNavigate();
  const [pedidosElegiveis, setPedidosElegiveis] = useState<Pedido[]>([]);
  const [dadosDoFormulario, setDadosDoFormulario] = useState({
    pedidoId: "",
    valor: "",
    prazo: "",
    situacao: "Concedido",
  });
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    // edição carrega o contrato; cadastro lista pedidos aprovados sem contrato
    if (idDoContrato)
      api
        .get<ContratoCredito>(`/contratos/${idDoContrato}`)
        .then((contratoCarregado) =>
          setDadosDoFormulario({
            pedidoId: contratoCarregado.pedidoId,
            valor: String(contratoCarregado.valor),
            prazo: String(contratoCarregado.prazo),
            situacao: contratoCarregado.situacao,
          }),
        )
        .catch((erroCapturado) =>
          setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
        );
    else
      api
        .get<Pedido[]>("/pedidos")
        .then((todosOsPedidos) =>
          setPedidosElegiveis(
            todosOsPedidos.filter(
              (pedido) =>
                ["Aprovado", "Contrato em execução"].includes(pedido.status) &&
                !pedido.contrato,
            ),
          ),
        )
        .catch((erroCapturado) =>
          setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
        );
  }, [idDoContrato]);

  const enviarFormulario = async () => {
    try {
      if (idDoContrato)
        await api.put(`/contratos/${idDoContrato}`, dadosDoFormulario);
      else await api.post("/contratos", dadosDoFormulario);
      navegarPara("/contratos");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>{idDoContrato ? "Editar contrato" : "Novo contrato de crédito"}</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <Formulario aoEnviar={enviarFormulario}>
        {!idDoContrato && (
          <label>
            Pedido aprovado
            <select
              value={dadosDoFormulario.pedidoId}
              onChange={(evento) =>
                setDadosDoFormulario({
                  ...dadosDoFormulario,
                  pedidoId: evento.target.value,
                })
              }
              required
            >
              <option value="">Selecione...</option>
              {pedidosElegiveis.map((pedido) => (
                <option key={pedido._id} value={pedido._id}>
                  {pedido.clienteNome} — {pedido.carro} ({pedido.inicio} a{" "}
                  {pedido.fim})
                </option>
              ))}
            </select>
          </label>
        )}
        <Campo
          rotulo="Valor financiado (R$)"
          type="number"
          step="0.01"
          min="0.01"
          value={dadosDoFormulario.valor}
          onChange={(evento) =>
            setDadosDoFormulario({
              ...dadosDoFormulario,
              valor: evento.target.value,
            })
          }
          required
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
          required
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
          required
        />
        <button>Salvar</button>
      </Formulario>
    </>
  );
}
