import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { Campo, Erro, Formulario } from "../components/Campo";
import { Automovel, Pedido } from "../types";

export default function PedidoForm() {
  const { id: idDoPedido } = useParams();
  const navegarPara = useNavigate();
  const [automoveisDisponiveis, setAutomoveisDisponiveis] = useState<
    Automovel[]
  >([]);
  const [dadosDoFormulario, setDadosDoFormulario] = useState({
    automovelId: "",
    inicio: "",
    fim: "",
  });
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    let componenteMontado = true;

    api
      .get<Automovel[]>("/automoveis")
      .then(
        (automoveisCarregados) =>
          componenteMontado && setAutomoveisDisponiveis(automoveisCarregados),
      )
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );
    if (!idDoPedido) return;
    api
      .get<Pedido>(`/pedidos/${idDoPedido}`)
      .then(
        (pedidoCarregado) =>
          componenteMontado &&
          setDadosDoFormulario({
            automovelId: pedidoCarregado.automovelId,
            inicio: pedidoCarregado.inicio,
            fim: pedidoCarregado.fim,
          }),
      )
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );

    return () => {
      componenteMontado = false;
    };
  }, [idDoPedido]);

  const enviarFormulario = async () => {
    try {
      if (idDoPedido) await api.put(`/pedidos/${idDoPedido}`, dadosDoFormulario);
      else await api.post("/pedidos", dadosDoFormulario);
      navegarPara("/pedidos");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>{idDoPedido ? "Editar pedido" : "Novo pedido de aluguel"}</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <Formulario aoEnviar={enviarFormulario}>
        <label>
          Automóvel
          <select
            value={dadosDoFormulario.automovelId}
            onChange={(evento) =>
              setDadosDoFormulario({
                ...dadosDoFormulario,
                automovelId: evento.target.value,
              })
            }
            required
          >
            <option value="">Selecione...</option>
            {automoveisDisponiveis.map((automovel) => (
              <option key={automovel._id} value={automovel._id}>
                {automovel.marca} {automovel.modelo} {automovel.ano} (
                {automovel.placa})
              </option>
            ))}
          </select>
        </label>
        <Campo
          rotulo="Início"
          type="date"
          value={dadosDoFormulario.inicio}
          onChange={(evento) =>
            setDadosDoFormulario({
              ...dadosDoFormulario,
              inicio: evento.target.value,
            })
          }
          required
        />
        <Campo
          rotulo="Fim"
          type="date"
          value={dadosDoFormulario.fim}
          onChange={(evento) =>
            setDadosDoFormulario({
              ...dadosDoFormulario,
              fim: evento.target.value,
            })
          }
          required
        />
        <button>Salvar</button>
      </Formulario>
    </>
  );
}
