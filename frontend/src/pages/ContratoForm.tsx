import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, mensagem } from "../api";
import { Campo, Erro, Formulario } from "../components/Campo";
import { ContratoCredito, Pedido } from "../types";

export default function ContratoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [f, setF] = useState({
    pedidoId: "",
    valor: "",
    prazo: "",
    situacao: "Concedido",
  });
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (id)
      api
        .get<ContratoCredito>(`/contratos/${id}`)
        .then((c) =>
          setF({
            pedidoId: c.pedidoId,
            valor: String(c.valor),
            prazo: String(c.prazo),
            situacao: c.situacao,
          }),
        )
        .catch((e) => setErro(mensagem(e)));
    else
      api
        .get<Pedido[]>("/pedidos")
        .then((ps) =>
          setPedidos(
            ps.filter(
              (p) =>
                ["Aprovado", "Contrato em execução"].includes(p.status) &&
                !p.contrato,
            ),
          ),
        )
        .catch((e) => setErro(mensagem(e)));
  }, [id]);

  const enviar = async () => {
    try {
      if (id) await api.put(`/contratos/${id}`, f);
      else await api.post("/contratos", f);
      navigate("/contratos");
    } catch (e) {
      setErro(mensagem(e));
    }
  };

  return (
    <>
      <h2>{id ? "Editar contrato" : "Novo contrato de crédito"}</h2>
      <Erro texto={erro} />
      <Formulario onSubmit={enviar}>
        {!id && (
          <label>
            Pedido aprovado
            <select
              value={f.pedidoId}
              onChange={(e) => setF({ ...f, pedidoId: e.target.value })}
              required
            >
              <option value="">Selecione...</option>
              {pedidos.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.clienteNome} — {p.carro} ({p.inicio} a {p.fim})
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
          value={f.valor}
          onChange={(e) => setF({ ...f, valor: e.target.value })}
          required
        />
        <Campo
          rotulo="Prazo (meses)"
          type="number"
          min="1"
          value={f.prazo}
          onChange={(e) => setF({ ...f, prazo: e.target.value })}
          required
        />
        <Campo
          rotulo="Situação do crédito"
          value={f.situacao}
          onChange={(e) => setF({ ...f, situacao: e.target.value })}
          required
        />
        <button>Salvar</button>
      </Formulario>
    </>
  );
}
