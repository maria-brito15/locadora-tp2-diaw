import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { extrairMensagemDeErro } from "../api";
import { Campo, Erro, Formulario } from "../components/Campo";

export default function Login() {
  const { fazerLogin } = useAuth();
  const navegarPara = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagemDeErro, setMensagemDeErro] = useState<string | null>(null);

  const enviarFormulario = async () => {
    try {
      await fazerLogin(email, senha);
      navegarPara("/pedidos");
    } catch (erroCapturado) {
      setMensagemDeErro(extrairMensagemDeErro(erroCapturado));
    }
  };

  return (
    <>
      <h2>Entrar</h2>
      <Erro mensagemDeErro={mensagemDeErro} />
      <Formulario aoEnviar={enviarFormulario}>
        <Campo
          rotulo="E-mail"
          type="email"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          required
        />
        <Campo
          rotulo="Senha"
          type="password"
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          required
        />
        <button>Entrar</button>
      </Formulario>
      <p>
        <small>
          Demo (após <code>npm run seed</code>, senha 123456): cliente@demo.com
          · banco@demo.com · empresa@demo.com
        </small>
      </p>
    </>
  );
}
