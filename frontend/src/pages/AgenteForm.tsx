import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { Campo, Erro, Formulario } from "../components/Campo";
import { Agente } from "../types";

export default function AgenteForm() {
  const { id: idDoAgente } = useParams();
  const navegarPara = useNavigate();
  const [dadosDoFormulario, setDadosDoFormulario] = useState({
    nome: "",
    cnpj: "",
    endereco: "",
    tipo: "empresa",
    email: "",
    senha: "",
  });
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    if (!idDoAgente) return;

    let componenteMontado = true;

    api
      .get<Agente>(`/agentes/${idDoAgente}`)
      .then(
        (agenteCarregado) =>
          componenteMontado &&
          setDadosDoFormulario((dadosAnteriores) => ({
            ...dadosAnteriores,
            ...agenteCarregado,
          })),
      )
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );

    return () => {
      componenteMontado = false;
    };
  }, [idDoAgente]);

  // props comuns de um input controlado
  const propriedadesDoCampo = (nomeDoCampo: keyof typeof dadosDoFormulario) => ({
    value: dadosDoFormulario[nomeDoCampo],
    onChange: (evento: React.ChangeEvent<HTMLInputElement>) =>
      setDadosDoFormulario({
        ...dadosDoFormulario,
        [nomeDoCampo]: evento.target.value,
      }),
  });

  const enviarFormulario = async () => {
    try {
      if (idDoAgente) await api.put(`/agentes/${idDoAgente}`, dadosDoFormulario);
      else await api.post("/agentes", dadosDoFormulario);
      navegarPara("/agentes");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>{idDoAgente ? "Editar agente" : "Novo agente"}</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <Formulario aoEnviar={enviarFormulario}>
        <Campo rotulo="Nome" {...propriedadesDoCampo("nome")} required />
        <Campo rotulo="CNPJ" {...propriedadesDoCampo("cnpj")} required />
        <Campo rotulo="Endereço" {...propriedadesDoCampo("endereco")} required />
        <label>
          Tipo
          <select
            value={dadosDoFormulario.tipo}
            onChange={(evento) =>
              setDadosDoFormulario({
                ...dadosDoFormulario,
                tipo: evento.target.value,
              })
            }
          >
            <option value="empresa">Empresa</option>
            <option value="banco">Banco</option>
          </select>
        </label>
        {/* e-mail e senha só no cadastro */}
        {!idDoAgente && (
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
