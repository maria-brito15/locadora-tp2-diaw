import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, extrairMensagemDeErro } from "../api";
import { Campo, Erro, Formulario } from "../components/Campo";
import { Automovel } from "../types";

export default function AutomovelForm() {
  const { id: idDoAutomovel } = useParams();
  const navegarPara = useNavigate();
  const [dadosDoFormulario, setDadosDoFormulario] = useState({
    marca: "",
    modelo: "",
    ano: "",
    placa: "",
    matricula: "",
    proprietario: "",
  });
  const [opcoesDeProprietarios, setOpcoesDeProprietarios] = useState<
    { v: string; t: string }[]
  >([]);
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  useEffect(() => {
    // evita atualizar estado depois de desmontar
    let componenteMontado = true;

    api
      .get<{ v: string; t: string }[]>("/automoveis/donos")
      .then(
        (opcoesCarregadas) =>
          componenteMontado && setOpcoesDeProprietarios(opcoesCarregadas),
      )
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );
    if (!idDoAutomovel) return;
    api
      .get<Automovel>(`/automoveis/${idDoAutomovel}`)
      .then(
        (automovelCarregado) =>
          componenteMontado &&
          setDadosDoFormulario({
            marca: automovelCarregado.marca,
            modelo: automovelCarregado.modelo,
            ano: String(automovelCarregado.ano),
            placa: automovelCarregado.placa,
            matricula: automovelCarregado.matricula,
            proprietario: automovelCarregado.proprietario ?? "",
          }),
      )
      .catch((erroCapturado) =>
        setMensagemDeErro(extrairMensagemDeErro(erroCapturado)),
      );

    return () => {
      componenteMontado = false;
    };
  }, [idDoAutomovel]);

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
      if (idDoAutomovel)
        await api.put(`/automoveis/${idDoAutomovel}`, dadosDoFormulario);
      else await api.post("/automoveis", dadosDoFormulario);
      navegarPara("/automoveis");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>{idDoAutomovel ? "Editar automóvel" : "Novo automóvel"}</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <Formulario aoEnviar={enviarFormulario}>
        <Campo rotulo="Marca" {...propriedadesDoCampo("marca")} required />
        <Campo rotulo="Modelo" {...propriedadesDoCampo("modelo")} required />
        <Campo
          rotulo="Ano"
          type="number"
          {...propriedadesDoCampo("ano")}
          required
        />
        <Campo rotulo="Placa" {...propriedadesDoCampo("placa")} required />
        <Campo
          rotulo="Matrícula / identificador"
          {...propriedadesDoCampo("matricula")}
          required
        />
        <label>
          Proprietário atual
          <select
            value={dadosDoFormulario.proprietario}
            onChange={(evento) =>
              setDadosDoFormulario({
                ...dadosDoFormulario,
                proprietario: evento.target.value,
              })
            }
            required
          >
            <option value="">Selecione...</option>
            {opcoesDeProprietarios.map((opcaoDeProprietario) => (
              <option
                key={opcaoDeProprietario.v}
                value={opcaoDeProprietario.v}
              >
                {opcaoDeProprietario.t}
              </option>
            ))}
          </select>
        </label>
        <button>Salvar</button>
      </Formulario>
    </>
  );
}
