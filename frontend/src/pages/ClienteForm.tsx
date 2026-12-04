import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { useAuth } from "../auth";
import { Campo, Erro, Formulario } from "../components/Campo";
import { Cliente, Emprego } from "../types";

// vínculo em branco para os campos não preenchidos
const criarEmpregoVazio = (): Emprego => ({ entidade: "", rendimento: "" });

export default function ClienteForm() {
  const { id: idDoCliente } = useParams();
  const { recarregarUsuarioLogado } = useAuth();
  const navegarPara = useNavigate();
  const [dadosDoFormulario, setDadosDoFormulario] = useState({
    nome: "",
    cpf: "",
    rg: "",
    endereco: "",
    profissao: "",
    email: "",
    senha: "",
  });
  const [empregos, setEmpregos] = useState<Emprego[]>([
    criarEmpregoVazio(),
    criarEmpregoVazio(),
    criarEmpregoVazio(),
  ]);
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    if (!idDoCliente) return;

    let componenteMontado = true;

    api
      .get<Cliente>(`/clientes/${idDoCliente}`)
      .then((clienteCarregado) => {
        if (!componenteMontado) return;
        setDadosDoFormulario((dadosAnteriores) => ({
          ...dadosAnteriores,
          ...clienteCarregado,
        }));

        const empregosDoCliente = [...clienteCarregado.empregos];

        // completa até 3 vínculos
        while (empregosDoCliente.length < 3) {
          empregosDoCliente.push(criarEmpregoVazio());
        }

        setEmpregos(empregosDoCliente.slice(0, 3));
      })
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );

    return () => {
      componenteMontado = false;
    };
  }, [idDoCliente]);

  const propriedadesDoCampo = (nomeDoCampo: keyof typeof dadosDoFormulario) => ({
    value: dadosDoFormulario[nomeDoCampo],
    onChange: (evento: React.ChangeEvent<HTMLInputElement>) =>
      setDadosDoFormulario({
        ...dadosDoFormulario,
        [nomeDoCampo]: evento.target.value,
      }),
  });

  // altera só o vínculo da posição informada
  const atualizarCampoDoEmprego = (
    posicaoDoEmprego: number,
    nomeDoCampo: keyof Emprego,
    novoValor: string,
  ) =>
    setEmpregos(
      empregos.map((emprego, posicaoAtual) =>
        posicaoAtual === posicaoDoEmprego
          ? { ...emprego, [nomeDoCampo]: novoValor }
          : emprego,
      ),
    );

  const enviarFormulario = async () => {
    try {
      if (idDoCliente) {
        await api.put(`/clientes/${idDoCliente}`, {
          ...dadosDoFormulario,
          empregos,
        });
        await recarregarUsuarioLogado();
        navegarPara("/clientes");
      } else {
        await api.post("/registro", { ...dadosDoFormulario, empregos });
        navegarPara("/login");
      }
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>{idDoCliente ? "Editar cliente" : "Cadastro de cliente"}</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <Formulario aoEnviar={enviarFormulario}>
        <Campo rotulo="Nome" {...propriedadesDoCampo("nome")} required />
        <Campo rotulo="CPF" {...propriedadesDoCampo("cpf")} required />
        <Campo rotulo="RG" {...propriedadesDoCampo("rg")} required />
        <Campo rotulo="Endereço" {...propriedadesDoCampo("endereco")} required />
        <Campo
          rotulo="Profissão"
          {...propriedadesDoCampo("profissao")}
          required
        />
        <h4>Vínculos empregatícios (máx. 3)</h4>
        {empregos.map((emprego, posicaoDoEmprego) => (
          <div key={posicaoDoEmprego}>
            <Campo
              rotulo={`Entidade empregadora ${posicaoDoEmprego + 1}`}
              value={emprego.entidade}
              onChange={(evento) =>
                atualizarCampoDoEmprego(
                  posicaoDoEmprego,
                  "entidade",
                  evento.target.value,
                )
              }
            />
            <Campo
              rotulo="Rendimento (R$)"
              type="number"
              step="0.01"
              min="0"
              value={emprego.rendimento}
              onChange={(evento) =>
                atualizarCampoDoEmprego(
                  posicaoDoEmprego,
                  "rendimento",
                  evento.target.value,
                )
              }
            />
          </div>
        ))}
        {!idDoCliente && (
          <>
            <Campo
              rotulo="E-mail (login)"
              type="email"
              {...propriedadesDoCampo("email")}
              required
            />
            <Campo
              rotulo="Senha (mín. 6)"
              type="password"
              {...propriedadesDoCampo("senha")}
              required
            />
          </>
        )}
        <button>Salvar</button>
      </Formulario>
    </>
  );
}
